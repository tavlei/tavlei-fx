import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pendingParity, thresholdsVersion, writeParityRecords, type RowLike } from '../src/parity-lane';
import { fxHash, parityPath, reviewPath, variantPath } from '../src/repo';
import { ParityRecord, readRecord, writeRecord } from '../src/records';

let repo: string;
beforeEach(() => { repo = mkdtempSync(join(tmpdir(), 'factory-parity-')); });
afterEach(() => rmSync(repo, { recursive: true, force: true }));

const put = (rel: string, text: string) => { mkdirSync(dirname(join(repo, rel)), { recursive: true }); writeFileSync(join(repo, rel), text); };
const scores = { readability: 8, value_colour: 8, timing_weight: 8, layering_richness: 8, style_fidelity: 8, technical: 8 };
function review(key: { id: string; style: string }, verdict: 'pass' | 'revise', hash: string, round: 1 | 2 | 3 = 1, critic: 'opus' | 'local' = 'opus') {
  const rel = critic === 'opus' ? reviewPath(key, round).replace('.json', '-opus.json') : reviewPath(key, round);
  writeRecord(join(repo, rel), {
    v: 1, key, fxHash: hash, round, critic, model: 'm', at: '2026-12-05T00:00:00Z',
    result: { effect_id: key.id, style: key.style, round, scores, mean: 8, style_checks: [], light_bg_ok: true, verdict, fixes: [], notes: '' },
  });
}
function variant(key: { id: string; style: string }, body: string): string {
  put(variantPath(key), body);
  return fxHash(join(repo, variantPath(key)));
}
const parity = (key: { id: string; style: string }, hash: string) =>
  writeRecord(join(repo, parityPath(key)), { v: 1, key, fxHash: hash, at: 'x', thresholds: 't', engines: { web: 'pass', unity: 'pass' }, failures: [] });

describe('pendingParity', () => {
  it('local or jev pass only -> not pending', () => {
    const a = { id: 'beam/a', style: 'toon' };
    const ha = variant(a, '{"a":1}');
    review(a, 'pass', ha, 1, 'local');
    expect(pendingParity(repo)).toEqual([]);
    review(a, 'pass', ha, 2, 'opus');
    expect(pendingParity(repo)).toEqual([a]);
  });
  it('excludes variants with a current parity record and includes stale ones', () => {
    const a = { id: 'beam/a', style: 'toon' }, b = { id: 'beam/b', style: 'toon' }, c = { id: 'beam/c', style: 'toon' };
    const ha = variant(a, '{"a":1}'); const hb = variant(b, '{"b":1}'); const hc = variant(c, '{"c":1}');
    review(a, 'pass', ha); review(b, 'pass', hb); review(c, 'pass', hc);
    parity(a, ha); // current -> excluded
    parity(b, 'stale-hash'); // stale -> pending
    expect(pendingParity(repo)).toEqual([b, c]);
  });
  it('needs a passing review of the current hash', () => {
    const a = { id: 'beam/a', style: 'toon' }, b = { id: 'beam/b', style: 'toon' };
    const ha = variant(a, '{"a":1}'); variant(b, '{"b":1}');
    review(a, 'revise', ha); // not a pass
    review(b, 'pass', 'old-hash'); // effect changed after the pass
    expect(pendingParity(repo)).toEqual([]);
  });
});

const row = (rel: string, pass: boolean, failures: string[] = []): RowLike => ({ rel, pass, failures });

describe('writeParityRecords', () => {
  it('one failing element dir -> variant unity fail with the failure named', () => {
    const k = { id: 'beam/a', style: 'toon' };
    const h = variant(k, '{"a":1}');
    const recs = writeParityRecords(
      [row('beam/a/toon/neutral', true), row('beam/a/toon/fire', false, ['frame 3: iou 0.2 < 0.5'])],
      [k], 'abc123', repo, '2026-12-05T10:00:00Z',
    );
    expect(recs).toHaveLength(1);
    expect(recs[0]!.engines.unity).toBe('fail');
    expect(recs[0]!.failures).toEqual(['fire: frame 3: iou 0.2 < 0.5']);
    const onDisk = readRecord(join(repo, parityPath(k)), ParityRecord);
    expect(onDisk.fxHash).toBe(h);
  });
  it('passes only if all element dirs pass; a variant with no rows fails', () => {
    const a = { id: 'beam/a', style: 'toon' }, z = { id: 'beam/z', style: 'toon' };
    variant(a, '{"a":1}'); variant(z, '{"z":1}');
    const recs = writeParityRecords([row('beam/a/toon/neutral', true), row('beam/a/toon/fire', true)], [a, z], 'v', repo);
    expect(recs.map((r) => r.engines.unity)).toEqual(['pass', 'fail']);
    expect(recs[1]!.failures[0]).toContain('no parity rows');
  });
  it('stores the thresholds version', () => {
    const k = { id: 'beam/a', style: 'toon' };
    variant(k, '{}');
    const recs = writeParityRecords([row('beam/a/toon/neutral', true)], [k], 'deadbeef', repo);
    expect(recs[0]!.thresholds).toBe('deadbeef');
  });
});

describe('thresholdsVersion', () => {
  it('is the git hash of thresholds.json and changes with its content', () => {
    put('tools/parity/thresholds.json', '{"iouMin":0.5}');
    const v1 = thresholdsVersion(repo);
    expect(v1).toMatch(/^[0-9a-f]{40}$/);
    put('tools/parity/thresholds.json', '{"iouMin":0.6}');
    expect(thresholdsVersion(repo)).not.toBe(v1);
  });
});
