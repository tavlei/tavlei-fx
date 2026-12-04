// Pure Node parts of the gallery: which effects exist (main checkout and other git worktrees) and which files may be served.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path';

export type EffectEntry = {
  /** `role/variant/style`. */
  key: string;
  id: string;
  style: string;
  /** 'main', or the worktree (branch) folder name for an effect pending review. */
  source: string;
  /** Path of the file relative to its checkout root, with "/" separators. */
  rel: string;
  mtime: number;
  /** True when the effect is not on main (new, or changed in a worktree). */
  pending: boolean;
};

const toPosix = (p: string): string => p.split(sep).join('/');

/** Every `*.fx.json` under `<root>/effects`, sorted by path. */
export function findFxFiles(root: string): string[] {
  const base = join(root, 'effects');
  const out: string[] = [];
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.fx.json')) out.push(toPosix(relative(root, p)));
    }
  };
  walk(base);
  return out.sort();
}

/** `effects/<role>/<variant>/<style>.fx.json` → ids; null for any other layout. */
export function parseFxPath(rel: string): { id: string; style: string; key: string } | null {
  const m = /^effects\/([a-z][a-z0-9_]*)\/([a-z][a-z0-9_]*)\/([a-z][a-z0-9_]*)\.fx\.json$/.exec(rel);
  if (!m) return null;
  const id = `${m[1]}/${m[2]}`;
  return { id, style: m[3]!, key: `${id}/${m[3]}` };
}

/** Folder names under `<root>/.claude/worktrees`. */
export function worktreeNames(root: string): string[] {
  const dir = join(root, '.claude', 'worktrees');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

const same = (a: string, b: string): boolean => {
  try {
    return readFileSync(a, 'utf8') === readFileSync(b, 'utf8');
  } catch {
    return false;
  }
};

/** Where the worktrees live: the repo that owns this checkout (when `root` is itself a worktree), else `root`. */
export function worktreesBase(root: string): { base: string; self: string | null } {
  const m = /^(.*?)[\\/]\.claude[\\/]worktrees[\\/]([^\\/]+)$/.exec(root);
  return m ? { base: m[1]!, self: m[2]! } : { base: root, self: null };
}

/** Main effects first, then effects of other worktrees that are not on main (a new key, or a different file). */
export function listEffects(root: string): EffectEntry[] {
  const entries: EffectEntry[] = [];
  const mainKeys = new Set<string>();
  for (const rel of findFxFiles(root)) {
    const p = parseFxPath(rel);
    if (!p) continue;
    mainKeys.add(p.key);
    entries.push({ ...p, source: 'main', rel, mtime: statSync(join(root, rel)).mtimeMs, pending: false });
  }
  const { base, self } = worktreesBase(root);
  for (const wt of worktreeNames(base)) {
    if (wt === self) continue;
    const wtRoot = join(base, '.claude', 'worktrees', wt);
    for (const rel of findFxFiles(wtRoot)) {
      const p = parseFxPath(rel);
      if (!p) continue;
      if (mainKeys.has(p.key) && same(join(wtRoot, rel), join(root, rel))) continue;
      entries.push({ ...p, source: wt, rel, mtime: statSync(join(wtRoot, rel)).mtimeMs, pending: true });
    }
  }
  return entries;
}

/** Checkout root of a source: the repo for 'main', else the named worktree folder. Null for an unknown name. */
export function sourceRoot(root: string, source: string): string | null {
  if (source === 'main') return root;
  if (!/^[A-Za-z0-9._-]+$/.test(source) || source === '.' || source === '..') return null;
  const { base } = worktreesBase(root);
  return worktreeNames(base).includes(source) ? join(base, '.claude', 'worktrees', source) : null;
}

/** Resolves `rel` inside `base` for serving; null when it escapes `base` or is not an allowed file kind. */
export function safeResolve(base: string, rel: string, allowed: RegExp): string | null {
  if (!rel || rel.includes('\0') || rel.includes('\\') || isAbsolute(rel) || /^[A-Za-z]:/.test(rel)) return null;
  if (rel.split('/').some((s) => s === '..' || s === '')) return null;
  if (!allowed.test(basename(rel))) return null;
  const full = resolve(base, rel);
  const inside = relative(resolve(base), full);
  if (inside === '' || inside.startsWith('..') || isAbsolute(inside)) return null;
  return full;
}

/** Effect files, and the textures and meshes they reference (published under runtimes/web/assets). */
export const FX_FILE = /\.fx\.json$/;
export const ASSET_FILE = /\.(png|jpe?g|webp|mesh\.json)$/i;

/** A file the gallery may serve: effects/**\/*.fx.json, or an asset under runtimes/web/assets. Null otherwise. */
export function servable(base: string, rel: string): string | null {
  if (rel.startsWith('effects/')) return safeResolve(base, rel, FX_FILE);
  if (rel.startsWith('runtimes/web/assets/')) return safeResolve(base, rel, ASSET_FILE);
  return null;
}
