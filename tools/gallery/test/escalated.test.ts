import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { escalatedJobs, escalatedList, videoRel } from '../src/escalated-core';
import { createPickHandler } from '../src/pick-server';
import { fxHash } from '../../factory/src/repo';
import { PickFile, readRecord, writeRecord } from '../../factory/src/records';

let repo: string;
let out: string;
let server: Server;
let base: string;

const fxPath = (id: string, style: string): string => join(repo, 'effects', id, `${style}.fx.json`);
function effect(id: string, style: string, body = '{}'): string {
  mkdirSync(join(repo, 'effects', id), { recursive: true });
  writeFileSync(fxPath(id, style), body);
  return fxHash(fxPath(id, style));
}
type State = 'passed' | 'escalated' | 'critic';
function batch(name: string, jobs: [string, string, State][]): void {
  writeRecord(join(repo, 'factory', 'batches', `${name}.yaml`), {
    v: 1,
    batch: name,
    style: 'toon',
    created: '2026-12-05T00:00:00Z',
    branch: `fx/${name}`,
    localFilter: 'off',
    jobs: jobs.map(([id, style, state]) => ({ key: { id, style }, cells: [], state, rounds: 3 })),
  });
}
function review(id: string, style: string, hash: string, round: 1 | 2 | 3, mean: number, critic: 'opus' | 'jev' = 'opus'): void {
  const s = Math.round(mean);
  writeRecord(join(repo, 'factory', 'reviews', id, style, `round-${round}-${critic}.json`), {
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
      scores: { readability: s, value_colour: s, timing_weight: s, layering_richness: s, style_fidelity: s, technical: s },
      mean: s,
      style_checks: [],
      light_bg_ok: true,
      verdict: round === 3 ? 'escalate' : 'revise',
      fixes: [{ criterion: 'timing_weight', layer: 'core', change: `fix from round ${round}` }],
      notes: `notes of round ${round}`,
    },
  });
}
const post = (body: object) => fetch(`${base}/api/pick/verdict`, { method: 'POST', body: JSON.stringify(body) });

beforeAll(async () => {
  repo = mkdtempSync(join(tmpdir(), 'esc-'));
  out = join(repo, 'out');
  const handler = createPickHandler({ repo, outRoot: out, batch: 'escalated', picker: 'owner', source: 'escalated' });
  server = createServer((req, res) => handler(req, res, () => { res.statusCode = 404; res.end(); }));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
  rmSync(repo, { recursive: true, force: true });
});
beforeEach(() => {
  for (const d of ['effects', 'factory', 'picks', 'out']) rmSync(join(repo, d), { recursive: true, force: true });
});

describe('escalated jobs', () => {
  it('lists exactly the jobs whose latest batch state is escalated, once each, sorted', () => {
    batch('b001-toon', [['impact/spark', 'toon', 'escalated'], ['impact/boom', 'toon', 'passed'], ['death/soul', 'toon', 'escalated']]);
    batch('b002-toon', [['impact/spark', 'toon', 'passed'], ['fire/torch', 'toon', 'escalated'], ['fire/ember', 'toon', 'critic']]); // spark was redone and passed later
    batch('b003-toon', [['death/soul', 'toon', 'escalated']]); // escalated twice: listed once, from the later batch
    const jobs = escalatedJobs(repo);
    expect(jobs.map((j) => `${j.key.id}/${j.key.style}@${j.batch}`)).toEqual(['death/soul/toon@b003-toon', 'fire/torch/toon@b002-toon']);
  });
  it('ignores a non-YAML file and a batch folder', () => {
    batch('b001-toon', [['impact/spark', 'toon', 'escalated']]);
    mkdirSync(join(repo, 'factory', 'batches', 'b001-toon'), { recursive: true });
    writeFileSync(join(repo, 'factory', 'batches', 'notes.txt'), 'x');
    expect(escalatedJobs(repo)).toHaveLength(1);
  });
});

describe('escalated list', () => {
  it('shows the last Opus round (not Jev), its mean and notes, the videos and the current pick', () => {
    const h = effect('death/soul', 'toon', '{"a":1}');
    batch('b001-toon', [['death/soul', 'toon', 'escalated']]);
    review('death/soul', 'toon', h, 1, 5);
    review('death/soul', 'toon', h, 3, 7);
    review('death/soul', 'toon', h, 2, 6);
    review('death/soul', 'toon', h, 3, 9, 'jev');
    mkdirSync(join(out, 'death/soul', 'toon'), { recursive: true });
    writeFileSync(join(out, videoRel({ id: 'death/soul', style: 'toon' }, h, 'dark')), 'mp4');
    const [item, ...rest] = escalatedList(repo, out, 'escalated');
    expect(rest).toEqual([]);
    expect(item!.fxHash).toBe(h);
    expect(item!.review).toMatchObject({ round: 3, mean: 7, notes: 'notes of round 3', fixes: ['timing_weight (core): fix from round 3'], stale: false });
    expect(item!.videos).toEqual({ dark: videoRel({ id: 'death/soul', style: 'toon' }, h, 'dark'), light: null });
    expect(item!.pick).toBeNull();
  });
  it('marks a review of an older hash as stale and skips an effect whose file is gone', () => {
    effect('death/soul', 'toon', '{"new":1}');
    batch('b001-toon', [['death/soul', 'toon', 'escalated'], ['gone/fx', 'toon', 'escalated']]);
    review('death/soul', 'toon', 'oldhash', 3, 7);
    const list = escalatedList(repo, out, 'escalated');
    expect(list.map((i) => i.key.id)).toEqual(['death/soul']);
    expect(list[0]!.review!.stale).toBe(true);
  });
});

describe('recording a pick from the escalated page', () => {
  it('serves the escalated list and records yes/no/rework into picks/escalated.yaml', async () => {
    const h = effect('death/soul', 'toon', '{"a":1}');
    batch('b001-toon', [['death/soul', 'toon', 'escalated']]);
    review('death/soul', 'toon', h, 3, 7);
    const list = (await (await fetch(`${base}/api/pick/list`)).json()) as { source: string; candidates: { key: { id: string } }[] };
    expect(list.source).toBe('escalated');
    expect(list.candidates.map((c) => c.key.id)).toEqual(['death/soul']);

    expect((await post({ effect: 'death/soul', style: 'toon', fxHash: h, verdict: 'rework', note: 'больше сквоша' })).status).toBe(200);
    expect((await post({ effect: 'death/soul', style: 'toon', fxHash: h, verdict: 'no' })).status).toBe(200);
    const f = readRecord(join(repo, 'picks', 'escalated.yaml'), PickFile);
    expect(f.batch).toBe('escalated');
    expect(f.picks).toHaveLength(1); // the later verdict replaced the earlier
    expect(f.picks[0]).toMatchObject({ effect: 'death/soul', style: 'toon', fxHash: h, verdict: 'no' });
    const [item] = escalatedList(repo, out, 'escalated');
    expect(item!.pick).toMatchObject({ verdict: 'no' }); // the page shows the recorded verdict; the effect stays listed
  });
  it('a pick of another batch file does not count as decided here', () => {
    const h = effect('death/soul', 'toon', '{"a":1}');
    batch('b001-toon', [['death/soul', 'toon', 'escalated']]);
    writeRecord(join(repo, 'picks', 'other.yaml'), { v: 1, batch: 'other', picker: 'x', picks: [{ effect: 'death/soul', style: 'toon', fxHash: h, verdict: 'yes', at: 't' }] });
    expect(escalatedList(repo, out, 'escalated')[0]!.pick).toBeNull();
  });
  it('serves mp4 previews with byte ranges (phone Safari needs them)', async () => {
    mkdirSync(join(out, 'a'), { recursive: true });
    writeFileSync(join(out, 'a', 'v.mp4'), '0123456789');
    const r = await fetch(`${base}/api/pick/media/a/v.mp4`, { headers: { range: 'bytes=2-5' } });
    expect(r.status).toBe(206);
    expect(r.headers.get('content-type')).toBe('video/mp4');
    expect(r.headers.get('content-range')).toBe('bytes 2-5/10');
    expect(await r.text()).toBe('2345');
    const whole = await fetch(`${base}/api/pick/media/a/v.mp4`);
    expect(whole.status).toBe(200);
    expect(whole.headers.get('accept-ranges')).toBe('bytes');
    expect(readFileSync(join(out, 'a', 'v.mp4'), 'utf8')).toBe(await whole.text());
  });
});
