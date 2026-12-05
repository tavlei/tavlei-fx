// `factory critic-local <batch> [--backend jev|local]`: first-filter critic over every job in state `critic`.
// Writes factory/reviews/<id>/<style>/round-<n>-<backend>.json so the filters and the Opus critic never collide.
// A filter pass only hands the job to the Opus critic; a revise ends the round (and may escalate at round 3).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { criticPaths, loadReviews, nextRound, nextStep } from '../critic';
import type { CritiqueInput } from '../critic-common';
import { jevCritique, loadJevCfg } from '../critic-jev';
import { QUESTION_SETS } from '../jev-question-sets';
import { localCritique, loadLocalCfg } from '../critic-local';
import { BatchManifest, readRecord, Review, writeRecord, type CheckReport, type Rules } from '../records';
import { filterReviewPath, repoRoot } from '../repo';

export type Critique = (input: CritiqueInput) => Promise<Review>;

/** Filter every job of a batch in state `critic` with one backend; returns the report lines. */
export async function filterBatch(root: string, batch: string, backend: 'jev' | 'local', critique: Critique): Promise<string[]> {
  const rules = JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as Rules;
  const mPath = join(root, `factory/batches/${batch}.yaml`);
  const m = readRecord(mPath, BatchManifest);
  const lines: string[] = [];
  let done = 0;
  for (const job of m.jobs) {
    if (job.state !== 'critic') continue;
    const rs = loadReviews(root, job.key);
    // A job in state `critic` has had its author fix after a revise: `author-fix` means a new round, `opus` the same round.
    const step0 = nextStep(rs, rules);
    if (step0 === 'pass' || step0 === 'escalate') continue;
    const round = nextRound(rs, rules);
    if (round > rules.maxRounds) continue;
    const out = filterReviewPath(job.key, round, backend);
    // never overwrite a real review; an earlier error review is retried
    if (existsSync(join(root, out)) && !('error' in readRecord(join(root, out), Review).result)) continue;
    const p = criticPaths(batch, job.key, root);
    const checksPath = join(root, p.checkJson);
    const review = await critique({
      key: job.key,
      round: round as 1 | 2 | 3,
      darkSheet: join(root, p.darkSheet),
      lightSheet: join(root, p.lightSheet),
      checks: existsSync(checksPath) ? (JSON.parse(readFileSync(checksPath, 'utf8')) as CheckReport) : undefined,
    });
    writeRecord(join(root, out), review);
    done++;
    if ('error' in review.result) {
      lines.push(`${job.key.id}/${job.key.style} round ${round}: error: ${review.result.error}`);
      continue; // an error is not a round: the job stays in `critic`
    }
    const step = nextStep(loadReviews(root, job.key), rules);
    job.rounds = round;
    if (step === 'author-fix') job.state = 'briefed';
    else if (step === 'escalate') job.state = 'escalated';
    lines.push(`${job.key.id}/${job.key.style} round ${round} ${backend}: ${step === 'opus' ? 'handed to the Opus critic' : step}`);
  }
  writeRecord(mPath, m);
  lines.push(`${done} job(s) filtered with ${backend}`);
  return lines;
}

export async function run(args: string[]): Promise<number> {
  const bi = args.indexOf('--backend');
  const qi = args.indexOf('--questions');
  const backend = bi >= 0 ? args[bi + 1] : 'local';
  const questions = qi >= 0 ? args[qi + 1] : undefined;
  const values = new Set([bi, qi].filter((i) => i >= 0).map((i) => i + 1));
  const batch = args.find((a, i) => !a.startsWith('--') && !values.has(i));
  if (!batch || (backend !== 'jev' && backend !== 'local') || (questions !== undefined && !QUESTION_SETS[questions])) {
    process.stderr.write(`usage: npm run factory -- critic-local <batch> [--backend jev|local] [--questions ${Object.keys(QUESTION_SETS).join('|')}]\n`);
    return 1;
  }
  const root = repoRoot();
  try {
    const critique: Critique = backend === 'jev'
      ? (i) => jevCritique(i, loadJevCfg(root), { root, questionSet: questions })
      : (i) => localCritique(i, loadLocalCfg(root), { root });
    for (const l of await filterBatch(root, batch, backend, critique)) process.stdout.write(`${l}\n`);
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
