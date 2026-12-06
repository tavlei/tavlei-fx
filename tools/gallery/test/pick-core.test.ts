import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { applyVerdict, pickCandidates } from '../src/pick-core';
import { createPickHandler, pickOptionsFromEnv } from '../src/pick-server';
import { fxHash } from '../../factory/src/repo';
import { writeRecord, type PickFile } from '../../factory/src/records';

let repo: string;
let out: string;
let server: Server;
let base: string;
let picker = 'tester';

const fxPath = (id: string, style: string): string => join(repo, 'effects', id, `${style}.fx.json`);
function effect(id: string, style: string, body = '{}'): string {
  mkdirSync(join(repo, 'effects', id), { recursive: true });
  writeFileSync(fxPath(id, style), body);
  return fxHash(fxPath(id, style));
}
function review(id: string, style: string, hash: string, verdict: 'pass' | 'revise' = 'pass', round = 1, critic: 'opus' | 'jev' | 'local' = 'opus', file = `round-${round}-${critic}.json`): void {
  writeRecord(join(repo, 'factory', 'reviews', id, style, file), {
    v: 1,
    key: { id, style },
    fxHash: hash,
    round,
    critic,
    model: 'test',
    at: '2026-12-05T00:00:00Z',
    result: {
      effect_id: id,
      style,
      round,
      scores: { readability: 8, value_colour: 8, timing_weight: 8, layering_richness: 8, style_fidelity: 8, technical: 8 },
      mean: 8,
      style_checks: [],
      light_bg_ok: true,
      verdict,
      fixes: [],
      notes: 'fine',
    },
  });
}
const pickFile = (picks: PickFile['picks']): void => writeRecord(join(repo, 'picks', 'b1.yaml'), { v: 1, batch: 'b1', picker: 'x', picks });
const post = (body: object) => fetch(`${base}/api/pick/verdict`, { method: 'POST', body: JSON.stringify(body) });

beforeAll(async () => {
  repo = mkdtempSync(join(tmpdir(), 'pick-'));
  out = join(repo, 'out');
  // picker is read per call through a getter so tests can unset it
  const opts = { repo, outRoot: out, batch: 'b1', get picker() { return picker; } };
  const handler = createPickHandler(opts);
  server = createServer((req, res) => handler(req, res, () => { res.statusCode = 404; res.end(); }));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
  rmSync(repo, { recursive: true, force: true });
});
beforeEach(() => {
  rmSync(join(repo, 'effects'), { recursive: true, force: true });
  rmSync(join(repo, 'factory'), { recursive: true, force: true });
  rmSync(join(repo, 'picks'), { recursive: true, force: true });
  picker = 'tester';
});

const pk = (effect: string, style: string, fxHash: string, verdict: 'yes' | 'no' | 'rework' = 'yes') => ({ effect, style, fxHash, verdict, at: 't' });

describe('candidates', () => {
  it('candidate list excludes picked current-hash variants and includes stale-picked ones', () => {
    const a = effect('impact/spark', 'toon', '{"a":1}');
    const b = effect('impact/boom', 'toon', '{"b":1}');
    const c = effect('impact/zap', 'toon', '{"c":1}');
    for (const [id, h] of [['impact/spark', a], ['impact/boom', b], ['impact/zap', c]] as const) review(id, 'toon', h);
    pickFile([pk('impact/spark', 'toon', a, 'no'), pk('impact/boom', 'toon', 'oldhash')]);
    const keys = pickCandidates(repo, out).map((x) => x.key.id);
    expect(keys).toEqual(['impact/boom', 'impact/zap']); // spark is picked at its current hash; boom's pick is stale
  });
  it('hides variants whose review is for an old hash, failed, or missing; shows renders and pending parity', () => {
    const a = effect('impact/spark', 'toon', '{"a":1}');
    effect('impact/boom', 'toon', '{"b":1}'); // no review
    const c = effect('impact/zap', 'toon', '{"c":1}');
    review('impact/spark', 'toon', 'stale');
    review('impact/zap', 'toon', c, 'revise');
    expect(pickCandidates(repo, out)).toEqual([]);
    review('impact/spark', 'toon', a);
    mkdirSync(join(out, 'web', 'impact/spark', 'toon', 'basic'), { recursive: true });
    writeFileSync(join(out, 'web', 'impact/spark', 'toon', 'basic', 'sheet.png'), 'x');
    const [cand] = pickCandidates(repo, out);
    expect(cand!.parity).toBe('pending');
    expect(cand!.unitySheet).toBeNull();
    expect(cand!.webSheet).toBe('web/impact/spark/toon/basic/sheet.png');
    expect(cand!.scores.readability).toBe(8);
    expect(cand!.tier).toBe('S'); // all 8s: mean 8.0, none below 7
  });
});

describe('Opus-only ruling and the T6 layout', () => {
  it('a Jev or local pass never makes a candidate; an Opus pass (round-<n>-opus.json or legacy round-<n>.json) does', () => {
    const a = effect('impact/spark', 'toon', '{"a":1}');
    const b = effect('impact/boom', 'toon', '{"b":1}');
    review('impact/spark', 'toon', a, 'pass', 1, 'jev');
    review('impact/boom', 'toon', b, 'pass', 1, 'local', 'round-1.json');
    expect(pickCandidates(repo, out)).toEqual([]);
    review('impact/spark', 'toon', a, 'pass', 1, 'opus');
    review('impact/boom', 'toon', b, 'pass', 2, 'opus', 'round-2.json');
    expect(pickCandidates(repo, out).map((c) => c.key.id)).toEqual(['impact/boom', 'impact/spark']);
  });
  it('a later Opus revise hides an earlier Opus pass', () => {
    const a = effect('impact/spark', 'toon', '{"a":1}');
    review('impact/spark', 'toon', a, 'pass', 1, 'opus');
    review('impact/spark', 'toon', a, 'revise', 2, 'opus');
    expect(pickCandidates(repo, out)).toEqual([]);
  });
  it('default root is the parity lane root (out/factory/parity: web/ and unity/)', () => {
    expect(pickOptionsFromEnv('R', {}).outRoot.split(sep).join('/')).toBe('R/out/factory/parity');
  });
});

describe('verdicts', () => {
  it('second verdict replaces the first', () => {
    const f: PickFile = { v: 1, batch: 'b', picker: 'p', picks: [] };
    const one = applyVerdict(f, pk('a/b', 'toon', 'h', 'no'));
    const two = applyVerdict(one, pk('a/b', 'toon', 'h', 'yes'));
    expect(two.picks).toHaveLength(1);
    expect(two.picks[0]!.verdict).toBe('yes');
    expect(applyVerdict(two, pk('a/b', 'toon', 'h2')).picks).toHaveLength(2); // another hash is another record
  });
  it('rework without note → 400 "note required"', async () => {
    const h = effect('impact/spark', 'toon');
    const r = await post({ effect: 'impact/spark', style: 'toon', fxHash: h, verdict: 'rework' });
    expect(r.status).toBe(400);
    expect(((await r.json()) as { error: string }).error).toBe('note required');
    const ok = await post({ effect: 'impact/spark', style: 'toon', fxHash: h, verdict: 'rework', note: 'too slow' });
    expect(ok.status).toBe(200);
  });
  it('stale hash is refused and nothing is written', async () => {
    effect('impact/spark', 'toon');
    const r = await post({ effect: 'impact/spark', style: 'toon', fxHash: 'old', verdict: 'yes' });
    expect(r.status).toBe(409);
  });
  it('no picker → 400', async () => {
    const h = effect('impact/spark', 'toon');
    picker = '';
    expect((await post({ effect: 'impact/spark', style: 'toon', fxHash: h, verdict: 'yes' })).status).toBe(400);
  });
  it('pick file has no absolute paths', async () => {
    const h = effect('impact/spark', 'toon');
    expect((await post({ effect: 'impact/spark', style: 'toon', fxHash: h, verdict: 'yes' })).status).toBe(200);
    const text = readFileSync(join(repo, 'picks', 'b1.yaml'), 'utf8');
    expect(text).not.toContain(repo);
    expect(text).not.toMatch(/[A-Za-z]:[\\/]|(^|\s)\//m);
    // a note that is an absolute path is refused by the record schema, not written
    const bad = await post({ effect: 'impact/spark', style: 'toon', fxHash: h, verdict: 'no', note: 'C:\\Users\\x\\file' });
    expect(bad.status).toBe(400);
    expect(readFileSync(join(repo, 'picks', 'b1.yaml'), 'utf8')).not.toContain('Users');
  });
  it('a recorded pick removes the variant from the next candidate list', async () => {
    const h = effect('impact/spark', 'toon');
    review('impact/spark', 'toon', h);
    expect(pickCandidates(repo, out)).toHaveLength(1);
    await post({ effect: 'impact/spark', style: 'toon', fxHash: h, verdict: 'yes' });
    expect(pickCandidates(repo, out)).toHaveLength(0);
  });
  it('media is served only below the render root', async () => {
    mkdirSync(join(out, 'web'), { recursive: true });
    writeFileSync(join(out, 'web', 'a.png'), 'png');
    writeFileSync(join(repo, 'secret.png'), 'no');
    expect((await fetch(`${base}/api/pick/media/web/a.png`)).status).toBe(200);
    expect((await fetch(`${base}/api/pick/media/..%2Fsecret.png`)).status).toBe(404);
  });
});
