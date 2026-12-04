import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { safeResolve } from './listing';

/** Pure logic of the SBS page: listing clips, pairing, blinding, vote totals. No HTTP here. */

export interface Clip {
  generator: string;
  promptId: string;
  seed: string;
  /** Path under the clips root, forward slashes: `<generator>/<prompt_id>_s<seed>.mp4`. */
  rel: string;
  prompt: string;
  style: string | null;
}

export interface Pair {
  promptId: string;
  /** Generators in sorted order; blinding happens in `orient`. */
  a: Clip;
  b: Clip;
}

export type Verdict = 'left' | 'tie' | 'right' | 'bad';
export const VERDICTS: readonly Verdict[] = ['left', 'tie', 'right', 'bad'];

export interface Vote {
  ts: string;
  prompt_id: string;
  left: string;
  right: string;
  seeds: { left: string; right: string };
  vote: Verdict;
  comment: string;
  style?: string | null;
}

const NAME = /^([A-Za-z0-9][A-Za-z0-9._-]*)_s(\d+)\.mp4$/;
const SAFE_DIR = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
/** Only video and sidecar files are ever read or served from the clips root. */
export const CLIP_FILE = /\.(mp4|json)$/i;

/** Resolves `rel` (e.g. `wan/boom_s1.mp4`) inside the clips root; null when it escapes or is not mp4/json. */
export function safeClipPath(clipsRoot: string, rel: string): string | null {
  return safeResolve(clipsRoot, rel, CLIP_FILE);
}

function readSidecar(file: string): Record<string, unknown> {
  try {
    const v: unknown = JSON.parse(readFileSync(file, 'utf8'));
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Every clip under `<root>/<generator>/`. Re-read on every call so new clips appear without a restart. */
export function listClips(clipsRoot: string): Clip[] {
  if (!existsSync(clipsRoot)) return [];
  const out: Clip[] = [];
  for (const gen of readdirSync(clipsRoot).sort()) {
    if (!SAFE_DIR.test(gen)) continue;
    const dir = join(clipsRoot, gen);
    if (!statSync(dir).isDirectory()) continue;
    for (const f of readdirSync(dir).sort()) {
      const m = NAME.exec(f);
      if (!m) continue;
      const side = readSidecar(join(dir, f.replace(/\.mp4$/, '.json')));
      const style = typeof side.style === 'string' ? side.style : Array.isArray(side.tags) && typeof side.tags[0] === 'string' ? side.tags[0] : null;
      out.push({
        generator: typeof side.generator === 'string' && side.generator ? side.generator : gen,
        promptId: m[1]!,
        seed: m[2]!,
        rel: `${gen}/${f}`,
        prompt: typeof side.prompt === 'string' ? side.prompt : '',
        style,
      });
    }
  }
  return out;
}

/**
 * All pairs: per prompt, every two generators that both have a clip. Same seed is paired with same seed; when the two
 * generators share no seed, the first seed of each is used.
 */
export function buildPairs(clips: Clip[]): Pair[] {
  const by = new Map<string, Map<string, Clip[]>>();
  for (const c of clips) {
    const g = by.get(c.promptId) ?? new Map<string, Clip[]>();
    g.set(c.generator, [...(g.get(c.generator) ?? []), c]);
    by.set(c.promptId, g);
  }
  const pairs: Pair[] = [];
  for (const [promptId, gens] of [...by].sort((x, y) => x[0].localeCompare(y[0]))) {
    const names = [...gens.keys()].sort();
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const as = gens.get(names[i]!)!;
        const bs = gens.get(names[j]!)!;
        const shared = as.filter((a) => bs.some((b) => b.seed === a.seed));
        if (shared.length) for (const a of shared) pairs.push({ promptId, a, b: bs.find((b) => b.seed === a.seed)! });
        else pairs.push({ promptId, a: as[0]!, b: bs[0]! });
      }
    }
  }
  return pairs;
}

export const pairKey = (p: Pair): string => `${p.promptId}|${p.a.generator}:${p.a.seed}|${p.b.generator}:${p.b.seed}`;

/** Votes already given to a pair, in either order. */
function voteCount(p: Pair, votes: Vote[]): number {
  return votes.filter(
    (v) =>
      v.prompt_id === p.promptId &&
      ((v.left === p.a.generator && v.right === p.b.generator && v.seeds.left === p.a.seed && v.seeds.right === p.b.seed) ||
        (v.left === p.b.generator && v.right === p.a.generator && v.seeds.left === p.b.seed && v.seeds.right === p.a.seed)),
  ).length;
}

/** The least-voted pairs; random among ties; avoids `exclude` (the previous pair) when there is another choice. */
export function pickPair(pairs: Pair[], votes: Vote[], rng: () => number, exclude?: string): Pair | null {
  if (!pairs.length) return null;
  let pool = pairs.filter((p) => pairKey(p) !== exclude);
  if (!pool.length) pool = pairs;
  const counts = pool.map((p) => voteCount(p, votes));
  const min = Math.min(...counts);
  const best = pool.filter((_, i) => counts[i] === min);
  return best[Math.min(best.length - 1, Math.floor(rng() * best.length))]!;
}

/** Blinding: a coin flip decides which clip goes left. */
export function orient(p: Pair, rng: () => number): { left: Clip; right: Clip } {
  return rng() < 0.5 ? { left: p.a, right: p.b } : { left: p.b, right: p.a };
}

export interface Tally {
  wins: number;
  losses: number;
  ties: number;
  bad: number;
  /** Votes the generator took part in. */
  votes: number;
  /** (wins + ties/2) / (wins + losses + ties); null when only «both bad» votes. */
  winRate: number | null;
}

const blank = (): Tally => ({ wins: 0, losses: 0, ties: 0, bad: 0, votes: 0, winRate: null });

function add(t: Record<string, Tally>, gen: string, kind: 'wins' | 'losses' | 'ties' | 'bad'): void {
  const x = (t[gen] ??= blank());
  x[kind]++;
  x.votes++;
}

function finish(t: Record<string, Tally>): void {
  for (const x of Object.values(t)) {
    const d = x.wins + x.losses + x.ties;
    x.winRate = d ? (x.wins + x.ties / 2) / d : null;
  }
}

export interface Totals {
  votes: number;
  overall: Record<string, Tally>;
  byPrompt: Record<string, Record<string, Tally>>;
  byStyle: Record<string, Record<string, Tally>>;
}

export function aggregate(votes: Vote[]): Totals {
  const res: Totals = { votes: votes.length, overall: {}, byPrompt: {}, byStyle: {} };
  const apply = (t: Record<string, Tally>, v: Vote): void => {
    if (v.vote === 'left') (add(t, v.left, 'wins'), add(t, v.right, 'losses'));
    else if (v.vote === 'right') (add(t, v.right, 'wins'), add(t, v.left, 'losses'));
    else if (v.vote === 'tie') (add(t, v.left, 'ties'), add(t, v.right, 'ties'));
    else (add(t, v.left, 'bad'), add(t, v.right, 'bad'));
  };
  for (const v of votes) {
    apply(res.overall, v);
    apply((res.byPrompt[v.prompt_id] ??= {}), v);
    if (v.style) apply((res.byStyle[v.style] ??= {}), v);
  }
  finish(res.overall);
  for (const t of Object.values(res.byPrompt)) finish(t);
  for (const t of Object.values(res.byStyle)) finish(t);
  return res;
}

/** Parses votes.jsonl; bad lines are skipped. */
export function parseVotes(text: string): Vote[] {
  const out: Vote[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try {
      const v = JSON.parse(line) as Vote;
      if (VERDICTS.includes(v.vote) && typeof v.left === 'string' && typeof v.right === 'string') out.push(v);
    } catch {
      /* skip */
    }
  }
  return out;
}
