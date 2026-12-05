// Opus critic brief, review records, round logic and batch gate (stage 2 plan, T8).
// The factory never calls an AI: it renders briefs for fresh Opus agents and validates what they answer.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BatchManifest, CriticResult, criticPasses, readRecord, Review, writeRecord } from './records';
import type { Rules, VariantKey } from './records';
import { batchRoot, defaultElement, renderDir } from './layout';
import { fxHash, repoRoot, variantPath } from './repo';

export type ElementPaths = CriticPaths & { element: string; /** Rendered for information only: its verdicts never gate the job. */ info?: boolean };
export type CriticPaths = { darkSheet: string; lightSheet: string; gif: string; checkJson: string; /** Every rendered element, default first (only when criticPaths could list the render dir). */ elements?: ElementPaths[] };

/** Element render dirs of a variant (those with a sheet.png), the default element first. */
export function renderedElements(batch: string, k: VariantKey, root: string = repoRoot()): string[] {
  const base = join(root, renderDir(batchRoot(batch), 'web', k, '.'));
  if (!existsSync(base)) return [];
  const first = defaultElement(k, root);
  const names = readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(base, e.name, 'sheet.png'))).map((e) => e.name).sort();
  return [...names.filter((n) => n === first), ...names.filter((n) => n !== first)];
}

/**
 * Only elements that are catalog cells of the job gate it (Claude, 06.12). The auto-added `neutral` render is for
 * information only unless `neutral` is itself a catalog cell. Cell keys are `<id>:<element>:<style>:<intensity>`;
 * with no cells known every element gates.
 */
export function isInfoElement(element: string, cells?: string[]): boolean {
  return !!cells?.length && element === 'neutral' && !cells.some((c) => c.split(':')[1] === 'neutral');
}

/** The renders a critic looks at: the batch layout of T6 (src/layout.ts), defaultElement dir, repo-relative. */
export function criticPaths(batch: string, k: VariantKey, root: string = repoRoot(), cells?: string[]): CriticPaths {
  const at = (element: string) => {
    const d = renderDir(batchRoot(batch), 'web', k, element);
    return { element, ...(isInfoElement(element, cells) ? { info: true } : {}), darkSheet: `${d}/sheet.png`, lightSheet: `${d}/light/sheet.png`, gif: `${d}/anim.gif`, checkJson: `${d}/check.json` };
  };
  const { element: _e, ...main } = at(defaultElement(k, root));
  delete (main as { info?: boolean }).info;
  const elements = renderedElements(batch, k, root).map(at);
  return elements.length ? { ...main, elements } : main;
}

const reviewDir = (k: VariantKey) => `factory/reviews/${k.id}/${k.style}`;
/** Each critic has its own file per round: round-<n>-local.json, round-<n>-jev.json (first filters) and round-<n>-opus.json. */
export const opusReviewPath = (k: VariantKey, round: number): string => `${reviewDir(k)}/round-${round}-opus.json`;
export const criticBriefPath = (batch: string, k: VariantKey, round: number): string =>
  `out/factory/${batch}/critic/${k.id}/${k.style}/round-${round}.md`;

/** One line per rendered element; the critic must look at every one, not only the default. */
export function elementList(paths: CriticPaths): string {
  const els = paths.elements ?? [];
  if (els.length < 2) return '(one element: the files above)';
  return els.map((e, i) => `- ${e.element}${i === 0 ? ' (default, the files above)' : ''}${e.info ? ' (information only: do not score it, it must not affect the verdict)' : ''}: dark \`${e.darkSheet}\`, light \`${e.lightSheet}\`, gif \`${e.gif}\`, checks \`${e.checkJson}\``).join('\n');
}

export function renderCriticBrief(k: VariantKey, round: number, paths: CriticPaths, root: string = repoRoot(), maxRounds = 3): string {
  const tpl = readFileSync(join(root, 'tools/factory/templates/critic-brief.md'), 'utf8');
  const rubric = readFileSync(join(root, 'docs/style/critic-rubric.md'), 'utf8');
  const guide = readFileSync(join(root, `docs/style/${k.style}.md`), 'utf8');
  const vars: Record<string, string> = {
    effect_id: k.id, style: k.style, round: String(round), max_rounds: String(maxRounds),
    dark_sheet: paths.darkSheet, light_sheet: paths.lightSheet, gif: paths.gif, check_json: paths.checkJson,
    rubric, style_guide: guide,
    elements: elementList(paths),
  };
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, n: string) => vars[n] ?? `{{${n}}}`);
}

/** All reviews of a variant, ordered by round; first filters (local, jev) before opus within a round. */
export function loadReviews(root: string, k: VariantKey): Review[] {
  const dir = join(root, reviewDir(k));
  if (!existsSync(dir)) return [];
  const rank = (c: Review['critic']) => (c === 'opus' ? 2 : c === 'jev' ? 1 : 0);
  const rs = readdirSync(dir).filter((f) => /^round-\d+(-(opus|jev|local))?\.json$/.test(f)).map((f) => readRecord(join(dir, f), Review));
  return rs.sort((a, b) => a.round - b.round || rank(a.critic) - rank(b.critic));
}

const failed = (r: Review): boolean => !('error' in r.result);

/**
 * Next step for one variant. Only Opus critic reviews are rounds (Claude, 06.12): the round limit counts them alone.
 * Jev and local reviews are filters for the coming Opus round (their round number is topOpus+1): a reject sends the
 * job back to the author without using a round, a pass hands it to Opus. After `filterCapped` rejects (rules
 * filterRetryMax, a guess) the job goes to Opus anyway. Only an Opus failure in the final round escalates. An `error`
 * review is not a review. With no review yet the answer is `opus`.
 */
export function nextStep(reviews: Review[], rules: Pick<Rules, 'maxRounds' | 'critic'>, filterCapped = false): 'author-fix' | 'opus' | 'pass' | 'escalate' {
  const real = reviews.filter(failed);
  const opus = real.filter((r) => r.critic === 'opus');
  const top = opus.reduce((m, r) => Math.max(m, r.round), 0);
  const filters = real.filter((r) => r.critic !== 'opus' && r.round === top + 1);
  if (filters.length) {
    const revise = filters.some((r) => (r.result as CriticResult).verdict !== 'pass');
    return revise && !filterCapped ? 'author-fix' : 'opus';
  }
  const last = opus.find((r) => r.round === top);
  if (!last) return 'opus';
  const res = last.result as CriticResult;
  if (criticPasses(res, rules) && res.verdict === 'pass') return 'pass';
  return top >= rules.maxRounds ? 'escalate' : 'author-fix';
}

/** The Opus round the next critic brief is for: one more than the last real Opus review. */
export function nextRound(reviews: Review[], _rules?: Pick<Rules, 'maxRounds' | 'critic'>): number {
  return reviews.filter((r) => failed(r) && r.critic === 'opus').reduce((m, r) => Math.max(m, r.round), 0) + 1;
}

/** True once a job used up its filter retries for this Opus round (rules.filterRetryMax, a guess). */
export const filterCapped = (job: { filterRejects?: number }, rules: Pick<Rules, 'filterRetryMax'>): boolean => (job.filterRejects ?? 0) >= (rules.filterRetryMax ?? 5);

export type Gate = { passRate: number; stop: boolean; finished: number; passed: number; escalated: VariantKey[] };
/**
 * Pass rate over jobs that finished their rounds (passed or escalated). Threshold is a guess (spec s.10). One escalated
 * cell pauses only itself (it is listed for the owner): the batch gate stops only when two or more cells escalated.
 */
export function batchGate(m: BatchManifest, rules: Pick<Rules, 'batchPassMin'>): Gate {
  const passed = m.jobs.filter((j) => j.state === 'passed').length;
  const finished = passed + m.jobs.filter((j) => j.state === 'escalated').length;
  const passRate = finished === 0 ? 0 : passed / finished;
  const escalated = m.jobs.filter((j) => j.state === 'escalated').map((j) => j.key);
  return { passRate, stop: finished > 0 && passRate < rules.batchPassMin && escalated.length > 1, finished, passed, escalated };
}

type RecordOpts = { root?: string; rules?: Rules; model?: string; now?: string };

/** Validate an Opus critic answer against the rubric rules and the variant, then write the review. */
export function recordReview(jsonPath: string, k: VariantKey, critic: 'opus', opts: RecordOpts = {}): Review {
  const root = opts.root ?? repoRoot();
  const rules = opts.rules ?? (JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as Rules);
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(jsonPath, 'utf8'));
  } catch (e) {
    throw new Error(`${jsonPath}: not valid JSON (${(e as Error).message}). What to do: ask the critic for exactly the rubric JSON.`);
  }
  const parsed = CriticResult.safeParse(raw);
  if (!parsed.success) {
    const i = parsed.error.issues[0]!;
    throw new Error(`${jsonPath}: ${i.path.join('.') || '(root)'}: ${i.message}. What to do: ask the critic to fix that field and answer again.`);
  }
  const r = parsed.data;
  const bad = (what: string, todo: string) => {
    throw new Error(`${jsonPath}: ${what}. What to do: ${todo}.`);
  };
  if (r.effect_id !== k.id) bad(`effect_id "${r.effect_id}" is not "${k.id}"`, 'check the critic judged the right effect and ask again');
  if (r.style !== k.style) bad(`style "${r.style}" is not "${k.style}"`, 'check the critic judged the right style and ask again');
  if (r.round > rules.maxRounds) bad(`round ${r.round} is beyond the ${rules.maxRounds} rounds allowed`, 'escalate to the owner, there is no further round');
  const passes = criticPasses(r, rules);
  if (r.verdict === 'pass' && !passes) bad('verdict "pass" but the scores break the pass rule', 'ask the critic to apply the rubric pass rule');
  if (r.verdict !== 'pass' && passes) bad(`verdict "${r.verdict}" but the scores meet the pass rule`, 'ask the critic to apply the rubric pass rule');
  if (r.verdict === 'escalate' && r.round !== rules.maxRounds) bad(`verdict "escalate" at round ${r.round}`, `use "revise"; escalate is only for round ${rules.maxRounds}`);
  if (r.verdict === 'pass' && r.fixes.length) bad('fixes must be empty on pass', 'ask the critic to drop them');
  if (r.verdict !== 'pass' && (r.fixes.length < 1 || r.fixes.length > 3)) bad(`fixes has ${r.fixes.length} items, 1-3 are required when not passing`, 'ask the critic for 1-3 concrete fixes');
  const hashPath = join(root, variantPath(k));
  if (!existsSync(hashPath)) bad(`${variantPath(k)} does not exist`, 'check the id and style');
  const review: Review = {
    v: 1, key: k, fxHash: fxHash(hashPath), round: r.round, critic,
    model: opts.model ?? 'opus', at: opts.now ?? new Date().toISOString(), result: r,
  };
  writeRecord(join(root, opusReviewPath(k, r.round)), review);
  return review;
}

/** A filter review of the coming round rejected the effect as it is now. A missing effect file counts as not current. */
function filterRejectsCurrent(root: string, j: { key: VariantKey }, rs: Review[]): boolean {
  const fx = join(root, variantPath(j.key));
  if (!existsSync(fx)) return false;
  const cur = fxHash(fx);
  const top = nextRound(rs);
  return rs.some((r) => failed(r) && r.critic !== 'opus' && r.round === top && r.fxHash === cur && (r.result as CriticResult).verdict !== 'pass');
}

export type BriefPlan = { key: VariantKey; round: number; path: string; text: string };

/** One brief per job in state `critic` whose next step is `opus`. Never a brief beyond maxRounds. */
export function planCriticBriefs(root: string, m: BatchManifest, rules: Rules, templateRoot: string = root): BriefPlan[] {
  const out: BriefPlan[] = [];
  for (const j of m.jobs) {
    if (j.state !== 'critic') continue;
    const rs = loadReviews(root, j.key);
    // State `critic` = the author has fixed after a revise (`author-fix`: next round) or the filter handed over (`opus`).
    const step = nextStep(rs, rules, filterCapped(j, rules));
    if (step === 'pass' || step === 'escalate') continue;
    // a filter reject of the current effect sends the job back to the author: no Opus brief
    if (step === 'author-fix' && filterRejectsCurrent(root, j, rs)) continue;
    const round = nextRound(rs, rules);
    if (round > rules.maxRounds) continue;
    out.push({
      key: j.key, round, path: criticBriefPath(m.batch, j.key, round),
      text: renderCriticBrief(j.key, round, criticPaths(m.batch, j.key, root, j.cells), templateRoot, rules.maxRounds),
    });
  }
  return out;
}
