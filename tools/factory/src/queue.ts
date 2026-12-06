// Jobs, derived status and claims. Status is never stored: it is read from effects/, factory/ and picks/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { CriticResult, PickFile, Review, criticPasses, readRecord, type Rules, type VariantKey } from './records';
import { fxHash, parityPath, repoRoot, reviewPath, variantPath } from './repo';

export type CatalogCell = {
  key: string; id: string; element: string; style: string; intensity: string;
  rank?: number; needs?: string[]; [extra: string]: unknown;
};
export type Job = { key: VariantKey; cells: CatalogCell[]; rank: number; needs: string[] }; // rank = min cell rank
export type Status = 'todo' | 'claimed' | 'authored' | 'reviewed' | 'parity' | 'picked' | 'rejected' | 'rework';
/** `at` (ISO time of the first claim) is missing in claims made before `factory coverage` existed. */
export type Claims = { v: 1; batches: Record<string, { branch: string; keys: string[]; at?: string }> };

const kstr = (k: VariantKey): string => `${k.id}/${k.style}`;

export function loadCatalogCells(path: string): CatalogCell[] {
  const doc = parseYaml(readFileSync(path, 'utf8')) as { cells?: CatalogCell[] };
  if (!Array.isArray(doc?.cells)) throw new Error(`${path}: expected a "cells" list. What to do: regenerate with uv run tools/catalog/build_catalog.py.`);
  return doc.cells;
}

/** One job per effect style variant (id + style), sorted by rank (ties keep catalog order). */
export function jobsFromCatalog(cells: CatalogCell[]): Job[] {
  const by = new Map<string, Job>();
  cells.forEach((c, i) => {
    const rank = c.rank ?? i + 1;
    const k = `${c.id}/${c.style}`;
    let j = by.get(k);
    if (!j) by.set(k, (j = { key: { id: c.id, style: c.style }, cells: [], rank, needs: [] }));
    // Intensity is the cell's brief, not a second variant: one cell per element. The catalog lists a core cell and a
    // generated one for the same element when their intensities differ (slash/arc physical basic + damage); keep the core one.
    const dup = j.cells.findIndex((x) => x.element === c.element);
    if (dup >= 0) {
      if (c.core === true && j.cells[dup]!.core !== true) j.cells[dup] = c;
    } else j.cells.push(c);
    j.rank = Math.min(j.rank, rank);
    for (const n of c.needs ?? []) if (!j.needs.includes(n)) j.needs.push(n);
  });
  return [...by.values()].sort((a, b) => a.rank - b.rank); // Array.sort is stable
}

// ---- claims: out/factory/claims.json in the MAIN checkout (gitignored, written by the orchestrator) ----

/** The main checkout of a repo or worktree (git common dir's parent); the repo itself when git cannot tell. */
export function mainCheckout(repo: string): string {
  try {
    const out = execFileSync('git', ['-C', repo, 'rev-parse', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const common = isAbsolute(out) ? out : resolve(repo, out);
    return resolve(common, '..');
  } catch {
    return repo;
  }
}
const claimsFile = (repo: string): string => join(mainCheckout(repo), 'out', 'factory', 'claims.json');

export function readClaims(repo: string = repoRoot()): Claims {
  const p = claimsFile(repo);
  if (!existsSync(p)) return { v: 1, batches: {} };
  return JSON.parse(readFileSync(p, 'utf8')) as Claims;
}
function writeClaims(repo: string, c: Claims): void {
  const p = claimsFile(repo);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(c, null, 2) + '\n');
}
const claimedSet = (c: Claims): Set<string> => new Set(Object.values(c.batches).flatMap((b) => b.keys));

/** Claim variants for a batch. Variants another batch already holds are skipped; returns the ones taken. */
export function claim(batch: string, keys: VariantKey[], opts: { repo?: string; branch?: string; now?: Date } = {}): VariantKey[] {
  const repo = opts.repo ?? repoRoot();
  const c = readClaims(repo);
  const taken = claimedSet(c);
  const mine = c.batches[batch] ?? { branch: opts.branch ?? batch, keys: [] };
  const got = keys.filter((k) => !taken.has(kstr(k)));
  mine.keys.push(...got.map(kstr));
  if (got.length) {
    mine.at ??= (opts.now ?? new Date()).toISOString();
    c.batches[batch] = mine;
  }
  writeClaims(repo, c);
  return got;
}

/** Release the claims of batches that are no longer open (merged or closed PR). Returns the released batch names. */
export function pruneClaims(isOpen: (batch: string, branch: string) => boolean, opts: { repo?: string } = {}): string[] {
  const repo = opts.repo ?? repoRoot();
  const c = readClaims(repo);
  const released = Object.entries(c.batches).filter(([b, v]) => !isOpen(b, v.branch)).map(([b]) => b);
  for (const b of released) delete c.batches[b];
  if (released.length) writeClaims(repo, c);
  return released;
}

// ---- status ----

const listDir = (d: string): string[] => (existsSync(d) ? readdirSync(d) : []);

let rulesCache: Rules | undefined;
function rules(): Rules {
  return (rulesCache ??= JSON.parse(readFileSync(join(repoRoot(), 'tools/factory/rules.json'), 'utf8')) as Rules);
}

function latestReviewPasses(key: VariantKey, repo: string, hash: string): boolean {
  const dir = join(repo, dirname(reviewPath(key, 1)));
  let best: Review | undefined;
  for (const f of listDir(dir)) {
    const m = /^round-(\d+)(-opus)?\.json$/.exec(f); // T8 writes round-<n>-opus.json; filters (-jev, -local) never count
    if (!m) continue;
    const r = readRecord(join(dir, f), Review);
    if (r.fxHash !== hash) continue; // stale: the effect changed after this review
    if (!best || r.round > best.round) best = r;
  }
  if (!best || 'error' in best.result) return false;
  if (best.critic !== 'opus') return false; // a local-filter pass is only a first filter, never 'reviewed'
  const res: CriticResult = best.result;
  return res.verdict === 'pass' && criticPasses(res, rules());
}

function latestPick(key: VariantKey, repo: string, hash: string): 'yes' | 'no' | 'rework' | undefined {
  let best: { at: string; verdict: 'yes' | 'no' | 'rework' } | undefined;
  for (const f of listDir(join(repo, 'picks'))) {
    if (!/\.ya?ml$/.test(f)) continue;
    for (const p of readRecord(join(repo, 'picks', f), PickFile).picks) {
      if (p.effect !== key.id || p.style !== key.style || p.fxHash !== hash) continue;
      if (!best || p.at >= best.at) best = { at: p.at, verdict: p.verdict };
    }
  }
  return best?.verdict;
}

/** Status of one variant, derived from files. A record whose fxHash no longer matches the .fx.json is ignored. */
export function variantStatus(key: VariantKey, repo: string, claims: Claims): Status {
  const fx = join(repo, variantPath(key));
  if (existsSync(fx)) {
    const hash = fxHash(fx);
    const pick = latestPick(key, repo, hash);
    if (pick) return ({ yes: 'picked', no: 'rejected', rework: 'rework' } as const)[pick];
    const pp = join(repo, parityPath(key));
    if (existsSync(pp) && readParityHash(pp) === hash) return 'parity';
    if (latestReviewPasses(key, repo, hash)) return 'reviewed';
    return 'authored';
  }
  return claimedSet(claims).has(kstr(key)) ? 'claimed' : 'todo';
}

function readParityHash(path: string): string {
  return (JSON.parse(readFileSync(path, 'utf8')) as { fxHash?: string }).fxHash ?? '';
}

/** The next jobs to hand to a batch: todo or rework, not claimed, in rank order. */
export function nextJobs(n: number, opts: { style?: string; skipNeeds?: string[]; repo: string; cells?: CatalogCell[] }): Job[] {
  const cells = opts.cells ?? loadCatalogCells(join(opts.repo, 'catalog.yaml'));
  const claims = readClaims(opts.repo);
  const taken = claimedSet(claims);
  const skip = opts.skipNeeds ?? [];
  return jobsFromCatalog(cells)
    .filter((j) => !opts.style || j.key.style === opts.style)
    .filter((j) => !j.needs.some((x) => skip.includes(x)))
    .filter((j) => !taken.has(kstr(j.key)))
    .filter((j) => {
      const s = variantStatus(j.key, opts.repo, claims);
      return s === 'todo' || s === 'rework';
    })
    .slice(0, n);
}
