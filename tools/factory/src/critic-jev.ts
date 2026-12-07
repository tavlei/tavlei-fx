// Jev critic backend (stage 2 T7): TypeSafe's Jev on OpenRouter, Decisions API (POST /api/alpha/decisions).
// One `score` question per rubric criterion, `noul` questions for the style checks; the style guide and the effect brief
// go in `state` with the dark and light sheets as image parts. Jev is a first filter: its pass hands to Opus.
//
// The API key is read at run time from the file named by env OPENROUTER_KEY_FILE. It is never printed, logged,
// stored in a record or put in a URL; every error text goes through redact().
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CRITERIA, errorReview, mean1, redact, readJson, worstFixes, configPath, type CritiqueInput } from './critic-common';
import { prepareImage, type ImageLimits } from './image';
import { buildSetQuestions, combineScores, DEFAULT_QUESTION_SET, forLifecycle, levelValue, questionSet, styleFacts, type QuestionSet } from './jev-question-sets';
import type { CriticResult, CriticScores, Review, ReviewDetail } from './records';
import { fxHash, repoRoot, variantPath } from './repo';

export type JevCfg = {
  endpoint: string;
  model: string;
  keyFileEnv: string;
  timeoutMs: number;
  image: ImageLimits;
  filter: { status: string; rejectBelowMean: number };
  noulYesAt: { status: string; value: number };
  /** Question set id (tools/factory/src/jev-question-sets.ts); default rubric-v1. */
  questionSet?: string;
  /** Filter rule per question set; falls back to `filter` (thresholds are guesses). */
  filters?: Record<string, { status: string; rejectBelowMean: number; rejectAtOrBelow: number }>;
};

/** The filter thresholds for a set: its own entry in `filters`, else the old `filter` with the "any criterion <= 3" rule. */
export function filterFor(cfg: JevCfg, setId: string): { rejectBelowMean: number; rejectAtOrBelow: number } {
  const f = cfg.filters?.[setId];
  return f ? { rejectBelowMean: f.rejectBelowMean, rejectAtOrBelow: f.rejectAtOrBelow } : { rejectBelowMean: cfg.filter.rejectBelowMean, rejectAtOrBelow: 3 };
}

/** Default key location when env OPENROUTER_KEY_FILE is not set (the studio's secrets folder, outside every repo). */
export const DEFAULT_KEY_FILE = 'C:/tavlei-gen/secrets/openrouter.key';

export type JevOpts = {
  root?: string;
  env?: Record<string, string | undefined>;
  now?: string;
  fetchImpl?: typeof fetch;
  retryDelayMs?: number;
  /** Test hook: skip the .fx.json read and stamp this hash. */
  fxHashOverride?: string;
  /** Question set id; overrides cfg.questionSet. */
  questionSet?: string;
};

export const loadJevCfg = (root: string = repoRoot()): JevCfg => readJson<JevCfg>(configPath(root, 'critic-jev.json'));

/** Read the key. Throws a config error (not a review error) that names the env var and never contains key text. */
export function readJevKey(cfg: Pick<JevCfg, 'keyFileEnv'>, env: Record<string, string | undefined> = process.env): string {
  const path = env[cfg.keyFileEnv] || DEFAULT_KEY_FILE;
  if (!existsSync(path)) {
    throw new Error(`Jev critic: key file not found (env ${cfg.keyFileEnv}, default ${DEFAULT_KEY_FILE}). What to do: put the OpenRouter key, one line, in that file, or set ${cfg.keyFileEnv} to the file that holds it.`);
  }
  const key = readFileSync(path, 'utf8').trim().split(/\r?\n/)[0]?.trim() ?? '';
  if (!key) throw new Error(`Jev critic: the key file named by env ${cfg.keyFileEnv} is empty. What to do: put the OpenRouter key on its first line.`);
  return key;
}

const img = (dataUrl: string) => ({ type: 'image_url', image_url: { url: dataUrl } });

/**
 * The `state` array: instructions, effect brief, style guide (full or short facts), checks, then the labelled sheets.
 * `light` is null when the set sends the dark sheet only.
 */
export function buildState(input: CritiqueInput, styleGuide: string, dark: string, light: string | null, guide: QuestionSet['guide'] = 'full'): unknown[] {
  const element = input.checks?.element ?? input.element;
  const brief = [
    `Effect brief: id "${input.key.id}", style "${input.key.style}"${element ? `, element "${element}"` : ''}, critic round ${input.round}.`,
    'The effect is a real-time game visual effect (particles, meshes, light). Judge only what the frames show.',
    ...(input.lifecycle === 'loop' ? ['It is a seamless loop: the frames are samples from an endless cycle, so it has no build-up, peak or fade-out.'] : []),
  ].join(' ');
  const checks = input.checks
    ? `Automated check results: ${input.checks.results.map((r) => `${r.name} ${r.status} (${r.detail})`).join('; ')}.`
    : 'No automated check results are attached.';
  const guideText = guide === 'facts' ? `Style facts for the style "${input.key.style}":\n${styleGuide}` : `Style guide for the style "${input.key.style}":\n${styleGuide}`;
  const sheets = light
    ? ['Image 1: the effect on the dark background (#101014):', img(dark), 'Image 2: the same effect on a light background (readability check):', img(light)]
    : ['Image: the effect on the dark background (#101014):', img(dark)];
  return [
    `You judge one game visual effect from ${light ? 'two contact sheets' : 'a contact sheet'}. Each sheet is a grid of 12 frames in time order: 4 columns by 3 rows, left to right, top to bottom.`,
    brief,
    guideText,
    ...(guide === 'facts' ? [] : [checks]),
    ...sheets,
  ];
}

/** The request body of one critique (also used by the tuning harness, docs/research/jev-critic-probe/tune.mts). */
export function buildRequest(input: CritiqueInput, cfg: JevCfg, set: QuestionSet, root: string): { model: string; state: unknown[]; questions: Record<string, unknown> } {
  const guide = set.guide === 'facts' ? styleFacts(input.key.style) : readFileSync(join(root, `docs/style/${input.key.style}.md`), 'utf8');
  const lim = { ...cfg.image, maxSide: Math.min(cfg.image.maxSide, set.maxSide) };
  const dark = prepareImage(input.darkSheet, lim).dataUrl;
  const light = set.images === 'dark' ? null : prepareImage(input.lightSheet, lim).dataUrl;
  return { model: cfg.model, state: buildState(input, guide, dark, light, set.guide), questions: buildSetQuestions(set, input.key.style) };
}

type ScoreAnswer = { type: 'score'; score: number; probabilities: Record<string, number>; confidence?: number };
type NoulAnswer = { type: 'noul'; noul: number };
export type DecisionsResponse = { answers?: Record<string, ScoreAnswer | NoulAnswer>; usage?: { input_tokens?: number; output_tokens?: number; cost?: number } };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Map a Decisions response to a Review; throws a plain Error on a malformed answer (caller turns it into an error review). */
export function mapAnswers(input: CritiqueInput, res: DecisionsResponse, cfg: JevCfg, base: Pick<Review, 'fxHash' | 'at' | 'model'>, latencyMs: number, set: QuestionSet = questionSet(cfg.questionSet ?? DEFAULT_QUESTION_SET)): Review {
  const answers = res.answers;
  if (!answers) throw new Error('response has no "answers"');
  const style = input.key.style;
  const detail: ReviewDetail = { scoreProbabilities: {}, scorePositions: {}, scoreConfidence: {}, noul: {} };
  const values: Record<string, number> = {};
  for (const q of set.scores(style)) {
    const a = answers[q.id];
    const top = q.levels.length - 1;
    if (!a || a.type !== 'score' || typeof a.score !== 'number' || !Number.isFinite(a.score)) throw new Error(`answer ${q.id} is missing or not a score`);
    if (a.score < 0 || a.score > top) throw new Error(`answer ${q.id} is ${a.score}, outside the ${q.levels.length} levels`);
    values[q.id] = levelValue(q, a, set.combine);
    const name = q.id.replace(/^score_/, '');
    detail.scorePositions![name] = Math.round(values[q.id]! * 1000) / 1000;
    detail.scoreProbabilities![name] = Object.fromEntries(Object.entries(a.probabilities ?? {}).map(([k, v]) => [String(q.levels[Number(k)]?.value ?? k), v]));
    if (typeof a.confidence === 'number') detail.scoreConfidence![name] = a.confidence;
  }
  const flags = set.flags(style);
  const checks: { id: string; ok: boolean }[] = [];
  let lightOk: boolean | null = null;
  for (const f of flags) {
    const qid = f.kind === 'defect' ? f.id : `check_${f.id}`;
    const a = answers[qid];
    if (!a || a.type !== 'noul' || typeof a.noul !== 'number' || a.noul < 0 || a.noul > 1) throw new Error(`answer ${qid} is missing or not a probability`);
    detail.noul![f.id] = a.noul;
    if (f.kind === 'check') checks.push({ id: f.id, ok: a.noul >= cfg.noulYesAt.value });
    if (f.kind === 'light') lightOk = a.noul >= cfg.noulYesAt.value;
  }
  // dark-only sets have no light question: the defect flag stands in when present, else unknown counts as not ok
  if (lightOk === null) lightOk = typeof detail.noul!.defect_light_vanishes === 'number' ? detail.noul!.defect_light_vanishes < cfg.noulYesAt.value : false;
  const exact = combineScores(set, style, values, detail.noul!);
  detail.scoreFinal = Object.fromEntries(CRITERIA.map((c) => [c, Math.round(exact[c] * 1000) / 1000]));
  const scores = Object.fromEntries(CRITERIA.map((c) => [c, Math.min(10, Math.max(1, Math.round(exact[c])))])) as CriticScores;
  const verdict = jevFilterVerdict(exact, filterFor(cfg, set.id), gateHits(set, style, detail.noul!));
  const result: CriticResult = {
    effect_id: input.key.id,
    style,
    round: input.round,
    scores,
    mean: mean1(scores),
    style_checks: checks.map((c) => ({ check: c.id, ok: c.ok })),
    light_bg_ok: lightOk,
    verdict,
    fixes: verdict === 'revise' ? worstFixes(scores, 'Jev') : [],
    notes: verdict === 'pass'
      ? `Jev first filter (questions ${set.id}${set.lifecycle ? `, ${set.lifecycle} rubric` : ''}): handed to the Opus critic. Jev gives probabilities, no text; see detail.`
      : `Jev first filter (questions ${set.id}${set.lifecycle ? `, ${set.lifecycle} rubric` : ''}): rejected by the filter rule (low mean or a criterion too low). Jev gives probabilities, no text; see detail.`,
  };
  const u = res.usage;
  detail.usage = { inputTokens: u?.input_tokens ?? 0, outputTokens: u?.output_tokens ?? 0, costUsd: typeof u?.cost === 'number' ? u.cost : null };
  detail.latencyMs = latencyMs;
  return { v: 1, key: input.key, round: input.round, critic: 'jev', result, detail, ...base };
}

/** Defect flags of the set whose p(yes) reached their gate. */
export function gateHits(set: QuestionSet, style: string, noul: Record<string, number>): string[] {
  return set.flags(style).filter((f) => f.kind === 'defect' && f.gate !== undefined && (noul[f.id] ?? 0) >= f.gate).map((f) => f.id);
}

/**
 * Filter rule on the unrounded criteria: revise if the mean is below the cut, any criterion is at or below the floor,
 * or a gated defect flag fired.
 */
export function jevFilterVerdict(exact: Record<string, number>, f: { rejectBelowMean: number; rejectAtOrBelow: number }, gates: string[] = []): 'pass' | 'revise' {
  const v = Object.values(exact);
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  return m < f.rejectBelowMean || v.some((x) => x <= f.rejectAtOrBelow) || gates.length > 0 ? 'revise' : 'pass';
}

/** taxonomy.lifecycle of an .fx.json, or undefined when the file has none or does not parse. */
export function fxLifecycle(path: string): string | undefined {
  try {
    const lc = (JSON.parse(readFileSync(path, 'utf8')) as { taxonomy?: { lifecycle?: unknown } }).taxonomy?.lifecycle;
    return typeof lc === 'string' ? lc : undefined;
  } catch {
    return undefined;
  }
}

/**
 * One Jev critique. Config errors (key file missing or empty) throw. Everything else that goes wrong (HTTP error, bad
 * answer, network) is an `error` review, never a pass. Costs and probabilities are kept in `detail`.
 */
export async function jevCritique(input: CritiqueInput, cfg: JevCfg, opts: JevOpts = {}): Promise<Review> {
  const root = opts.root ?? repoRoot();
  const env = opts.env ?? process.env;
  const key = readJevKey(cfg, env);
  const at = opts.now ?? new Date().toISOString();
  const hash = opts.fxHashOverride ?? (existsSync(join(root, variantPath(input.key))) ? fxHash(join(root, variantPath(input.key))) : '');
  if (!hash) throw new Error(`${variantPath(input.key)} does not exist. What to do: check the id and style.`);
  if (input.lifecycle === undefined) input = { ...input, lifecycle: fxLifecycle(join(root, variantPath(input.key))) };
  const fail = (m: string) => errorReview(input, 'jev', cfg.model, m, hash, at, [key]);
  const set = forLifecycle(questionSet(opts.questionSet ?? cfg.questionSet ?? DEFAULT_QUESTION_SET), input.lifecycle);
  let body: string;
  try {
    body = JSON.stringify(buildRequest(input, cfg, set, root));
  } catch (e) {
    return fail(`jev input: ${(e as Error).message}`);
  }
  const doFetch = opts.fetchImpl ?? fetch;
  let lastErr = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await sleep(opts.retryDelayMs ?? 3000);
    const t0 = Date.now();
    try {
      const resp = await doFetch(cfg.endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(cfg.timeoutMs),
      });
      const text = await resp.text();
      if (!resp.ok) {
        lastErr = `Jev HTTP ${resp.status}: ${text.slice(0, 300)}`;
        if (resp.status === 429 || resp.status >= 500) continue;
        return fail(lastErr);
      }
      try {
        return mapAnswers(input, JSON.parse(text) as DecisionsResponse, cfg, { fxHash: hash, at, model: cfg.model }, Date.now() - t0, set);
      } catch (e) {
        return fail(`Jev answer not usable: ${(e as Error).message}`);
      }
    } catch (e) {
      lastErr = `Jev request failed: ${(e as Error).message}${(e as { cause?: { code?: string } }).cause?.code ? ` (${(e as { cause: { code: string } }).cause.code})` : ''}`;
    }
  }
  return fail(`${lastErr}. What to do: check the network and the OpenRouter status, then run the critic again`);
}

export { redact };
