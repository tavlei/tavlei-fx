import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSearchIndex,
  loadCatalog,
  loadTaxonomy,
  searchEffects,
  suggest,
  type Fxir,
  type SearchHit,
  type SearchIndex,
} from '@tavlei-fx/spec';

/** Shared by the CLI and the MCP server: both print exactly what these functions return. */
export type Core = { root: string; index: SearchIndex; files: Map<string, Map<string, Set<string>>> };

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

export function loadCore(root: string = repoRoot): Core {
  // The authoring catalog also lists planned variants. Intersect before scoring and limiting,
  // reading each style only once and retaining just its element names.
  const files: Core['files'] = new Map();
  const dir = join(root, 'effects');
  for (const file of existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: 'utf8' }) : []) {
    const parts = file.split(sep);
    if (parts.length !== 3 || !file.endsWith('.fx.json')) continue;
    const id = parts.slice(0, 2).join('/');
    const style = parts[2]!.slice(0, -'.fx.json'.length);
    const fx = JSON.parse(readFileSync(join(dir, file), 'utf8')) as Fxir;
    if (fx.id !== id || fx.style !== style) continue;
    const styles = files.get(id) ?? new Map<string, Set<string>>();
    styles.set(style, new Set(Object.keys(fx.elements)));
    files.set(id, styles);
  }
  const cells = loadCatalog(join(root, 'catalog.yaml')).filter(({ id, style, element }) =>
    files.get(id)?.get(style)?.has(element));
  const index = buildSearchIndex(loadTaxonomy(join(root, 'taxonomy')), cells);
  // The taxonomy contributes status ids even when the catalog has no matching cells.
  const ids = new Set(cells.map(c => c.id));
  index.vocabulary = index.vocabulary.filter(word => !word.includes('/') || ids.has(word));
  return { root, index, files };
}

/** `projectile/orb` or the short form `projectile/orb:fire`. */
export function parseId(raw: string): { id: string; element?: string } {
  const i = raw.indexOf(':');
  return i < 0 ? { id: raw.trim() } : { id: raw.slice(0, i).trim(), element: raw.slice(i + 1).trim() };
}

function didYouMean(core: Core, words: string[]): string[] {
  const out: string[] = [];
  for (const w of words) for (const s of suggest(core.index, w)) if (!out.includes(s)) out.push(s);
  return out.slice(0, 3);
}

export type FindResult = { query: string; hits: SearchHit[]; didYouMean: string[] };

export function findEffects(core: Core, phrase: string, opts: { style?: string; limit?: number } = {}): FindResult {
  const hits = searchEffects(core.index, phrase, { style: opts.style, limit: opts.limit ?? 5 });
  return { query: phrase, hits, didYouMean: hits.length ? [] : didYouMean(core, phrase.split(/\s+/).filter(Boolean)) };
}

export type CellInfo = { key: string; element: string; style: string; intensity: string; status?: string };
export type ShowResult =
  | { ok: true; id: string; cells: CellInfo[]; authored: string[]; variants: { style: string; element: string }[] }
  | { ok: false; error: string; didYouMean: string[] };

export function showEffect(core: Core, raw: string): ShowResult {
  const { id, element } = parseId(raw);
  const all = core.index.cells.filter((c) => c.id === id);
  const cells = element ? all.filter((c) => c.element === element) : all;
  // FXIR can define additional elements without ranked catalog cells.
  const styles = core.files.get(id);
  if (!styles) return { ok: false, error: `unknown effect id "${id}"`, didYouMean: didYouMean(core, [id]) };
  const variants = [...styles.keys()].sort().flatMap(style =>
    [...styles.get(style)!].sort()
      .filter(name => !element || name === element)
      .map(name => ({ style, element: name })));
  if (!variants.length) {
    const names = new Set([...styles.values()].flatMap(values => [...values]));
    return {
      ok: false, error: `no ${id} cell with element "${element}"`,
      didYouMean: [...names].sort().slice(0, 3).map(name => `${id}:${name}`),
    };
  }
  const authored = [...new Set(variants.map(v => `effects/${id}/${v.style}.fx.json`))];
  return {
    ok: true,
    variants,
    id,
    cells: cells.map((c) => ({ key: c.key, element: c.element, style: c.style, intensity: c.intensity, status: c.status })),
    authored,
  };
}

export type ListResult = { role?: string; effects: { id: string; cells: number }[]; didYouMean: string[] };

export function listEffects(core: Core, opts: { role?: string } = {}): ListResult {
  const counts = new Map<string, number>();
  for (const c of core.index.cells) {
    if (opts.role && c.id.split('/')[0] !== opts.role) continue;
    counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
  }
  const effects = [...counts].sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, cells]) => ({ id, cells }));
  return { role: opts.role, effects, didYouMean: opts.role && !effects.length ? didYouMean(core, [opts.role]) : [] };
}
