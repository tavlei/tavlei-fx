import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { afterEach, describe, expect, it } from 'vitest';
import { filterVerdict } from '../src/critic-common';
import { DEFAULT_KEY_FILE, jevCritique, loadJevCfg, readJevKey, type JevCfg } from '../src/critic-jev';
import { downscale, fitSize } from '../src/image';
import { ANCHORS, buildQuestions, levels, styleChecks } from '../src/jev-questions';
import { nextStep } from '../src/critic';
import { filterReviewPath, repoRoot } from '../src/repo';
import { CANARY, fakeServer, fixture } from './critic-backends-helpers';
import { key, review, GOOD } from './helpers';
import rules from '../rules.json';

const R = rules as never;
const base = loadJevCfg(repoRoot());
const cfgFor = (url: string): JevCfg => ({ ...base, endpoint: `${url}/api/alpha/decisions` });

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
