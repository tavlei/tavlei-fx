// `factory reopen <batch> [<role>/<variant>/<style> ...]`: re-open jobs that the old rules escalated wrongly. Old rules:
// a Jev/local reject counted as a round and could escalate; the auto-added `neutral` render gated the job. Now only
// Opus rounds count and only catalog-cell elements gate. Re-opened jobs go to `authored`, so the next `batch run`
// re-renders them and writes the next Opus brief. History is kept: nothing is deleted (a set-aside review is renamed).
import { existsSync, readFileSync, renameSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { isInfoElement, loadReviews, opusReviewPath } from '../critic';
import { BatchManifest, readRecord, writeRecord, type BatchJob, type Review, type Rules } from '../records';
import { repoRoot } from '../repo';

type Why = 'filter-only' | 'rounds-used-by-filters' | 'neutral-only';

const realOpus = (root: string, job: BatchJob): Review[] => loadReviews(root, job.key).filter((r) => r.critic === 'opus' && !('error' in r.result));

/**
 * Why an escalated job should be re-opened, or null when its escalation stands (an Opus failure in the final round, with
 * real Opus rounds, on a gating element).
 *  - filter-only: no failing Opus review at the final round (the escalation came from a Jev/local reject);
 *  - rounds-used-by-filters: fewer Opus reviews than rounds, so filter attempts used rounds up;
 *  - neutral-only: the failing final Opus review blames `neutral`, which is not a catalog cell of the job (heuristic: its notes name it).
 */
export function reopenReason(root: string, job: BatchJob, rules: Pick<Rules, 'maxRounds'>): Why | null {
  if (job.state !== 'escalated') return null;
  const opus = realOpus(root, job);
  const fin = opus.find((r) => r.round >= rules.maxRounds && 'verdict' in r.result && r.result.verdict !== 'pass');
  if (!fin) return 'filter-only';
  if (opus.length < rules.maxRounds) return 'rounds-used-by-filters';
  const notes = 'notes' in fin.result ? fin.result.notes : '';
  if (/neutral/i.test(notes) && isInfoElement('neutral', job.cells.length ? job.cells : undefined)) return 'neutral-only';
  return null;
}

function applyReopen(root: string, job: BatchJob, why: Why, rules: Pick<Rules, 'maxRounds' | 'filterRetryMax'>): void {
  if (why === 'rounds-used-by-filters') {
    // Renumber the Opus reviews 1..n: only they are rounds now. Old files are renamed first so none overwrites another.
    const opus = realOpus(root, job).sort((a, b) => a.round - b.round);
    const moves = opus.map((r, i) => ({ r, from: join(root, opusReviewPath(job.key, r.round)), n: i + 1 }));
    for (const m of moves) if (m.r.round !== m.n) renameSync(m.from, `${m.from}.old-${m.r.round}`);
    for (const m of moves) {
      if (m.r.round === m.n) continue;
      const res = { ...(m.r.result as object), round: m.n } as Review['result'];
      writeRecord(join(root, opusReviewPath(job.key, m.n)), { ...m.r, round: m.n as 1 | 2 | 3, result: res });
      unlinkSync(`${m.from}.old-${m.r.round}`);
    }
  } else if (why === 'neutral-only') {
    // Set the final Opus review aside (renamed, not deleted): the final round is judged again on the gating elements only.
    const fin = realOpus(root, job).find((r) => r.round >= rules.maxRounds)!;
    const p = join(root, opusReviewPath(job.key, fin.round));
    if (existsSync(p)) renameSync(p, `${p}.set-aside-neutral`);
  }
  job.rounds = realOpus(root, job).length;
  job.state = 'authored';
  job.filterRejects = rules.filterRetryMax ?? 5; // filters used up: the next brief goes to Opus
  delete job.renderedHash;
  job.note = `reopened (${why}): batch run re-renders and writes the Opus brief`;
}

/** Re-open the matching jobs (all such jobs when `only` is empty); returns `<key> (<reason>)` per re-opened job. */
export function reopenBatch(root: string, batch: string, only: string[] = []): string[] {
  const rules = JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as Rules;
  const mPath = join(root, `factory/batches/${batch}.yaml`);
  const m = readRecord(mPath, BatchManifest);
  const name = (j: BatchJob) => `${j.key.id}/${j.key.style}`;
  const unknown = only.filter((o) => !m.jobs.some((j) => name(j) === o));
  if (unknown.length) throw new Error(`not in batch ${batch}: ${unknown.join(', ')}. What to do: check the ids (<role>/<variant>/<style>).`);
  const out: string[] = [];
  for (const j of m.jobs) {
    if (only.length && !only.includes(name(j))) continue;
    const why = reopenReason(root, j, rules);
    if (!why) continue;
    applyReopen(root, j, why, rules);
    out.push(`${name(j)} (${why})`);
  }
  if (out.length) writeRecord(mPath, m);
  return out;
}

export async function run(args: string[]): Promise<number> {
  const [batch, ...only] = args;
  if (!batch) {
    process.stderr.write('usage: npm run factory -- reopen <batch> [<role>/<variant>/<style> ...]\n');
    return 1;
  }
  try {
    const done = reopenBatch(repoRoot(), batch, only);
    for (const k of done) process.stdout.write(`reopened ${k}\n`);
    process.stdout.write(`${done.length} job(s) reopened; next: npm run factory -- batch run ${batch}\n`);
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
