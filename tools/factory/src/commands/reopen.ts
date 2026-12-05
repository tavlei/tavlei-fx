// `factory reopen <batch> [<role>/<variant>/<style> ...]`: re-open jobs that the old rule escalated on a Jev/local reject alone.
// An escalation stands only when an Opus critic failed the job in the final round. Any other escalated job goes back to
// `authored` so the next `batch run` re-renders it and writes the final-round Opus brief.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadReviews } from '../critic';
import { BatchManifest, readRecord, writeRecord, type BatchJob, type Rules } from '../records';
import { repoRoot } from '../repo';

/** True when the job's escalation did not come from an Opus review at the final round. */
export function escalatedByFilterOnly(root: string, job: BatchJob, rules: Pick<Rules, 'maxRounds'>): boolean {
  if (job.state !== 'escalated') return false;
  const opusFail = loadReviews(root, job.key).some((r) => r.critic === 'opus' && !('error' in r.result) && r.round >= rules.maxRounds && r.result.verdict !== 'pass');
  return !opusFail;
}

/** Re-open the matching jobs (all such jobs when `only` is empty); returns the re-opened keys. */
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
    if (!escalatedByFilterOnly(root, j, rules)) continue;
    j.state = 'authored';
    // one round back, so batch run renders the unchanged effect again; the round-3 filter review stays and the Opus brief is round 3
    j.rounds = Math.max(0, rules.maxRounds - 1);
    delete j.renderedHash;
    j.note = 'reopened: escalated by a filter alone; batch run re-renders and writes the final-round Opus brief';
    out.push(name(j));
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
