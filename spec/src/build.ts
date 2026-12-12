import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkTaxonomyRefs, loadTaxonomy } from './taxonomy';
import { publish, WEB_ASSETS } from './publish';
import type { Fxir } from './fxir';
import { validateFxir } from './validate';

const taxonomyDir = fileURLToPath(new URL('../../taxonomy', import.meta.url));
const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

export type BuildOptions = {
  /** Root that `{ file }` texture and mesh paths are relative to; default: the repo root. */
  assetRoot?: string;
};

/** `{ file }` textures and meshes must exist under `assetRoot` and have a sibling `<file>.provenance.json`. */
export function checkAssetFiles(fx: Fxir, assetRoot: string): string[] {
  const errors: string[] = [];
  fx.emitters.forEach((e, i) => {
    const refs: [string, unknown][] = [
      [`emitters[${i}].render.texture`, e.render.texture],
      [`emitters[${i}].render.mesh`, e.render.mesh],
    ];
    for (const [field, ref] of refs) {
      if (!ref || typeof ref !== 'object' || !('file' in ref)) continue;
      const file = (ref as { file: string }).file;
      if (!existsSync(join(assetRoot, file))) errors.push(`${field}: file "${file}" does not exist; add it or fix the path`);
      else if (!existsSync(join(assetRoot, `${file}.provenance.json`)))
        errors.push(`${field}: file "${file}" has no "${file}.provenance.json"; add one (source, licence, tool)`);
    }
  });
  return errors;
}

function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.keys(v)
        .sort()
        .map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]),
    );
  return v;
}

/** 2-space indent, sorted keys, trailing newline. */
export function stringifyFxir(fx: unknown): string {
  return JSON.stringify(sortKeys(fx), null, 2) + '\n';
}

function findEffectFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') out.push(...findEffectFiles(p));
    } else if (e.name.endsWith('.fx.ts')) out.push(p);
  }
  return out;
}

const jsonName = (ts: string) => ts.replace(/\.fx\.ts$/, '.fx.json');

/** A failed effect must not leave an old `.fx.json` that later steps would silently use: remove it and say so. */
function dropStale(file: string, outDir: string | undefined, errors: string[], shown: string): void {
  if (outDir) return;
  const json = jsonName(file);
  if (!existsSync(json)) return;
  rmSync(json);
  errors.push(`${shown}: stale ${relative(dirname(file), json)} removed because this build failed; fix the errors above and run npm run fx:build`);
}

/**
 * Imports every `**\/*.fx.ts` default export under `rootDir`, validates it (schema, then taxonomy) and writes the
 * `.fx.json` next to it, or under `outDir` with the same relative path. `{ file }` assets are checked against
 * `options.assetRoot` (default: the repo root).
 */
export function buildEffects(
  rootDir: string,
  outDir?: string,
  options: BuildOptions = {},
): { written: string[]; errors: string[] } {
  const assetRoot = options.assetRoot ?? repoRoot;
  const written: string[] = [];
  const errors: string[] = [];
  const tax = loadTaxonomy(taxonomyDir);
  for (const [file, fx, error] of loadEffects(findEffectFiles(rootDir))) {
    const shown = relative(rootDir, file) || file;
    if (error) {
      errors.push(`${shown}: ${error.message}`);
      dropStale(file, outDir, errors, shown);
      continue;
    }
    const v = validateFxir(fx);
    const problems = v.ok ? [...checkTaxonomyRefs(v.fx, tax), ...checkAssetFiles(v.fx, assetRoot)] : v.errors;
    if (problems.length) {
      for (const m of problems) errors.push(`${shown}: ${m}`);
      dropStale(file, outDir, errors, shown);
      continue;
    }
    const target = outDir ? join(outDir, jsonName(relative(rootDir, file))) : jsonName(file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, stringifyFxir(v.ok ? v.fx : fx));
    written.push(target);
  }
  return { written, errors };
}

const specDir = fileURLToPath(new URL('..', import.meta.url));
// Files outside a "type": "module" package load as CJS, which nests the default export one level deeper.
// Amortize TypeScript startup across small groups of pure effect definitions.
// Recreate the process between groups and builds. Fall back to isolated imports
// on failure so a broken file never suppresses its neighbours' diagnostics.
function* loadEffects(files: string[]): Generator<[string, unknown, Error?]> {
  const size = 24;
  for (let i = 0; i < files.length; i += size) {
    const group = files.slice(i, i + size);
    if (group.length > 1) {
      try {
        const values = runLoader(group);
        for (const [j, file] of group.entries()) yield [file, values[j]];
        continue;
      } catch {
        // Retry individually below, including when a batch exceeds the OS argument limit.
      }
    }
    for (const file of group) {
      try {
        yield [file, runLoader([file])[0]];
      } catch (e) {
        yield [file, undefined, e as Error];
      }
    }
  }
}

const LOADER = `
  const result = [];
  for (const url of process.argv.slice(1)) {
    const m = await import(url);
    let d = m.default;
    if (d && typeof d === "object" && "default" in d && !("fxir" in d)) d = d.default;
    const value = JSON.stringify(d);
    if (value === undefined) throw Error("no default export (expected export default defineEffect({...}))");
    result.push(value);
  }
  process.stdout.write("[" + result.join(",") + "]");
`;

function runLoader(files: string[]): unknown[] {
  const urls = files.map(file => pathToFileURL(file).href);
  const r = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', LOADER, ...urls], {
    cwd: specDir,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`cannot load: ${(r.stderr || '').trim().split(/\r?\n/).slice(0, 6).join(' | ')}`);
  const result = JSON.parse(r.stdout);
  if (!Array.isArray(result) || result.length !== files.length) throw Error('missing effect definition');
  return result;
}

/** Stale or missing generated files under `rootDir`: builds to a temp dir and byte-compares. `[]` when current. */
export function checkEffects(rootDir: string): string[] {
  const tmp = mkdtempSync(join(tmpdir(), 'fxcheck-'));
  try {
    const { written, errors } = buildEffects(rootDir, tmp);
    const stale = [...errors];
    for (const w of written) {
      const rel = relative(tmp, w);
      let current: Buffer | undefined;
      try {
        current = readFileSync(join(rootDir, rel));
      } catch {
        stale.push(`${rel}: missing, run npm run fx:build`);
        continue;
      }
      if (!current.equals(readFileSync(w))) stale.push(`${rel}: stale, run npm run fx:build`);
    }
    return stale;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** `buildEffects`, then `publish` (generated runtime data) when every effect built. */
export function buildAll(rootDir: string): { written: string[]; errors: string[] } {
  const r = buildEffects(rootDir);
  if (r.errors.length) return r;
  try {
    return { written: [...r.written, ...publish(rootDir).written], errors: [] };
  } catch (e) {
    return { written: r.written, errors: [(e as Error).message] };
  }
}

/**
 * Stale or missing published files: publishes the built `.fx.json` files in `builtDir` to a temp dir and byte-compares
 * each file with `publishedRoot` (default: the repo root). `{ file }` assets come from `assetRoot`.
 */
export function checkPublished(builtDir: string, publishedRoot: string = repoRoot, assetRoot: string = repoRoot): string[] {
  const tmp = mkdtempSync(join(tmpdir(), 'fxpub-'));
  try {
    const stale: string[] = [];
    for (const w of publish(builtDir, tmp, assetRoot).written) {
      const rel = relative(tmp, w).split(sep).join('/');
      if (rel.startsWith(`${WEB_ASSETS}/`)) continue; // build output, gitignored
      let current: Buffer | undefined;
      try {
        current = readFileSync(join(publishedRoot, rel));
      } catch {
        stale.push(`${rel}: missing, run npm run fx:build`);
        continue;
      }
      if (!current.equals(readFileSync(w))) stale.push(`${rel}: stale, run npm run fx:build`);
    }
    return stale;
  } catch (e) {
    return [(e as Error).message];
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Stale or missing generated files: effect JSON plus everything `publish` writes. `[]` when current. */
export function checkAll(rootDir: string): string[] {
  const stale = checkEffects(rootDir);
  const tmp = mkdtempSync(join(tmpdir(), 'fxpub-'));
  try {
    const built = join(tmp, 'effects');
    if (buildEffects(rootDir, built).errors.length) return stale;
    return [...stale, ...checkPublished(built)];
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
