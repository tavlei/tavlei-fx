// `factory critic-local <batch> [--backend jev|local]`: first-filter critic over every job in state `critic`.
// Writes factory/reviews/<id>/<style>/round-<n>-<backend>.json so the filters and the Opus critic never collide.
// A filter pass only hands the job to the Opus critic; a revise sends the job back to the author and uses no round.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { criticPaths, filterCapped, loadReviews, nextRound, nextStep } from '../critic';
import type { CritiqueInput } from '../critic-common';
import { jevCritique, loadJevCfg } from '../critic-jev';
import { QUESTION_SETS } from '../jev-question-sets';
import { localCritique, loadLocalCfg } from '../critic-local';
import { BatchManifest, readRecord, Review, writeRecord, type CheckReport, type Rules } from '../records';
import { filterReviewPath, fxHash, repoRoot, variantPath } from '../repo';

const badness = (r: Review): number => ('error' in r.result ? 1e9 : (r.result.verdict === 'pass' ? 0 : 1000) - r.result.mean);

/** The worst of several element reviews (error first, then revise, then the lowest mean); its notes list every element's mean. */
export function worstReview(rs: { element?: string; review: Review }[]): Review {
  const worst = rs.reduce((a, b) => (badness(b.review) > badness(a.review) ? b : a));
  if (rs.length < 2 || 'error' in worst.review.result) return worst.review;
  const list = rs.map((x) => `${x.element}: ${'error' in x.review.result ? 'error' : `${x.review.result.mean} ${x.review.result.verdict}`}`).join(', ');
  return { ...worst.review, result: { ...worst.review.result, notes: `Judged ${rs.length} elements (${list}); this is the worst, ${worst.element}. ${worst.review.result.notes}` } };
}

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
    if (filterCapped(job, rules)) continue; // filter retries used up for this Opus round: straight to Opus
    const rs = loadReviews(root, job.key);
    // A job in state `critic` has had its author fix after a revise: `author-fix` means a new round, `opus` the same round.
    const step0 = nextStep(rs, rules, filterCapped(job, rules));
    const fxPath = join(root, variantPath(job.key));
    const cur = existsSync(fxPath) ? fxHash(fxPath) : '';
    const real = rs.filter((r) => !('error' in r.result));
    // rounds are Opus rounds only (Claude, 06.12): filter reviews never use one up
    const top = real.filter((r) => r.critic === 'opus').reduce((mx, r) => Math.max(mx, r.round), 0);
    // the effect changed after the decisive reviews: they judged an older effect
    const topStale = !!cur && top > 0 && real.filter((r) => r.critic === 'opus' && r.round === top).every((r) => r.fxHash !== cur);
    let round: number;
    if (step0 === 'pass' || step0 === 'escalate') {
      if (step0 === 'escalate' || !topStale || top >= rules.maxRounds) continue;
      round = top + 1; // an old pass does not cover the changed effect: judge it again in a new round
    } else round = nextRound(rs);
    if (round > rules.maxRounds) continue;
    const out = filterReviewPath(job.key, round, backend);
    // never overwrite a real review of the current effect; an earlier error review or a stale one is redone
    if (existsSync(join(root, out))) {
      const old = readRecord(join(root, out), Review);
      if (!('error' in old.result) && !(cur && old.fxHash !== cur)) continue;
    }
    const p = criticPaths(batch, job.key, root, job.cells);
    // every gating (catalog-cell) element is judged; the worst one (an error, else a revise, else the lowest mean) is the
    // record. Information-only elements (the auto-added neutral render) are never judged here.
    const all = p.elements?.length ? p.elements : [{ ...p, element: undefined as string | undefined, info: undefined as boolean | undefined }];
    const targets = all.filter((t) => !t.info).length ? all.filter((t) => !t.info) : all;
    const reviews: { element?: string; review: Review }[] = [];
    for (const t of targets) {
      const cp = join(root, t.checkJson);
      reviews.push({
        element: t.element,
        review: await critique({
          key: job.key,
          round: round as 1 | 2 | 3,
          darkSheet: join(root, t.darkSheet),
          lightSheet: join(root, t.lightSheet),
          checks: existsSync(cp) ? (JSON.parse(readFileSync(cp, 'utf8')) as CheckReport) : undefined,
          element: t.element,
        }),
      });
    }
    const review = worstReview(reviews);
    writeRecord(join(root, out), review);
    done++;
    if ('error' in review.result) {
      lines.push(`${job.key.id}/${job.key.style} round ${round}: error: ${review.result.error}`);
      continue; // an error is not a round: the job stays in `critic`
    }
    if (review.result.verdict !== 'pass') job.filterRejects = (job.filterRejects ?? 0) + 1;
    const step = nextStep(loadReviews(root, job.key), rules, filterCapped(job, rules));
    job.rounds = Math.max(job.rounds, round - 1); // Opus rounds done so far, never the filter attempts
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
