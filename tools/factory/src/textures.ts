// Texture orders (stage 2 plan, T9): the factory records what texture an effect needs; a blender or GPU agent fills it.
// Records live in factory/texture-orders/<name>.yaml. The factory never generates anything itself.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TextureOrder, readRecord, writeRecord } from './records';
import { jobsFromCatalog, loadCatalogCells, type CatalogCell } from './queue';
import { repoRoot } from './repo';

export type OrderInput = Omit<TextureOrder, 'v' | 'state'>;
type Opts = { repo?: string; cells?: CatalogCell[] };

const NAME = /^[a-z0-9][a-z0-9_-]*$/;
const orderPath = (name: string): string => `factory/texture-orders/${name}.yaml`;

export function pickedGenerators(repo: string = repoRoot()): string[] {
  const g = JSON.parse(readFileSync(join(repo, 'tools/factory/generators.json'), 'utf8')) as { picked: string[] };
  return g.picked;
}

/** Write an open order. Returns its repo-relative path. */
export function orderTexture(o: OrderInput, opts: Opts = {}): string {
  const repo = opts.repo ?? repoRoot();
  if (!NAME.test(o.name)) throw new Error(`bad order name "${o.name}". What to do: use lowercase letters, digits, "_" and "-".`);
  if (existsSync(join(repo, orderPath(o.name)))) throw new Error(`order "${o.name}" already exists. What to do: pick another name or edit ${orderPath(o.name)}.`);
  if (o.generator !== null) {
    const picked = pickedGenerators(repo);
    if (!picked.includes(o.generator))
      throw new Error(`generator "${o.generator}" has not passed the 1b check. Picked generators: ${picked.length ? picked.join(', ') : '(none yet)'}. What to do: use one of them, or null for a procedural or Blender texture.`);
  }
  const rec = TextureOrder.parse({ v: 1, state: 'open', ...o });
  writeRecord(join(repo, orderPath(o.name)), rec);
  return orderPath(o.name);
}

export function readOrder(name: string, repo: string = repoRoot()): TextureOrder {
  const p = join(repo, orderPath(name));
  if (!existsSync(p)) throw new Error(`no texture order "${name}". What to do: list them with npm run factory -- texture pending.`);
  return readRecord(p, TextureOrder);
}

/** Rank of the best (lowest-rank) catalog job an order serves; orders without a catalog job sort last. */
function bestRank(o: TextureOrder, repo: string, cells?: CatalogCell[]): number {
  let jobs;
  try {
    jobs = jobsFromCatalog(cells ?? loadCatalogCells(join(repo, 'catalog.yaml')));
  } catch {
    return Infinity;
  }
  const ranks = o.for.map((k) => jobs.find((j) => j.key.id === k.id && j.key.style === k.style)?.rank ?? Infinity);
  return Math.min(Infinity, ...ranks);
}

/** Open orders, best-ranked job first (ties by name). */
export function pendingOrders(opts: Opts = {}): TextureOrder[] {
  const repo = opts.repo ?? repoRoot();
  const dir = join(repo, 'factory/texture-orders');
  const all = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.yaml')).map((f) => readRecord(join(dir, f), TextureOrder)) : [];
  return all
    .filter((o) => o.state === 'open')
    .map((o) => ({ o, r: bestRank(o, repo, opts.cells) }))
    .sort((a, b) => a.r - b.r || a.o.name.localeCompare(b.o.name))
    .map((x) => x.o);
}

export function outputPath(o: TextureOrder): string {
  return `textures/${o.name}.png`;
}

/** The brief for a lane:blender or GPU agent. */
export function renderTextureBrief(o: TextureOrder, repo: string = repoRoot()): string {
  const tpl = readFileSync(join(repo, 'tools/factory/templates/texture-brief.md'), 'utf8');
  const tool =
    o.generator === null
      ? 'Blender: `tools/textures/blender/flipbook.py` (headless, see its header) or a procedural script'
      : `generator "${o.generator}", then \`tools/textures/video/clip_to_flipbook.py\` to turn the clip into an atlas`;
  const vars: Record<string, string> = {
    name: o.name, kind: o.kind, size: o.size.join('x'), grid: o.grid ? o.grid.join('x') : 'n/a', loop: String(o.loop),
    prompt: o.prompt, for: o.for.map((k) => `${k.id}/${k.style}`).join(', '), generator: o.generator ?? 'none (Blender or procedural)',
    tool, out: outputPath(o),
  };
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, n: string) => vars[n] ?? `{{${n}}}`);
}

/** Mark an order done. Needs the texture file and its `<file>.provenance.json`. */
export function completeOrder(name: string, file: string, repo: string = repoRoot()): TextureOrder {
  const o = readOrder(name, repo);
  if (!existsSync(join(repo, file))) throw new Error(`texture file "${file}" not found. What to do: write it first, then run done again.`);
  if (!existsSync(join(repo, `${file}.provenance.json`)))
    throw new Error(`"${file}.provenance.json" is missing. What to do: write the provenance (model or tool, version, prompt, seed, licence) beside the texture.`);
  const done = TextureOrder.parse({ ...o, state: 'done', file });
  writeRecord(join(repo, orderPath(name)), done);
  return done;
}
