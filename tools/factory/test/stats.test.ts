import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeRecord } from '../src/records';
import type { Review, VariantKey } from '../src/records';
import { fxHash, variantPath } from '../src/repo';
import { factoryStats, percentile, statsMarkdown } from '../src/stats';
import { BAD, GOOD, result } from './helpers';
import rules from '../rules.json';

const R = rules as never;
type Kind = 'local' | 'opus' | 'jev';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'factory-stats-'));
  const effect = (k: VariantKey, body = '{}') => {
    const p = join(root, variantPath(k));
    mkdirSync(join(p, '..'), { recursive: true });
    writeFileSync(p, body);
    return fxHash(p);
  };
  const k = (n: string, style = 'toon'): VariantKey => ({ id: `projectile/${n}`, style });
  const batch = (name: string, created: string, keys: VariantKey[], jobOver: Record<string, unknown> = {}) =>
    writeRecord(join(root, `factory/batches/${name}.yaml`), {
      v: 1, batch: name, style: 'toon', created, branch: name, localFilter: 'on',
      jobs: keys.map((key) => ({ key, cells: [], state: 'passed', rounds: 1, ...jobOver })),
    });
  const rev = (key: VariantKey, fxH: string, round: 1 | 2 | 3, kind: Kind, scores: number[]) => {
    const res = result(round, scores, { effect_id: key.id, style: key.style });
    const r: Review = { v: 1, key, fxHash: fxH, round, critic: kind === 'opus' ? 'opus' : 'local', model: 'm', at: '2026-12-05T00:00:00Z', result: res };
    writeRecord(join(root, `factory/reviews/${key.id}/${key.style}/round-${round}-${kind}.json`), r);
  };
  const pick = (name: string, picks: { key: VariantKey; fxHash: string; verdict: 'yes' | 'no' | 'rework'; at: string }[]) =>
    writeRecord(join(root, `picks/${name}.yaml`), {
      v: 1, batch: name, picker: 'p',
      picks: picks.map((p) => ({ effect: p.key.id, style: p.key.style, fxHash: p.fxHash, verdict: p.verdict, at: p.at })),
    });
  return { root, effect, k, batch, rev, pick };
}

describe('factoryStats', () => {
  it('perDay = picked / calendar days spanned', () => {
    const f = fixture();
    const [a, b, c] = [f.k('a'), f.k('b'), f.k('c')];
    const ha = f.effect(a), hb = f.effect(b), hc = f.effect(c);
    f.batch('b1', '2026-12-05T22:00:00Z', [a, b, c]);
    f.pick('b1', [
      { key: a, fxHash: ha, verdict: 'yes', at: '2026-12-06T01:00:00Z' },
      { key: b, fxHash: hb, verdict: 'yes', at: '2026-12-07T10:00:00Z' },
      { key: c, fxHash: hc, verdict: 'no', at: '2026-12-07T11:00:00Z' },
    ]);
    const s = factoryStats(f.root, R);
    expect(s.picked).toBe(2);
    expect(s.window.days).toBe(3); // 5th..7th
    expect(s.perDay).toBeCloseTo(2 / 3);
    expect(s.pickYesRate).toBeCloseTo(2 / 3);
    expect(s.byStyle.toon).toEqual({ authored: 3, passed: 0, picked: 2 });
  });

  it('round pass rates sum over finished jobs (opus passes only; escalated are finished but not passed)', () => {
    const f = fixture();
    const [a, b, c, d] = [f.k('a'), f.k('b'), f.k('c'), f.k('d')];
    const h = [a, b, c, d].map((x) => f.effect(x));
    f.batch('b1', '2026-12-05T00:00:00Z', [a, b, c, d]);
    f.rev(a, h[0]!, 1, 'opus', GOOD); // passes at round 1
    f.rev(b, h[1]!, 1, 'opus', BAD); f.rev(b, h[1]!, 2, 'opus', GOOD); // round 2
    for (const r of [1, 2, 3] as const) f.rev(c, h[2]!, r, 'opus', BAD); // escalated
    f.rev(d, h[3]!, 1, 'opus', BAD); // unfinished
    const s = factoryStats(f.root, R);
    expect(s.escalated).toBe(1);
    expect(s.criticPassByRound[0]).toBeCloseTo(1 / 3);
    expect(s.criticPassByRound[1]).toBeCloseTo(1 / 3);
    expect(s.criticPassByRound[2]).toBe(0);
    expect(s.criticPassByRound.reduce((x, y) => x + y, 0)).toBeCloseTo(s.byStyle.toon!.passed / 3);
    expect(s.byStyle.toon!.passed).toBe(2);
  });

  it('local and jev passes are a filter, not a pass; only a current-hash Opus pass counts', () => {
    const f = fixture();
    const [a, b, c] = [f.k('a'), f.k('b'), f.k('c')];
    const h = [a, b, c].map((x) => f.effect(x));
    f.batch('b1', '2026-12-05T00:00:00Z', [a, b, c]);
    f.rev(a, h[0]!, 1, 'local', GOOD);
    f.rev(b, h[1]!, 1, 'jev', GOOD);
    f.rev(c, h[2]!, 1, 'opus', GOOD);
    const s = factoryStats(f.root, R);
    expect(s.byStyle.toon!.passed).toBe(1);
  });

  it('stale records are not counted', () => {
    const f = fixture();
    const a = f.k('a');
    const old = f.effect(a, '{"v":1}');
    f.batch('b1', '2026-12-05T00:00:00Z', [a]);
    f.rev(a, old, 1, 'opus', GOOD);
    f.pick('b1', [{ key: a, fxHash: old, verdict: 'yes', at: '2026-12-06T00:00:00Z' }]);
    writeRecord(join(f.root, 'factory/parity/projectile/a/toon.json'), {
      v: 1, key: a, fxHash: old, at: '2026-12-06T00:00:00Z', thresholds: 't', engines: { web: 'pass', unity: 'pass' }, failures: [],
    });
    expect(factoryStats(f.root, R)).toMatchObject({ picked: 1, unityParityPass: 1 });
    f.effect(a, '{"v":2}'); // the effect changes: every record above is stale
    const s = factoryStats(f.root, R);
    expect(s.picked).toBe(0);
    expect(s.unityParityPass).toBe(0);
    expect(s.byStyle.toon).toEqual({ authored: 1, passed: 0, picked: 0 });
    expect(s.criticPassByRound).toEqual([0, 0, 0]);
  });

  it('counts failing checks from manifests and hours from batch creation to pick', () => {
    const f = fixture();
    const [a, b] = [f.k('a'), f.k('b')];
    const ha = f.effect(a), hb = f.effect(b);
    f.batch('b1', '2026-12-05T00:00:00Z', [a, b], { checks: [{ name: 'seam', status: 'fail', detail: 'x' }, { name: 'bounds', status: 'pass', detail: 'x' }] });
    f.pick('b1', [
      { key: a, fxHash: ha, verdict: 'yes', at: '2026-12-05T02:00:00Z' },
      { key: b, fxHash: hb, verdict: 'yes', at: '2026-12-05T10:00:00Z' },
    ]);
    const s = factoryStats(f.root, R);
    expect(s.checkFails.seam).toBe(2);
    expect(s.checkFails.bounds).toBe(0);
    expect(s.hoursPerVariant).toEqual({ p50: 2, p90: 10 });
    expect(statsMarkdown(s, '2026-12-06')).toMatch(/No number in this report is a target/);
  });

  it('empty repo gives zeros, not NaN', () => {
    const s = factoryStats(fixture().root, R);
    expect(s).toMatchObject({ picked: 0, perDay: 0, pickYesRate: 0, escalated: 0 });
  });

  it('percentile is nearest-rank', () => {
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 90)).toBe(9);
    expect(percentile([], 50)).toBe(0);
  });
});
