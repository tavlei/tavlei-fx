import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { afterEach, describe, expect, it } from 'vitest';
import { CRITERIA, filterVerdict } from '../src/critic-common';
import { DEFAULT_KEY_FILE, gateHits, jevCritique, mapAnswers, jevFilterVerdict, loadJevCfg, readJevKey, type JevCfg } from '../src/critic-jev';
import { buildSetQuestions, combineScores, DEFAULT_QUESTION_SET, forLifecycle, levelValue, QUESTION_SETS, questionSet, type QuestionSet } from '../src/jev-question-sets';
import { downscale, fitSize } from '../src/image';
import { ANCHORS, buildQuestions, levels, styleChecks } from '../src/jev-questions';
import { nextStep } from '../src/critic';
import { filterReviewPath, repoRoot } from '../src/repo';
import { CANARY, fakeServer, fixture } from './critic-backends-helpers';
import { key, review, GOOD } from './helpers';
import rules from '../rules.json';

const R = rules as never;
const base = loadJevCfg(repoRoot());
// the fake answers below follow the rubric-v1 question set (ten levels per criterion)
const cfgFor = (url: string): JevCfg => ({ ...base, endpoint: `${url}/api/alpha/decisions`, questionSet: 'rubric-v1' });

/** A Decisions answer: score levels are 0-based positions, noul values per id. */
function answer(levelsByCriterion: number[], noul = 0.9, usage: object = { input_tokens: 1000, output_tokens: 0, cost: 0.0001 }) {
  const crit = ['readability', 'value_colour', 'timing_weight', 'layering_richness', 'style_fidelity', 'technical'];
  const answers: Record<string, unknown> = {};
  crit.forEach((c, i) => {
    const pos = levelsByCriterion[i]!;
    const lo = Math.floor(pos);
    const probs: Record<string, number> = { [String(lo)]: 1 };
    answers[`score_${c}`] = { type: 'score', score: pos, probabilities: probs, confidence: 0.9 };
  });
  for (const c of styleChecks('toon')) answers[`check_${c.id}`] = { type: 'noul', noul };
  answers['check_light_bg_ok'] = { type: 'noul', noul };
  return { model: 'jev-1.14.0', answers, usage, provider: 'TypeSafe' };
}
// levels 7 -> rubric 8
const GOOD_LV = [7, 7, 7, 7, 7, 7];

const closers: (() => Promise<void>)[] = [];
afterEach(async () => { while (closers.length) await closers.pop()!(); });
async function serve(h: Parameters<typeof fakeServer>[0]) { const s = await fakeServer(h); closers.push(s.close); return s; }

describe('jev critic', () => {
  it('sends the real Decisions request: model, both sheets as png image parts, rubric score questions, noul checks, bearer key', async () => {
    const f = fixture();
    const s = await serve(() => [200, answer(GOOD_LV)]);
    const r = await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor(s.url), { root: f.root, env: f.env, now: '2026-12-05T00:00:00Z' });
    expect(s.seen).toHaveLength(1);
    const req = s.seen[0]!;
    expect(req.url).toBe('/api/alpha/decisions');
    expect(req.headers.authorization).toBe(`Bearer ${CANARY}`);
    expect(req.body.model).toBe('typesafe/jev-1.14');
    const images = req.body.state.filter((p: any) => p && p.type === 'image_url');
    expect(images).toHaveLength(2);
    for (const im of images) expect(im.image_url.url).toMatch(/^data:image\/png;base64,/);
    expect(JSON.stringify(req.body.state)).toContain('flat bands'); // style guide in state
    expect(JSON.stringify(req.body.state)).toContain('projectile/fireball'); // effect brief in state
    const q = req.body.questions;
    for (const c of ['readability', 'value_colour', 'timing_weight', 'layering_richness', 'style_fidelity', 'technical']) {
      expect(q[`score_${c}`].type).toBe('score');
      expect(q[`score_${c}`].criteria).toHaveLength(10);
    }
    expect(Object.values(q).filter((x: any) => x.type === 'noul').length).toBe(styleChecks('toon').length + 1);
    expect(r.critic).toBe('jev');
    expect(r.model).toBe('typesafe/jev-1.14');
    expect(r.result).toMatchObject({ scores: { readability: 8, technical: 8 }, mean: 8, verdict: 'pass', light_bg_ok: true });
  });

  it('keeps probabilities, usage cost and latency in the record, and never the key', async () => {
    const f = fixture();
    const s = await serve(() => [200, answer([6.4, 7, 7, 7, 7, 7])]);
    const r = await jevCritique({ key, round: 2, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor(s.url), { root: f.root, env: f.env });
    expect(r.round).toBe(2);
    expect(r.detail?.scorePositions?.readability).toBeCloseTo(7.4);
    expect(r.detail?.scoreProbabilities?.readability).toEqual({ '7': 1 });
    expect(r.detail?.noul?.light_bg_ok).toBe(0.9);
    expect(r.detail?.usage).toEqual({ inputTokens: 1000, outputTokens: 0, costUsd: 0.0001 });
    expect(r.detail?.latencyMs).toBeGreaterThanOrEqual(0);
    expect(JSON.stringify(r)).not.toContain(CANARY);
  });

  it('scales a 2051x1538 sheet to Jev limits before sending', async () => {
    const f = fixture([2051, 1538]);
    const s = await serve(() => [200, answer(GOOD_LV)]);
    await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor(s.url), { root: f.root, env: f.env });
    const im = s.seen[0]!.body.state.find((p: any) => p?.type === 'image_url');
    const png = PNG.sync.read(Buffer.from(im.image_url.url.split(',')[1], 'base64'));
    expect(Math.max(png.width, png.height)).toBeLessThanOrEqual(1568);
    expect(png.width * png.height).toBeLessThanOrEqual(2458624);
    expect(png.width / png.height).toBeCloseTo(2051 / 1538, 1);
  });

  it('filter rule: mean below the cut or any criterion <= 3 -> revise; otherwise hand to opus', async () => {
    const f = fixture();
    const run = async (lv: number[]) => {
      const s = await serve(() => [200, answer(lv)]);
      return jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor(s.url), { root: f.root, env: f.env });
    };
    expect((await run(GOOD_LV)).result).toMatchObject({ verdict: 'pass', fixes: [] });
    const low = await run([3, 3, 3, 3, 3, 3]); // rubric 4, mean 4 < 5 (guess)
    expect(low.result).toMatchObject({ verdict: 'revise' });
    expect((low.result as any).fixes.length).toBeGreaterThanOrEqual(1);
    const one = await run([7, 7, 7, 7, 7, 2]); // technical = 3 -> revise although mean is 6.8
    expect(one.result).toMatchObject({ verdict: 'revise', scores: { technical: 3 } });
    // negative control: the same answer with technical 4 is handed on
    expect((await run([7, 7, 7, 7, 7, 3])).result).toMatchObject({ verdict: 'pass' });
  });

  it('a Jev pass never reviews a variant: the next step is still opus (negative control: opus pass passes)', () => {
    const j = { ...review(1, 'local', GOOD), critic: 'jev' as const };
    expect(nextStep([j], R)).toBe('opus');
    expect(nextStep([j, review(1, 'opus', GOOD)], R)).toBe('pass');
    expect(nextStep([{ ...review(1, 'local', [5, 7, 7, 7, 7, 7]), critic: 'jev' as const }], R)).toBe('author-fix');
  });

  it('ids per critic never collide', () => {
    expect(filterReviewPath(key, 2, 'jev')).toBe('factory/reviews/projectile/fireball/toon/round-2-jev.json');
    expect(filterReviewPath(key, 2, 'local')).toBe('factory/reviews/projectile/fireball/toon/round-2-local.json');
  });

  it('answer that is not usable -> error review, never pass', async () => {
    const f = fixture();
    const go = async (body: unknown) => {
      const s = await serve(() => [200, body as never]);
      return jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor(s.url), { root: f.root, env: f.env });
    };
    expect((await go('not json')).result).toHaveProperty('error');
    expect((await go({ answers: {} })).result).toHaveProperty('error');
    const bad = answer(GOOD_LV) as any;
    bad.answers.score_readability.score = 12; // outside the ten levels
    expect((await go(bad)).result).toHaveProperty('error');
    const bad2 = answer(GOOD_LV) as any;
    bad2.answers.check_light_bg_ok.noul = 3;
    expect((await go(bad2)).result).toHaveProperty('error');
  });

  it('HTTP 400 that echoes the Authorization header -> error with no key text', async () => {
    const f = fixture();
    const s = await serve((seen) => [400, { error: { message: `bad request, headers: ${JSON.stringify(seen.headers)} Authorization: Bearer ${CANARY}` } }]);
    const r = await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor(s.url), { root: f.root, env: f.env });
    expect(r.result).toHaveProperty('error');
    expect(JSON.stringify(r)).not.toContain(CANARY);
    expect(JSON.stringify(r)).toContain('HTTP 400');
  });

  it('retries once on a 5xx and then succeeds', async () => {
    const f = fixture();
    const s = await serve((_, n) => (n === 1 ? [503, { error: 'busy' }] : [200, answer(GOOD_LV)]));
    const r = await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor(s.url), { root: f.root, env: f.env, retryDelayMs: 1 });
    expect(s.seen).toHaveLength(2);
    expect(r.result).toHaveProperty('verdict', 'pass');
  });

  it('endpoint refused -> error review (never pass)', async () => {
    const f = fixture();
    const r = await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor('http://127.0.0.1:1'), { root: f.root, env: f.env, retryDelayMs: 1 });
    expect(r.result).toHaveProperty('error');
  });

  it('key file missing -> clear error naming the env var, and no key text anywhere', async () => {
    const f = fixture();
    const env = { OPENROUTER_KEY_FILE: join(f.root, 'nope.txt') };
    let msg = '';
    try {
      await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, cfgFor('http://127.0.0.1:1'), { root: f.root, env });
    } catch (e) { msg = (e as Error).message; }
    expect(msg).toContain('OPENROUTER_KEY_FILE');
    expect(msg).toMatch(/What to do/);
    expect(msg).not.toContain(CANARY);
    expect(DEFAULT_KEY_FILE).toContain('openrouter.key');
  });

  it('an empty key file -> error naming the env var', () => {
    const f = fixture();
    const empty = join(f.root, 'empty.txt');
    require('node:fs').writeFileSync(empty, '\n');
    expect(() => readJevKey(base, { OPENROUTER_KEY_FILE: empty })).toThrow(/OPENROUTER_KEY_FILE.*empty/);
  });
});

describe('jev questions', () => {
  const rubric = readFileSync(join(repoRoot(), 'docs/style/critic-rubric.md'), 'utf8');
  it('the 3/6/9 anchors still appear in the rubric (drift guard)', () => {
    for (const [name, a] of Object.entries(ANCHORS)) for (const t of [a.a3, a.a6, a.a9]) expect(rubric, `${name}: ${t}`).toContain(t.split(';')[0]!.split(',')[0]!);
  });
  it('every criterion has ten distinct level descriptions', () => {
    for (const a of Object.values(ANCHORS)) expect(new Set(levels(a)).size).toBe(10);
  });
  it('every rubric style has checks; an unknown style is a clear error', () => {
    for (const st of ['toon', 'realistic', 'anime', 'sci_fi_holo']) expect(buildQuestions(st)).toBeTruthy();
    expect(() => buildQuestions('pixel')).toThrow(/What to do/);
  });
});

describe('image helpers', () => {
  it('fitSize keeps small images and shrinks big ones inside both limits', () => {
    const lim = base.image;
    expect(fitSize(512, 512, lim)).toEqual({ width: 512, height: 512 });
    const f = fitSize(4000, 3000, lim);
    expect(f.width * f.height).toBeLessThanOrEqual(lim.maxPixels);
    expect(Math.max(f.width, f.height)).toBeLessThanOrEqual(lim.maxSide);
  });
  it('downscale averages (a half black half white image becomes grey in the middle column)', () => {
    const p = new PNG({ width: 4, height: 1 });
    [0, 0, 255, 255].forEach((v, i) => { p.data.set([v, v, v, 255], i * 4); });
    const o = downscale(p, 2, 1);
    expect([o.data[0], o.data[4]]).toEqual([0, 255]);
    const o1 = downscale(p, 1, 1);
    expect(o1.data[0]).toBe(128);
  });
  it('filterVerdict is exported for both backends', () => {
    expect(filterVerdict({ readability: 9, value_colour: 9, timing_weight: 9, layering_richness: 9, style_fidelity: 9, technical: 9 }, base)).toBe('pass');
  });
});

describe('jev question sets (tuned default and the old rubric-v1)', () => {
  const tuned = questionSet(DEFAULT_QUESTION_SET);
  /** A Decisions answer for any set: every score at one level index, every noul at one value (or per id). */
  function setAnswer(set: QuestionSet, style: string, level: number, noul: number | Record<string, number>) {
    const answers: Record<string, unknown> = {};
    for (const q of set.scores(style)) answers[q.id] = { type: 'score', score: level, probabilities: { [String(level)]: 1 }, confidence: 1 };
    for (const [id, v] of Object.entries(buildSetQuestions(set, style))) if ((v as { type: string }).type === 'noul') answers[id] = { type: 'noul', noul: typeof noul === 'number' ? noul : noul[id] ?? 0.1 };
    return { answers, usage: { input_tokens: 1, output_tokens: 0, cost: 0.0001 } };
  }

  it('the config default is the tuned set, and rubric-v1 stays selectable', () => {
    expect(base.questionSet).toBe(DEFAULT_QUESTION_SET);
    expect(DEFAULT_QUESTION_SET).not.toBe('rubric-v1');
    expect(Object.keys(QUESTION_SETS)).toContain('rubric-v1');
    expect(() => questionSet('nope')).toThrow(/What to do/);
  });

  it('builds concrete five-level score questions without numbers, defect flags with true/false criteria, and the sharper light pair', () => {
    for (const style of ['toon', 'realistic', 'anime', 'sci_fi_holo']) {
      const q = buildSetQuestions(tuned, style) as Record<string, any>;
      const scores = Object.entries(q).filter(([, v]) => v.type === 'score');
      expect(scores.map(([k]) => k).sort()).toEqual(CRITERIA.map((c) => `score_${c}`).sort());
      for (const [, v] of scores) {
        expect(v.criteria).toHaveLength(5);
        expect(new Set(v.criteria).size).toBe(5);
        for (const t of v.criteria) expect(t, 'Jev never sees level numbers; counts are a known weak spot').not.toMatch(/\d/);
      }
      expect(q.defect_white_mass.criteria).toHaveProperty('true');
      expect(q.check_light_bg_ok.instructions).toMatch(/pale sky/);
      expect(q.defect_light_vanishes.criteria).toHaveProperty('false');
    }
    // soft blob is a toon/anime defect only
    expect(buildSetQuestions(tuned, 'toon')).toHaveProperty('defect_soft_blob');
    expect(buildSetQuestions(tuned, 'realistic')).not.toHaveProperty('defect_soft_blob');
    // rubric-v1 is unchanged: ten levels per criterion
    const v1 = buildSetQuestions(questionSet('rubric-v1'), 'toon') as Record<string, any>;
    expect(v1.score_readability.criteria).toHaveLength(10);
    expect(v1).not.toHaveProperty('defect_white_mass');
  });

  it('expected value uses the level values; argmax takes the most likely level (negative control: they differ on a split answer)', () => {
    const q = tuned.scores('toon')[0]!;
    const split = { score: 2.5, probabilities: { '2': 0.6, '3': 0.4 } };
    expect(levelValue(q, split, 'ev')).toBeCloseTo(0.6 * 6 + 0.4 * 7.5);
    expect(levelValue(q, split, 'argmax')).toBe(6);
  });

  it('defect penalties lower their criterion, and a gated defect makes the filter revise although the mean is high', () => {
    const vals = Object.fromEntries(tuned.scores('toon').map((q) => [q.id, 7.5]));
    const clean = combineScores(tuned, 'toon', vals, { defect_white_mass: 0, defect_soft_blob: 0 });
    const white = combineScores(tuned, 'toon', vals, { defect_white_mass: 1, defect_soft_blob: 0 });
    expect(clean.value_colour).toBe(7.5);
    expect(white.value_colour).toBeLessThan(clean.value_colour);
    expect(white.readability).toBe(clean.readability);
    const f = { rejectBelowMean: 5.7, rejectAtOrBelow: 3 };
    expect(jevFilterVerdict(clean, f, gateHits(tuned, 'toon', { defect_white_mass: 0.2 }))).toBe('pass');
    expect(jevFilterVerdict(clean, f, gateHits(tuned, 'toon', { defect_white_mass: 0.9 }))).toBe('revise');
  });

  it('sends the tuned request: style facts instead of the full guide, both sheets at most 1024 px; maps answers to six criteria', async () => {
    const f = fixture([2051, 1538]);
    const s = await serve(() => [200, setAnswer(tuned, 'toon', 3, 0.1)]);
    const r = await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, { ...base, endpoint: `${s.url}/api/alpha/decisions` }, { root: f.root, env: f.env });
    const body = s.seen[0]!.body;
    const state = JSON.stringify(body.state);
    expect(state).toContain('Style facts');
    expect(state).not.toContain('## Layer recipes'); // the full guide is not sent
    const images = body.state.filter((p: any) => p?.type === 'image_url');
    expect(images).toHaveLength(2);
    const png = PNG.sync.read(Buffer.from(images[0].image_url.url.split(',')[1], 'base64'));
    expect(Math.max(png.width, png.height)).toBeLessThanOrEqual(1024);
    // level index 3 = rubric 7.5 everywhere, defects at 0.1 -> small penalties; light ok at 0.1 -> not ok
    expect(r.result).toMatchObject({ verdict: 'pass', light_bg_ok: false });
    expect((r.result as any).scores.timing_weight).toBe(8);
    expect(r.detail?.noul?.defect_white_mass).toBe(0.1);
    // the old set is still selectable per call
    const s2 = await serve(() => [200, answer(GOOD_LV)]);
    const r2 = await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, { ...base, endpoint: `${s2.url}/api/alpha/decisions` }, { root: f.root, env: f.env, questionSet: 'rubric-v1' });
    expect(s2.seen[0]!.body.questions.score_readability.criteria).toHaveLength(10);
    expect(r2.result).toMatchObject({ verdict: 'pass', mean: 8 });
  });

  it('a dark-only set sends one image', async () => {
    const f = fixture();
    const set = questionSet('visual-facts-dark');
    const s = await serve(() => [200, setAnswer(set, 'toon', 3, 0.1)]);
    await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, { ...base, endpoint: `${s.url}/api/alpha/decisions` }, { root: f.root, env: f.env, questionSet: set.id });
    expect(s.seen[0]!.body.state.filter((p: any) => p?.type === 'image_url')).toHaveLength(1);
  });
});

describe('score vs position (value_colour 2 while the position was 4.4)', () => {
  const set = questionSet('visual-tuned');
  const resp = (whiteMass: number) => {
    const answers: Record<string, unknown> = {};
    for (const q of set.scores('toon')) {
      const want = q.id === 'score_value_colour' ? 4.4 : 7;
      const i = Math.max(0, q.levels.findIndex((l, k) => k === q.levels.length - 1 || q.levels[k + 1]!.value > want));
      const t = i === q.levels.length - 1 ? 0 : (want - q.levels[i]!.value) / (q.levels[i + 1]!.value - q.levels[i]!.value);
      const pos = i + t;
      const probabilities = t > 0 ? { [String(i)]: 1 - t, [String(i + 1)]: t } : { [String(i)]: 1 };
      answers[q.id] = { type: 'score', score: pos, probabilities };
    }
    for (const f of set.flags('toon')) answers[f.kind === 'defect' ? f.id : `check_${f.id}`] = { type: 'noul', noul: f.id === 'defect_white_mass' ? whiteMass : f.kind === 'defect' ? 0 : 0.95 };
    return { answers };
  };
  const run = (wm: number) => {
    const cfg = { ...base, questionSet: set.id };
    return mapAnswers({ key, round: 1, darkSheet: 'd', lightSheet: 'l' }, resp(wm) as never, cfg, { fxHash: 'h', at: 't', model: 'm' }, 1, set);
  };

  it('the record carries the position and the penalised value, and the score is the rounded penalised value', () => {
    const r = run(0.85); // white mass penalty 3 * 0.85 = 2.55: 4.4 -> 1.85 -> 2
    expect(r.detail?.scorePositions?.value_colour).toBeCloseTo(4.4);
    expect(r.detail?.scoreFinal?.value_colour).toBeCloseTo(1.85, 2);
    expect((r.result as { scores: Record<string, number> }).scores.value_colour).toBe(Math.round(r.detail!.scoreFinal!.value_colour!));
  });

  it('negative control: no defect, the final value equals the position', () => {
    const r = run(0);
    expect(r.detail?.scoreFinal?.value_colour).toBeCloseTo(r.detail!.scorePositions!.value_colour!, 3);
    expect((r.result as { scores: Record<string, number> }).scores.value_colour).toBe(4);
  });
});

describe('loop-aware rubric (ambient loops have no build-up, peak or fade)', () => {
  const tuned = questionSet(DEFAULT_QUESTION_SET);
  const q = (set: QuestionSet, style = 'realistic') => buildSetQuestions(set, style) as Record<string, any>;

  it('a loop gets its own timing and value questions; one-shot, compound and unknown keep the old set (negative control)', () => {
    const loop = q(forLifecycle(tuned, 'loop'));
    const shot = q(tuned);
    expect(loop.score_timing_weight).not.toEqual(shot.score_timing_weight);
    expect(loop.score_value_colour).not.toEqual(shot.score_value_colour);
    const timing = JSON.stringify(loop.score_timing_weight);
    expect(timing).toMatch(/loop/i);
    expect(timing).toMatch(/rhythm|variation/i);
    expect(timing).not.toMatch(/anticipation|impact|build-up|peak|fade-out/i);
    expect(JSON.stringify(loop.score_value_colour)).not.toMatch(/bcoreb/i);
    for (const v of [loop.score_timing_weight, loop.score_value_colour]) {
      expect(v.criteria).toHaveLength(5);
      for (const t of v.criteria) expect(t).not.toMatch(/\d/);
    }
    // the other questions are the same
    for (const id of ['score_readability', 'score_layering_richness', 'score_style_fidelity', 'score_technical']) expect(loop[id]).toEqual(shot[id]);
    for (const lc of ['one_shot', 'compound', undefined]) expect(q(forLifecycle(tuned, lc))).toEqual(shot);
    expect(forLifecycle(tuned, 'loop').id).toBe(tuned.id); // the filter thresholds of the set still apply
  });

  it('white fog or snow is no defect in a loop: the white-mass flag is asked but neither penalises nor gates (negative control: one-shot still gates)', () => {
    const loop = forLifecycle(tuned, 'loop');
    const vals = Object.fromEntries(loop.scores('realistic').map((s) => [s.id, 7.5]));
    const white = combineScores(loop, 'realistic', vals, { defect_white_mass: 1 });
    expect(white.value_colour).toBe(7.5);
    expect(q(loop)).toHaveProperty('defect_white_mass');
    expect(gateHits(loop, 'realistic', { defect_white_mass: 0.95 })).toEqual([]);
    expect(gateHits(tuned, 'realistic', { defect_white_mass: 0.95 })).toEqual(['defect_white_mass']);
    expect(combineScores(tuned, 'realistic', vals, { defect_white_mass: 1 }).value_colour).toBeLessThan(7.5);
  });

  it('jevCritique reads the lifecycle from the .fx.json: a loop gets the loop questions and a loop note in state', async () => {
    const send = async (lifecycle: string) => {
      const f = fixture();
      writeFileSync(join(f.root, `effects/${key.id}/${key.style}.fx.json`), JSON.stringify({ taxonomy: { lifecycle } }));
      const set = forLifecycle(tuned, lifecycle);
      const answers: Record<string, unknown> = {};
      for (const s of set.scores('toon')) answers[s.id] = { type: 'score', score: 3, probabilities: { '3': 1 } };
      for (const [id, v] of Object.entries(buildSetQuestions(set, 'toon'))) if ((v as { type: string }).type === 'noul') answers[id] = { type: 'noul', noul: 0.1 };
      const s = await serve(() => [200, { answers }]);
      const r = await jevCritique({ key, round: 1, darkSheet: f.darkSheet, lightSheet: f.lightSheet }, { ...base, endpoint: `${s.url}/api/alpha/decisions` }, { root: f.root, env: f.env });
      return { body: s.seen[0]!.body, r };
    };
    const loop = await send('loop');
    const shot = await send('one_shot');
    expect(loop.body.questions.score_timing_weight).toEqual(q(forLifecycle(tuned, 'loop'), 'toon').score_timing_weight);
    expect(shot.body.questions.score_timing_weight).toEqual(q(tuned, 'toon').score_timing_weight);
    expect(JSON.stringify(loop.body.state)).toMatch(/seamless loop/);
    expect(JSON.stringify(shot.body.state)).not.toMatch(/seamless loop/);
    expect(loop.r.result).toMatchObject({ verdict: 'pass' });
  });
});
