import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { checkPublished, publish, publishWebAssets, WEB_ASSETS } from '../src/index';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const effects = join(repo, 'effects');
const temps: string[] = [];
const temp = (n: string) => {
  const d = mkdtempSync(join(tmpdir(), n));
  temps.push(d);
  return d;
};
afterEach(() => {
  while (temps.length) rmSync(temps.pop()!, { recursive: true, force: true });
});

describe('publish', () => {
  it('is byte-stable across two runs', { timeout: 30_000 }, () => {
    const a = temp('pub-a');
    const b = temp('pub-b');
    const ra = publish(effects, a).written;
    const rb = publish(effects, b).written;
    expect(ra.map((p) => p.slice(a.length))).toEqual(rb.map((p) => p.slice(b.length)));
    for (let i = 0; i < ra.length; i++) expect(readFileSync(ra[i]!).equals(readFileSync(rb[i]!))).toBe(true);
  });
  it('generates ids from authored effects', { timeout: 30_000 }, () => {
    const out = temp('pub-ids');
    publish(effects, out);
    expect(readFileSync(join(out, 'runtimes/web/src/generated/ids.ts'), 'utf8')).toMatch(/export type EffectId = [^;]*'projectile\/orb'[^;]*;/);
    expect(readFileSync(join(out, 'runtimes/unity/Runtime/Core/Generated/FxIds.g.cs'), 'utf8')).toContain('Orb = "projectile/orb"');
  });
  it('publishes every style of an id to Effects/<role>/<variant>/<style>.fx.json, and lists them per id', () => {
    const src = temp('pub-styles-src');
    const toon = JSON.parse(readFileSync(join(effects, 'projectile/orb/toon.fx.json'), 'utf8'));
    for (const style of ['toon', 'realistic'])
      mkdirSync(join(src, 'projectile/orb'), { recursive: true }), writeFileSync(join(src, `projectile/orb/${style}.fx.json`), JSON.stringify({ ...toon, style }));
    const out = temp('pub-styles-out');
    const got = publish(src, out).written.map((p) => p.slice(out.length + 1).split(sep).join('/'));
    for (const root of ['runtimes/web/assets', 'runtimes/unity/Runtime/Resources/TavleiFx'])
      for (const style of ['toon', 'realistic']) expect(got).toContain(`${root}/Effects/projectile/orb/${style}.fx.json`);
    expect(got.filter((p) => p.endsWith('orb.fx.json'))).toEqual([]);
    const ids = readFileSync(join(out, 'runtimes/web/src/generated/ids.ts'), 'utf8');
    expect(ids).toContain("'projectile/orb': ['realistic', 'toon'],");
    const index = readFileSync(join(out, 'runtimes/web/src/generated/effects.ts'), 'utf8');
    expect(index).toContain("import { fx_projectile } from './by-role/projectile';");
    const effectsTs = readFileSync(join(out, 'runtimes/web/src/generated/by-role/projectile.ts'), 'utf8');
    expect(effectsTs).toContain("'projectile/orb/realistic':");
    expect(effectsTs).toContain("'projectile/orb/toon':");
    expect(readFileSync(join(out, 'runtimes/unity/Runtime/Core/Generated/FxIds.g.cs'), 'utf8')).toContain(
      'Keys = { "projectile/orb/realistic", "projectile/orb/toon" }',
    );
  });
  it('keeps unrelated web modules stable and detects a changed role file', () => {
    const src = temp('pub-roles-src');
    const out = temp('pub-roles-out');
    const dir = join(out, 'runtimes/web/src/generated');
    const def = (id: string, value: number) => {
      const row = { id, style: 'toon', value };
      writeFileSync(join(src, id.replace('/', '-') + '.fx.json'), JSON.stringify(row));
    };
    def('weather/snow', 1);
    def('impact/chip', 2);
    publish(src, out);
    const entry = readFileSync(join(dir, 'effects.ts'), 'utf8');
    expect(entry).toContain('/* @__PURE__ */ Object.assign({}, fx_impact, fx_weather)');
    const weather = join(dir, 'by-role/weather.ts');
    const before = readFileSync(weather, 'utf8');
    def('impact/other', 3);
    publish(src, out);
    expect(readFileSync(join(dir, 'effects.ts'), 'utf8')).toEqual(entry);
    expect(readFileSync(weather, 'utf8')).toEqual(before);
    expect(readFileSync(join(dir, 'by-role/impact.ts'), 'utf8')).toContain("'impact/other/toon':");
    appendFileSync(weather, '// edited\n');
    expect(checkPublished(src, out).join('\n')).toContain('by-role/weather.ts: stale');
  });
  it('refuses two files with the same id and style', () => {
    const src = temp('pub-dup');
    const toon = readFileSync(join(effects, 'projectile/orb/toon.fx.json'), 'utf8');
    mkdirSync(join(src, 'a'), { recursive: true });
    mkdirSync(join(src, 'b'), { recursive: true });
    writeFileSync(join(src, 'a/toon.fx.json'), toon);
    writeFileSync(join(src, 'b/toon.fx.json'), toon);
    expect(() => publish(src, temp('pub-dup-out'))).toThrow(/"projectile\/orb" style "toon" is authored twice/);
  });
  // The negative control runs on a small fixture (one effect, published to a temp dir), not the whole repo: the
  // full fx:check rebuilds every effect and is already run by scripts/check. Same code path: publish + checkPublished.
  it('checkPublished passes on a fresh publish and fails when a published copy is edited (negative control)', { timeout: 30_000 }, () => {
    const src = temp('pub-nc-src');
    mkdirSync(join(src, 'projectile/orb'), { recursive: true });
    writeFileSync(join(src, 'projectile/orb/toon.fx.json'), readFileSync(join(effects, 'projectile/orb/toon.fx.json')));
    const pub = temp('pub-nc-out');
    publish(src, pub);
    expect(checkPublished(src, pub)).toEqual([]);
    const f = join(pub, 'runtimes/web/src/generated/ids.ts');
    const orig = readFileSync(f);
    appendFileSync(f, '// edited\n');
    expect(checkPublished(src, pub).join('\n')).toMatch(/ids\.ts: stale/);
    writeFileSync(f, orig);
    expect(checkPublished(src, pub)).toEqual([]);
  });
  it('tsc rejects an unknown EffectId', { timeout: 120_000 }, () => {
    const dir = temp('tsc-id');
    const ids = join(repo, 'runtimes/web/src/generated/ids.ts').replace(/\\/g, '/');
    const run = (body: string) => {
      writeFileSync(join(dir, 'f.ts'), `import type { EffectId } from '${ids}';\n${body}\n`);
      const tsc = join(repo, 'node_modules/typescript/bin/tsc');
      return spawnSync(process.execPath, [tsc, '--noEmit', '--strict', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', join(dir, 'f.ts')], { encoding: 'utf8' });
    };
    expect(run("const ok: EffectId = 'projectile/orb'; void ok;").status).toBe(0);
    expect(run("// @ts-expect-error unknown id\nconst bad: EffectId = 'projectil/orb'; void bad;").status).toBe(0);
    expect(run("const bad: EffectId = 'projectil/orb'; void bad;").status).not.toBe(0);
  });
});

describe('publish {file} assets', () => {
  const fixtures = join(repo, 'spec/test/fixtures/assets');
  const fx = join(fixtures, 'effects');
  const rels = (root: string, rs: string[]) => rs.map((p) => p.slice(root.length + 1).split(sep).join('/'));
  const want = [
    'runtimes/web/assets/textures/fx/dot.png',
    'runtimes/web/assets/textures/fx/dot.png.provenance.json',
    'runtimes/web/assets/meshes/tri.mesh.json',
    'runtimes/web/assets/meshes/tri.mesh.json.provenance.json',
    'runtimes/unity/Runtime/Resources/TavleiFx/Textures/fx/dot.png',
    'runtimes/unity/Runtime/Resources/TavleiFx/Textures/fx/dot.png.provenance.json',
    'runtimes/unity/Runtime/Resources/TavleiFx/Meshes/tri.mesh.json',
    'runtimes/unity/Runtime/Resources/TavleiFx/Meshes/tri.mesh.json.provenance.json',
  ];

  it('copies textures, meshes and provenance to both runtimes, byte-identical to the source', () => {
    const out = temp('pub-assets');
    const { written } = publish(fx, out, fixtures);
    const got = rels(out, written);
    for (const w of want) expect(got).toContain(w);
    const src = (rel: string) => readFileSync(join(fixtures, rel));
    for (const root of ['runtimes/web/assets', 'runtimes/unity/Runtime/Resources/TavleiFx']) {
      const web = root.includes('web');
      const t = web ? 'textures/fx/dot.png' : 'Textures/fx/dot.png';
      const m = web ? 'meshes/tri.mesh.json' : 'Meshes/tri.mesh.json';
      expect(readFileSync(join(out, root, t)).equals(src('textures/fx/dot.png'))).toBe(true);
      expect(readFileSync(join(out, root, `${t}.provenance.json`)).equals(src('textures/fx/dot.png.provenance.json'))).toBe(true);
      expect(readFileSync(join(out, root, m)).equals(src('meshes/tri.mesh.json'))).toBe(true);
      expect(readFileSync(join(out, root, `${m}.provenance.json`)).equals(src('meshes/tri.mesh.json.provenance.json'))).toBe(true);
    }
  });
  it('is byte-stable with assets', () => {
    const a = temp('pa-a');
    const b = temp('pa-b');
    const ra = publish(fx, a, fixtures).written;
    const rb = publish(fx, b, fixtures).written;
    expect(rels(a, ra)).toEqual(rels(b, rb));
    for (let i = 0; i < ra.length; i++) expect(readFileSync(ra[i]!).equals(readFileSync(rb[i]!))).toBe(true);
  });
  it('fails when a texture has no provenance file', () => {
    const root = temp('pa-noprov');
    cpSync(fixtures, root, { recursive: true });
    rmSync(join(root, 'textures/fx/dot.png.provenance.json'));
    expect(() => publish(join(root, 'effects'), temp('pa-out'), root)).toThrow(/dot\.png.*provenance/);
  });
  it('fails when a referenced file is missing', () => {
    const root = temp('pa-nofile');
    cpSync(fixtures, root, { recursive: true });
    rmSync(join(root, 'meshes/tri.mesh.json'));
    expect(() => publish(join(root, 'effects'), temp('pa-out'), root)).toThrow(/tri\.mesh\.json/);
  });
  it('checkPublished passes on a fresh publish, fails when a committed copy is edited or missing', () => {
    const pub = temp('pa-pub');
    publish(fx, pub, fixtures);
    expect(checkPublished(fx, pub, fixtures)).toEqual([]);
    for (const rel of want.filter((w) => !w.startsWith(`${WEB_ASSETS}/`))) {
      const f = join(pub, rel);
      const orig = readFileSync(f);
      appendFileSync(f, 'x');
      expect(checkPublished(fx, pub, fixtures).join('\n')).toContain(`${rel}: stale`);
      rmSync(f);
      expect(checkPublished(fx, pub, fixtures).join('\n')).toContain(`${rel}: missing`);
      writeFileSync(f, orig);
    }
    expect(checkPublished(fx, pub, fixtures)).toEqual([]);
  });
});

describe('web assets are build output, not committed', () => {
  const fixtures = join(repo, 'spec/test/fixtures/assets');
  const fx = join(fixtures, 'effects');
  it('checkPublished ignores runtimes/web/assets (gitignored; fx:assets, npm install and the web build write it)', () => {
    const pub = temp('wa-pub');
    publish(fx, pub, fixtures);
    rmSync(join(pub, WEB_ASSETS), { recursive: true, force: true });
    expect(checkPublished(fx, pub, fixtures)).toEqual([]);
  });
  it('publishWebAssets writes only runtimes/web/assets: effects, textures, meshes and provenance', () => {
    const out = temp('wa-out');
    const got = publishWebAssets(fx, out, fixtures).written.map((p) => p.slice(out.length + 1).split(sep).join('/'));
    expect(got.length).toBeGreaterThan(0);
    for (const g of got) expect(g.startsWith(`${WEB_ASSETS}/`)).toBe(true);
    expect(got).toContain(`${WEB_ASSETS}/textures/fx/dot.png`);
    expect(got).toContain(`${WEB_ASSETS}/meshes/tri.mesh.json.provenance.json`);
    expect(got.some((g) => g.startsWith(`${WEB_ASSETS}/Effects/`) && g.endsWith('.fx.json'))).toBe(true);
    const full = temp('wa-full');
    const all = publish(fx, full, fixtures).written.map((p) => p.slice(full.length + 1).split(sep).join('/'));
    expect(all.filter((p) => p.startsWith(`${WEB_ASSETS}/`)).sort()).toEqual([...got].sort());
  });
  it('the repo commits no copy under runtimes/web/assets', () => {
    const r = spawnSync('git', ['ls-files', WEB_ASSETS], { cwd: repo, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe('');
    expect(readFileSync(join(repo, '.gitignore'), 'utf8')).toMatch(/^runtimes\/web\/assets\/$/m);
  });
});
