import { makeExample, type EffectExample } from './example.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exactReference } from '@tavlei-fx/spec/src/search/index';
import { buildCatalogRows } from '@tavlei-fx/spec/src/search/catalog-json';
import {
  buildSearchIndex,
  checkTaxonomyRefs,
  validateFxir,
  type CatalogCell,
  loadCatalog,
  loadTaxonomy,
  searchEffects,
  suggest,
  type Fxir,
  type SearchHit,
  type SearchIndex,
} from '@tavlei-fx/spec';

/** Shared by the CLI and the MCP server: both print exactly what these functions return. */
export type Core = { root: string; index: SearchIndex; files: Map<string, Map<string, string[]>> };

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

function loadAvailable(root: string) {
  const catalog = loadCatalog(join(root, 'catalog.yaml'));
  const tax = loadTaxonomy(join(root, 'taxonomy'));
  const files: Core["files"] = new Map();
  const available = new Set<string>();
  const extra: CatalogCell[] = [];
  const planned = new Set(catalog.map(c => [c.id, c.element, c.style].join(':')));
  // Discover additional styles only for existing catalog IDs. A new ID still needs authoring metadata.
  for (const id of new Set(catalog.map(c => c.id))) {
    const dir = join(root, 'effects', id);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).sort()) {
      if (!file.endsWith('.fx.json')) continue;
      const fx = JSON.parse(readFileSync(join(dir, file), 'utf8')) as Fxir;
      if (fx.id !== id || file !== fx.style + '.fx.json') continue;
      if (!files.has(id)) files.set(id, new Map());
      files.get(id)!.set(fx.style, Object.keys(fx.elements));
      const additions: string[] = [];
      for (const element of Object.keys(fx.elements)) {
        const triple = [id, element, fx.style].join(':');
        if (planned.has(triple)) available.add(triple);
        // As in the factory critic, an unrequested neutral palette is informational.
        else if (element !== 'neutral') additions.push(element);
      }
      if (!additions.length) continue;
      const parsed = validateFxir(fx);
      if (!parsed.ok || checkTaxonomyRefs(parsed.fx, tax).length) continue;
      const { intensity } = fx.taxonomy;
      for (const element of additions) {
        const key = [id, element, fx.style, intensity].join(':');
        extra.push({ key, id, element, style: fx.style, intensity });
      }
    }
  }
  // Keep all catalog intensities and their ranking metadata. Extra palettes have no backlog rank.
  const cells = catalog.filter(c => available.has([c.id, c.element, c.style].join(':')));
  return { tax, cells, extra, files };
}

export function loadSiteCatalog(root: string) {
  const { tax, cells, extra } = loadAvailable(root);
  return { keys: new Set(cells.map(c => c.key)), extra: buildCatalogRows(tax, extra) };
}

export function loadCore(root: string = repoRoot): Core {
  const { tax, cells, extra, files } = loadAvailable(root);
  cells.push(...extra);
  const index = buildSearchIndex(tax, cells);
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
  if (hits.length) return { query: phrase, hits, didYouMean: [] };
  const exact = exactReference(phrase);
  if (exact) {
    const cells = core.index.cells.filter(c => c.id === exact.id);
    // An alternative must itself be available with the requested style.
    const options = cells.filter(c => !opts.style || c.style === opts.style);
    const alternatives = [...new Set(options.map(c => exact.id + ':' + c.element))].slice(0, 3);
    return { query: phrase, hits, didYouMean: cells.length ? alternatives : didYouMean(core, [exact.id]) };
  }
  return { query: phrase, hits, didYouMean: didYouMean(core, phrase.split(/\s+/).filter(Boolean)) };
}

/** Return a playable example for the first match without reading files for
 * every suggestion. Keep findEffects available to callers that only need ranks. */
export function lookup(core: Core, phrase: string, opts: { style?: string; limit?: number; event?: string } = {}):
  FindResult & { example?: EffectExample; eventError?: string } {
  const result = findEffects(core, phrase, opts);
  const hit = result.hits[0];
  if (!hit || !core.files.get(hit.id)?.get(hit.style)?.includes(hit.element)) return result;
  const file = join(core.root, 'effects', hit.id, hit.style + '.fx.json');
  const fx = JSON.parse(readFileSync(file, 'utf8')) as Fxir;
  if (fx.id !== hit.id || fx.style !== hit.style) throw Error('Catalog and source differ for ' + hit.key);
  const example = makeExample(fx, hit.element, { phrase, event: opts.event });
  if (opts.event !== undefined && !example?.gameplay) {
    const advice = example?.events.length
      ? 'Available events: ' + example.events.join(', ') + '.'
      : 'Use the preview without an event.';
    return { ...result, eventError: 'Unsupported event for ' + hit.id + '/' + hit.style + '. ' + advice };
  }
  return example ? { ...result, example } : result;
}

export type CellInfo = { key: string; element: string; style: string; intensity: string; status?: string };
export type ShowResult =
  | { ok: true; id: string; cells: CellInfo[]; authored: string[]; examples: EffectExample[]; variants: { style: string; element: string }[] }
  | { ok: false; error: string; didYouMean: string[] };

export function showEffect(core: Core, raw: string, event?: string): ShowResult {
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
  // Only read known files. Use one call per available style and keep the
  // complete palette matrix in variants for clients that need every pair.
  const examples: EffectExample[] = [];
  for (const file of authored) {
    const fx = JSON.parse(readFileSync(join(core.root, file), 'utf8')) as Fxir;
    const example = makeExample(fx, element ?? fx.defaultElement, { event });
    if (example) examples.push(example);
  }
  // Some styles of the same effect use different anchors. Keep the full
  // variant matrix for discovery, but only return compatible calls and frames.
  const matched = event === undefined ? examples : examples.filter((ex) => ex.gameplay);
  if (event !== undefined && !matched.length) {
    const options = [...new Set(examples.flatMap((ex) => ex.events))];
    const advice = options.length ? 'Available events: ' + options.join(', ') + '.' : 'Use the preview without an event.';
    return { ok: false, error: 'Unsupported event for ' + id + '. ' + advice, didYouMean: [] };
  }
  return {
    ok: true,
    examples: matched,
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
