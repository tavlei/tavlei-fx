// Owner decision page for escalated effects (jobs that failed the Opus critic after 3 rounds), pure part: which jobs are
// escalated, the last Opus round of each, its previews and the verdict already recorded in picks/<batch>.yaml.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BatchManifest, PickFile, Review, readRecord, type CriticScores, type Pick, type VariantKey } from '../../factory/src/records';
import { fxHash, variantPath } from '../../factory/src/repo';
import { isFile } from './pick-core';

export type EscalatedJob = { key: VariantKey; batch: string; rounds: number };

export type EscalatedItem = EscalatedJob & {
  fxHash: string;
  /** Last Opus round; `stale` = it judged an older version of the effect file. Null if there is no Opus review. */
  review: { round: number; mean: number; scores: CriticScores; notes: string; fixes: string[]; stale: boolean } | null;
  /** Paths relative to the render root, null if not rendered yet. */
  videos: { dark: string | null; light: string | null };
  /** Verdict already recorded in picks/<batch>.yaml at the current hash. */
  pick: Pick | null;
};

export type Bg = 'dark' | 'light';
export const BGS: Bg[] = ['dark', 'light'];

/** `<id>/<style>/<hash12>-<bg>.mp4`: a new version of the effect gets a new file. */
export const videoRel = (key: VariantKey, hash: string, bg: Bg): string => `${key.id}/${key.style}/${hash.slice(0, 12)}-${bg}.mp4`;

/** Jobs whose latest state (batches in name order; a later batch wins) is escalated, sorted by id and style. */
export function escalatedJobs(repo: string): EscalatedJob[] {
  const dir = join(repo, 'factory', 'batches');
  const names = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && /\.ya?ml$/.test(e.name)).map((e) => e.name).sort() : [];
  const last = new Map<string, EscalatedJob & { state: string }>();
  for (const n of names) {
    const m = readRecord(join(dir, n), BatchManifest);
    for (const j of m.jobs) last.set(`${j.key.id}/${j.key.style}`, { key: j.key, batch: m.batch, rounds: j.rounds, state: j.state });
  }
  return [...last.entries()]
    .filter(([, j]) => j.state === 'escalated')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([, { state: _s, ...j }]) => j);
}

function lastOpus(repo: string, key: VariantKey): Review | null {
  const base = join(repo, 'factory', 'reviews', key.id, key.style);
  if (!existsSync(base)) return null;
  let best: Review | null = null;
  for (const f of readdirSync(base).filter((n) => /^round-\d+(-opus)?\.json$/.test(n))) {
    let r: Review;
    try {
      r = readRecord(join(base, f), Review);
    } catch {
      continue;
    }
    if (r.critic !== 'opus' || 'error' in r.result) continue;
    if (!best || r.round > best.round || (r.round === best.round && r.at > best.at)) best = r;
  }
  return best;
}

/** Escalated jobs with their last Opus note, previews under `outRoot` and the verdict in picks/<batch>.yaml. Jobs whose effect file is gone are left out. */
export function escalatedList(repo: string, outRoot: string, batch: string): EscalatedItem[] {
  const pf = join(repo, 'picks', `${batch}.yaml`);
  const picks = existsSync(pf) ? readRecord(pf, PickFile).picks : [];
  const out: EscalatedItem[] = [];
  for (const job of escalatedJobs(repo)) {
    const fx = join(repo, variantPath(job.key));
    if (!existsSync(fx)) continue;
    const hash = fxHash(fx);
    const rev = lastOpus(repo, job.key);
    const res = rev && !('error' in rev.result) ? rev.result : null;
    const vid = (bg: Bg): string | null => (isFile(join(outRoot, videoRel(job.key, hash, bg))) ? videoRel(job.key, hash, bg) : null);
    out.push({
      ...job,
      fxHash: hash,
      review:
        rev && res
          ? {
              round: rev.round,
              mean: res.mean,
              scores: res.scores,
              notes: res.notes,
              fixes: res.fixes.map((f) => `${f.criterion}${f.layer ? ` (${f.layer})` : ''}: ${f.change}`),
              stale: rev.fxHash !== hash,
            }
          : null,
      videos: { dark: vid('dark'), light: vid('light') },
      pick: picks.find((p) => p.effect === job.key.id && p.style === job.key.style && p.fxHash === hash) ?? null,
    });
  }
  return out;
}
