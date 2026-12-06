// Factory coverage: what the catalog wants against what main really has, and claims that look stuck.
// The queue hides every cell claimed by a batch whose PR is still open, so a batch that never lands makes the queue
// look empty while main lacks the effects. This module is pure (fake clock, injected file check); the command wires it.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { CatalogCell, Claims } from './queue';
import { variantPath } from './repo';

/** A claim older than this without its cells in main is listed. 6 hours is a guess, not a target. */
export const STALE_CLAIM_HOURS = 6;

export type StyleCoverage = { style: string; catalog: number; landed: number };
export type StaleClaim = {
  batch: string; branch: string;
  ageHours: number | null; // null: the claim has no time and no fallback found one
  cells: number; landed: number; missing: string[];
};

const kparts = (k: string): { id: string; style: string } => {
  const i = k.lastIndexOf('/');
  return { id: k.slice(0, i), style: k.slice(i + 1) };
};

/** Distinct role/variant count per style in the catalog, against how many have a .fx.json in the checkout. */
export function coverageByStyle(cells: CatalogCell[], fxExists: (id: string, style: string) => boolean): StyleCoverage[] {
  const by = new Map<string, Set<string>>();
  for (const c of cells) (by.get(c.style) ?? by.set(c.style, new Set()).get(c.style)!).add(c.id);
  return [...by.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([style, ids]) => ({ style, catalog: ids.size, landed: [...ids].filter((id) => fxExists(id, style)).length }));
}

/**
 * Claimed batches older than the threshold whose cells are not all in the checkout. `claimedAt` gives the claim time
 * (ISO) for a batch, or undefined when unknown; an unknown age cannot be shown to be fresh, so it is listed.
 */
export function staleClaims(
  claims: Claims,
  opts: { now: Date; fxExists: (id: string, style: string) => boolean; claimedAt?: (batch: string, branch: string) => string | undefined; thresholdHours?: number },
): StaleClaim[] {
  const limit = opts.thresholdHours ?? STALE_CLAIM_HOURS;
  const out: StaleClaim[] = [];
  for (const [batch, v] of Object.entries(claims.batches)) {
    const missing = v.keys.filter((k) => { const { id, style } = kparts(k); return !opts.fxExists(id, style); });
    if (!missing.length) continue; // landed
    const at = v.at ?? opts.claimedAt?.(batch, v.branch);
    const ageHours = at && Number.isFinite(Date.parse(at)) ? (opts.now.getTime() - Date.parse(at)) / 3600000 : null;
    if (ageHours !== null && ageHours <= limit) continue; // young enough: still being worked on
    out.push({ batch, branch: v.branch, ageHours, cells: v.keys.length, landed: v.keys.length - missing.length, missing });
  }
  return out.sort((a, b) => (b.ageHours ?? Infinity) - (a.ageHours ?? Infinity));
}

export const fxExistsIn = (repo: string) => (id: string, style: string): boolean =>
  existsSync(join(repo, variantPath({ id, style })));

export const summaryLine = (cov: StyleCoverage[], stale: StaleClaim[]): string =>
  `coverage: ${cov.map((c) => `${c.style} ${c.landed}/${c.catalog}`).join(', ') || 'no catalog cells'}; stale claims (>${STALE_CLAIM_HOURS}h, not in main): ${stale.length}`;

export type Pr = { number: number; state: string };
export const formatStale = (s: StaleClaim, pr?: Pr[]): string =>
  `${s.batch} branch ${s.branch} age ${s.ageHours === null ? 'unknown' : `${s.ageHours.toFixed(1)}h`} cells ${s.cells} (${s.landed} in main)` +
  (pr ? ` PR ${pr.length ? pr.map((p) => `#${p.number} ${p.state}`).join(', ') : 'none'}` : '');
