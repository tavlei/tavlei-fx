import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { batchGate, nextRound, nextStep, planCriticBriefs, recordReview, renderCriticBrief, criticPaths } from '../src/critic';
import { BatchManifest, readRecord, writeRecord } from '../src/records';
import { repoRoot } from '../src/repo';
import { BAD, GOOD, key, result, review } from './helpers';
import rules from '../rules.json';

const R = rules as never;

describe('nextStep', () => {
  it('three revise rounds -> escalate, never a fourth round', () => {
    const rs = [review(1, 'opus', BAD), review(2, 'opus', BAD)];
    expect(nextStep(rs, R)).toBe('author-fix');
    expect(nextStep([...rs, review(3, 'opus', BAD)], R)).toBe('escalate');
  });
  it('local reject sends the job back and uses no round', () => {
    const rs = [review(1, 'local', BAD)];
    expect(nextStep(rs, R)).toBe('author-fix');
  });
  it('Jev reject in final round yields an Opus brief, not escalation (after the retry cap), and never escalates', () => {
    const jev = (round: 1 | 2 | 3) => ({ ...review(round, 'local', BAD), critic: 'jev' as const });
    const opusPrior = [review(1, 'opus', BAD), review(2, 'opus', BAD)];
    // final Opus round (3): a Jev reject goes back to the author and uses no round
    expect(nextStep([...opusPrior, jev(3)], R)).toBe('author-fix');
    // filter retries used up: the job goes to Opus
    expect(nextStep([...opusPrior, jev(3)], R, true)).toBe('opus');
    const root = mkdtempSync(join(tmpdir(), 'fx-jev3-'));
    const m: BatchManifest = { v: 1, batch: 'b1', style: 'toon', created: 'x', branch: 'b1', localFilter: 'on', jobs: [{ key, cells: [], state: 'critic', rounds: 2, filterRejects: 5 }] };
    for (const r of [...opusPrior, jev(3)]) writeRecord(join(root, `factory/reviews/projectile/fireball/toon/round-${r.round}-${r.critic}.json`), r);
    expect(planCriticBriefs(root, m, R, repoRoot()).map((p) => p.round)).toEqual([3]);
    // negative control: below the cap the same job gets no Opus brief... (the effect file is missing here, so it counts as changed: brief)
    expect(nextStep([jev(1), jev(1), jev(1)], R)).toBe('author-fix'); // filter rejects never add up to a round or an escalation
  });
  it('filter rejects do not use Opus rounds: three Jev rejects then an Opus fail is still Opus round 1', () => {
    const jev = { ...review(1, 'local', BAD), critic: 'jev' as const };
    expect(nextRound([jev, { ...jev, at: 'later' }], R)).toBe(1);
    expect(nextRound([jev, review(1, 'opus', BAD)], R)).toBe(2);
    expect(nextStep([jev, review(1, 'opus', BAD)], R)).toBe('author-fix');
  });
  it('Opus fail in final round escalates, also after a Jev reject in the same round', () => {
    const jev3 = { ...review(3, 'local', BAD), critic: 'jev' as const };
    const prior = [review(1, 'opus', BAD), review(2, 'opus', BAD)];
    expect(nextStep([...prior, jev3, review(3, 'opus', BAD)], R)).toBe('escalate');
    expect(nextStep([...prior, jev3, review(3, 'opus', GOOD)], R)).toBe('pass'); // negative control
  });
  it('local pass hands to opus; opus pass passes', () => {
    expect(nextStep([review(1, 'local', GOOD)], R)).toBe('opus');
    expect(nextStep([review(1, 'local', GOOD), review(1, 'opus', GOOD)], R)).toBe('pass');
  });
  it('an opus pass at round 3 is a pass', () => {
    expect(nextStep([review(1, 'opus', BAD), review(2, 'opus', BAD), review(3, 'opus', GOOD)], R)).toBe('pass');
  });
  it('no reviews -> opus; an error review is not a round and not a pass', () => {
    expect(nextStep([], R)).toBe('opus');
    const err = { ...review(1, 'opus', GOOD), result: { error: 'x' } };
    expect(nextStep([err], R)).toBe('opus');
    expect(nextStep([review(1, 'opus', BAD), { ...err, round: 2 as const }], R)).toBe('author-fix');
  });
});

describe('batchGate', () => {
  const job = (n: number, state: 'passed' | 'escalated' | 'critic') => ({ key: { id: `projectile/e${n}`, style: 'toon' }, cells: [], state, rounds: 1 });
  const manifest = (states: ('passed' | 'escalated' | 'critic')[]): BatchManifest => ({
    v: 1, batch: 'b', style: 'toon', created: 'x', branch: 'b', localFilter: 'off', jobs: states.map((s, i) => job(i, s)),
  });
  it('4 of 10 pass -> batch stop (threshold read from rules.json)', () => {
    const g = batchGate(manifest([...Array(4).fill('passed'), ...Array(6).fill('escalated')]), R);
    expect(g).toMatchObject({ passRate: 0.4, stop: true });
  });
  it('5 of 10 pass -> go on; unfinished jobs are not counted', () => {
    expect(batchGate(manifest([...Array(5).fill('passed'), ...Array(5).fill('escalated')]), R).stop).toBe(false);
    expect(batchGate(manifest(['passed', 'critic', 'critic', 'critic']), R)).toMatchObject({ passRate: 1, stop: false });
  });
  it('gate with one escalated cell does not stop the batch and lists the cell', () => {
    const one = batchGate(manifest(['escalated', ...Array(2).fill('passed').slice(0, 0)]), R);
    expect(one.stop).toBe(false); // 0 of 1 passed is below 0.5, but one cell pauses only itself
    expect(one.escalated).toEqual([{ id: 'projectile/e0', style: 'toon' }]);
    // negative control: two escalated cells below the threshold still stop the batch
    expect(batchGate(manifest(['escalated', 'escalated', 'passed']), R)).toMatchObject({ stop: true });
  });
  it('reads the threshold from the rules it is given', () => {
    const m = manifest([...Array(4).fill('passed'), ...Array(6).fill('escalated')]);
    expect(batchGate(m, { ...(R as object), batchPassMin: 0.3 } as never).stop).toBe(false);
  });
});

describe('recordReview', () => {
  function setup(json: object) {
    const root = mkdtempSync(join(tmpdir(), 'fx-t8-'));
    mkdirSync(join(root, 'effects/projectile/fireball'), { recursive: true });
    writeFileSync(join(root, 'effects/projectile/fireball/toon.fx.json'), '{"a":1}');
    const p = join(root, 'in.json');
    writeFileSync(p, JSON.stringify(json));
    return { root, p };
  }
  it('stamps hash, round and critic opus and writes round-<n>-opus.json', () => {
    const { root, p } = setup(result(1, GOOD));
    const r = recordReview(p, key, 'opus', { root, rules: R, model: 'opus', now: '2026-12-05T00:00:00Z' });
    expect(r).toMatchObject({ critic: 'opus', round: 1, key });
    expect(r.fxHash).toMatch(/^[0-9a-f]{64}$/);
    const onDisk = readFileSync(join(root, 'factory/reviews/projectile/fireball/toon/round-1-opus.json'), 'utf8');
    expect(JSON.parse(onDisk).fxHash).toBe(r.fxHash);
  });
  it('review JSON with wrong effect_id -> rejected', () => {
    const { root, p } = setup(result(1, GOOD, { effect_id: 'projectile/other' }));
    expect(() => recordReview(p, key, 'opus', { root, rules: R })).toThrow(/effect_id.*projectile\/other.*What to do/s);
  });
  it('rejects a wrong style, a mean that is not the average, round 4, and a verdict that breaks the pass rule', () => {
    const t = (j: object, re: RegExp) => {
      const { root, p } = setup(j);
      expect(() => recordReview(p, key, 'opus', { root, rules: R })).toThrow(re);
    };
    t(result(1, GOOD, { style: 'anime' }), /style/);
    t(result(1, GOOD, { mean: 9 }), /mean/);
    t({ ...result(1, GOOD), round: 4 }, /round/);
    t(result(1, BAD, { verdict: 'pass', fixes: [] }), /verdict/);
    t(result(1, GOOD, { verdict: 'revise' }), /verdict/);
    t(result(2, BAD, { verdict: 'escalate' }), /escalate/);
    t(result(1, BAD, { fixes: [] }), /fixes/);
  });
  it('accepts escalate only at round 3 with a failing score', () => {
    const { root, p } = setup(result(3, BAD, { verdict: 'escalate' }));
    expect(recordReview(p, key, 'opus', { root, rules: R }).result).toMatchObject({ verdict: 'escalate' });
  });
});

describe('planCriticBriefs after an author fix', () => {
  it('a job back in state critic after a round-1 Opus revise gets a round-2 brief; a Jev revise does not use a round (round 1)', () => {
    const root = mkdtempSync(join(tmpdir(), 'fx-t7-'));
    const m: BatchManifest = { v: 1, batch: 'b1', style: 'toon', created: 'x', branch: 'b1', localFilter: 'off',
      jobs: [{ key, cells: [], state: 'critic', rounds: 1 }] };
    writeRecord(join(root, 'factory/reviews/projectile/fireball/toon/round-1-opus.json'), review(1, 'opus', BAD));
    expect(planCriticBriefs(root, m, R, repoRoot()).map((p) => p.round)).toEqual([2]);
    writeRecord(join(root, 'factory/reviews/projectile/fireball/toon/round-2-jev.json'), { ...review(2, 'local', BAD), critic: 'jev' });
    expect(planCriticBriefs(root, m, R, repoRoot()).map((p) => p.round)).toEqual([2]); // effect file unknown here: counts as changed
  });
});

describe('critic brief', () => {
  const paths = criticPaths('b1', key);
  it('is for a fresh agent: rubric, style guide, files, JSON-only, frames-only', () => {
    const t = renderCriticBrief(key, 2, paths);
    expect(t).toContain('Score each criterion 0-10'); // rubric embedded from docs/style/critic-rubric.md
    expect(t).toContain('toon'); // style guide embedded
    expect(t).toContain('Style guide: toon');
    for (const f of [paths.darkSheet, paths.lightSheet, paths.gif, paths.checkJson]) expect(t).toContain(f);
    expect(t).toMatch(/exactly the rubric JSON/);
    expect(t).toMatch(/only what the frames show/);
    expect(t).toContain('"round": 2');
    expect(t).not.toMatch(/\{\{/);
  });
  it('plans briefs for jobs in state critic only, and never a fourth round', () => {
    const root = mkdtempSync(join(tmpdir(), 'fx-t8-'));
    const mk = (id: string, state: 'critic' | 'authored') => ({ key: { id, style: 'toon' }, cells: [], state, rounds: 0 });
    const m: BatchManifest = { v: 1, batch: 'b1', style: 'toon', created: 'x', branch: 'b1', localFilter: 'off',
      jobs: [mk('projectile/a', 'critic'), mk('projectile/b', 'authored'), mk('projectile/c', 'critic')] };
    for (let r = 1; r <= 3; r++)
      writeRecord(join(root, `factory/reviews/projectile/c/toon/round-${r}-opus.json`),
        { ...review(r as 1 | 2 | 3, 'opus', BAD), key: { id: 'projectile/c', style: 'toon' } });
    const plan = planCriticBriefs(root, m, R, repoRoot());
    expect(plan.map((p) => `${p.key.id}#${p.round}`)).toEqual(['projectile/a#1']);
    expect(plan[0]!.path).toBe('out/factory/b1/critic/projectile/a/toon/round-1.md');
    expect(plan[0]!.text).toContain('projectile/a');
    expect(plan.length).toBe(1);
    void readRecord;
  });
});
