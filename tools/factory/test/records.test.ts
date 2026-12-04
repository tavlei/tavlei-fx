import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  BatchManifest, CheckReport, CriticResult, ParityRecord, PickFile, Review, TextureOrder,
  criticPasses, readRecord, writeRecord,
} from '../src/records';
import rules from '../rules.json' with { type: 'json' };

const dir = mkdtempSync(join(tmpdir(), 'factory-records-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const key = { id: 'beam/charge', style: 'toon' };
const mk = (s: number[], over: Record<string, unknown> = {}) => {
  const [a, b, c, d, e, f] = s as [number, number, number, number, number, number];
  const mean = Math.round(((a + b + c + d + e + f) / 6) * 10) / 10;
  return {
    effect_id: 'beam/charge', style: 'toon', round: 1,
    scores: { readability: a, value_colour: b, timing_weight: c, layering_richness: d, style_fidelity: e, technical: f },
    mean, style_checks: [{ check: '<=4 bands', ok: true }], light_bg_ok: true, verdict: 'pass',
    fixes: [], notes: 'Frame 3 is clear.', ...over,
  };
};
const result = (s: number[]) => CriticResult.parse(mk(s));

describe('CriticResult', () => {
  it('rejects a score of 11 and a mean that is not the average to one decimal', () => {
    expect(CriticResult.safeParse(mk([7, 7, 7, 7, 7, 7])).success).toBe(true);
    expect(CriticResult.safeParse(mk([11, 7, 7, 7, 7, 7], { mean: 7.7 })).success).toBe(false);
    expect(CriticResult.safeParse(mk([7, 7, 7, 7, 7, 7], { mean: 7.5 })).success).toBe(false);
    expect(CriticResult.safeParse(mk([7, 8, 7, 7, 7, 7])).success).toBe(true); // 7.2 (7.17 rounded)
  });
});

describe('criticPasses', () => {
  it('readability 6 fails, all 7 passes, one criterion 5 fails', () => {
    expect(criticPasses(result([7, 7, 7, 7, 7, 7]), rules)).toBe(true);
    expect(criticPasses(result([6, 8, 8, 8, 8, 8]), rules)).toBe(false); // readability < 7, mean fine
    expect(criticPasses(result([8, 8, 8, 8, 8, 6]), rules)).toBe(false); // technical < 7
    expect(criticPasses(result([9, 9, 9, 9, 9, 5]), rules)).toBe(false); // one criterion 5
    expect(criticPasses(result([9, 9, 9, 9, 5, 9]), rules)).toBe(false);
  });
  it('mean below 7.0 fails even when each criterion is at its floor', () => {
    expect(criticPasses(result([7, 6, 6, 6, 6, 7]), rules)).toBe(false);
  });
});

describe('records round-trip', () => {
  const cases: [string, string, unknown, { parse: (x: unknown) => unknown }][] = [
    ['review', 'r.json', { v: 1, key, fxHash: 'ab12', round: 2, critic: 'opus', model: 'm', at: '2026-12-05T10:00:00Z', result: mk([8, 8, 8, 8, 8, 8]) }, Review],
    ['review error', 're.json', { v: 1, key, fxHash: 'ab12', round: 1, critic: 'local', model: 'm', at: 't', result: { error: 'server down' } }, Review],
    ['checks', 'c.json', { v: 1, key, fxHash: 'ab12', element: 'fire', results: [{ name: 'seam', status: 'n/a', detail: 'one-shot' }] }, CheckReport],
    ['manifest', 'm.yaml', { v: 1, batch: 'b1', style: 'toon', created: '2026-12-05', branch: 'factory-b1', localFilter: 'off', jobs: [{ key, cells: ['a', 'b'], state: 'briefed', rounds: 0 }] }, BatchManifest],
    ['parity', 'p.json', { v: 1, key, fxHash: 'ab12', at: 't', thresholds: 'tools/parity/thresholds.json', engines: { web: 'pass', unity: 'fail' }, failures: ['frame 4'] }, ParityRecord],
    ['picks', 'k.yaml', { v: 1, batch: 'b1', picker: 'danila', picks: [{ effect: 'beam/charge', style: 'toon', fxHash: 'ab12', verdict: 'rework', note: 'dull', at: 't' }] }, PickFile],
    ['texture order', 't.yaml', { v: 1, name: 'smoke', kind: 'flipbook', for: [key], prompt: 'smoke', size: [512, 512], grid: [4, 3], loop: false, generator: null, state: 'open' }, TextureOrder],
  ];
  for (const [name, file, value, schema] of cases) {
    it(`writeRecord then readRecord round-trips ${name}`, () => {
      const p = join(dir, file);
      writeRecord(p, value);
      expect(readRecord(p, schema as never)).toEqual(value);
      expect(readFileSync(p, 'utf8').endsWith('\n')).toBe(true);
    });
  }
  it('writes a stable key order, v first, whatever the input order', () => {
    const p = join(dir, 'order.json');
    writeRecord(p, { z: 1, v: 1, a: { y: 1, b: 2 } });
    expect(readFileSync(p, 'utf8')).toBe('{\n  "v": 1,\n  "a": {\n    "b": 2,\n    "y": 1\n  },\n  "z": 1\n}\n');
  });
  it('readRecord error names the file, the issue and what to do', () => {
    const p = join(dir, 'bad.json');
    writeRecord(p, { v: 2 });
    expect(() => readRecord(p, PickFile)).toThrow(/bad\.json: .*What to do/);
  });
});

describe('records contain no absolute paths', () => {
  const base = { v: 1, key, fxHash: 'ab12', element: 'fire', results: [] };
  it('accepts a repo-relative path', () => {
    expect(CheckReport.safeParse({ ...base, element: 'effects/beam/charge/toon.fx.json' }).success).toBe(true);
  });
  for (const bad of ['C:/Users/x/effects', 'D:\\a', '/home/u/effects', '/effects']) {
    it(`rejects ${bad}`, () => {
      expect(CheckReport.safeParse({ ...base, element: bad }).success).toBe(false);
      expect(CheckReport.safeParse({ ...base, key: { id: bad, style: 'toon' } }).success).toBe(false);
    });
  }
});
