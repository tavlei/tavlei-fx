import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { aggregate, buildPairs, listClips, orient, pickPair, safeClipPath, type Vote } from '../src/sbs-core';
import { createSbsHandler } from '../src/sbs-server';

let dir: string;
const clip = (gen: string, id: string, seed: number, extra: object = {}): void => {
  mkdirSync(join(dir, 'clips', gen), { recursive: true });
  writeFileSync(join(dir, 'clips', gen, `${id}_s${seed}.mp4`), 'x'.repeat(100));
  writeFileSync(join(dir, 'clips', gen, `${id}_s${seed}.json`), JSON.stringify({ generator: gen, prompt_id: id, prompt: `p ${id}`, seed, ...extra }));
};

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'sbs-'));
  clip('k6lite', 'boom', 1, { style: 'fire' });
  clip('k6lite', 'boom', 2);
  clip('wan', 'boom', 1);
  clip('wan', 'boom', 2);
  clip('k6pro', 'boom', 1);
  clip('wan', 'solo', 1); // only one generator: no pair
  writeFileSync(join(dir, 'secret.json'), '{}');
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const v = (left: string, right: string, vote: Vote['vote'], extra: Partial<Vote> = {}): Vote => ({ ts: 't', prompt_id: 'boom', left, right, seeds: { left: '1', right: '1' }, vote, comment: '', ...extra });

describe('pairing', () => {
  it('lists clips and reads sidecars; an empty or missing root gives none', () => {
    const c = listClips(join(dir, 'clips'));
    expect(c).toHaveLength(6);
    expect(c.find((x) => x.generator === 'k6lite')!.style).toBe('fire');
    expect(listClips(join(dir, 'nope'))).toEqual([]);
  });
  it('pairs every two generators per prompt, same seeds together, skips single-generator prompts', () => {
    const pairs = buildPairs(listClips(join(dir, 'clips')));
    // k6lite/wan: seeds 1 and 2; k6lite/k6pro: seed 1; k6pro/wan: seed 1
    expect(pairs).toHaveLength(4);
    expect(pairs.every((p) => p.promptId === 'boom' && p.a.seed === p.b.seed)).toBe(true);
    expect(pairs.some((p) => p.promptId === 'solo')).toBe(false);
  });
  it('picks the least-voted pair and avoids repeating the last one', () => {
    const pairs = buildPairs(listClips(join(dir, 'clips')));
    const votes = [v('k6lite', 'wan', 'left'), v('wan', 'k6lite', 'right')];
    for (let i = 0; i < 30; i++) {
      const p = pickPair(pairs, votes, Math.random)!;
      expect(p.a.generator === 'k6lite' && p.b.generator === 'wan' && p.a.seed === '1').toBe(false);
    }
    const first = pickPair(pairs, [], () => 0)!;
    expect(pickPair(pairs, [], () => 0, `${first.promptId}|${first.a.generator}:${first.a.seed}|${first.b.generator}:${first.b.seed}`)).not.toBe(first);
  });
});

describe('blinding', () => {
  it('both orders occur, and a fixed rng gives a fixed order (negative control)', () => {
    const p = buildPairs(listClips(join(dir, 'clips')))[0]!;
    const sides = new Set<string>();
    for (let i = 0; i < 60; i++) sides.add(orient(p, Math.random).left.generator);
    expect(sides.size).toBe(2);
    const fixed = new Set<string>();
    for (let i = 0; i < 60; i++) fixed.add(orient(p, () => 0.1).left.generator);
    expect(fixed.size).toBe(1);
  });
});

describe('aggregate', () => {
  it('counts wins, losses, ties, both-bad, per prompt and per style', () => {
    const t = aggregate([
      v('a', 'b', 'left', { style: 'fire' }),
      v('b', 'a', 'left'), // b wins
      v('a', 'b', 'tie'),
      v('a', 'b', 'bad'),
      v('b', 'a', 'right', { prompt_id: 'other' }), // a wins
    ]);
    expect(t.votes).toBe(5);
    expect(t.overall.a).toMatchObject({ wins: 2, losses: 1, ties: 1, bad: 1, votes: 5 });
    expect(t.overall.a!.winRate).toBeCloseTo((2 + 0.5) / 4);
    expect(t.overall.b!.winRate).toBeCloseTo((1 + 0.5) / 4);
    expect(t.byPrompt.other!.a!.winRate).toBe(1);
    expect(t.byStyle.fire!.a!.wins).toBe(1);
    expect(Object.keys(t.byStyle)).toEqual(['fire']);
    expect(aggregate([v('a', 'b', 'bad')]).overall.a!.winRate).toBeNull();
  });
});

describe('path safety', () => {
  const root = (): string => join(dir, 'clips');
  it('serves only mp4/json inside the root', () => {
    expect(safeClipPath(root(), 'wan/boom_s1.mp4')).toBe(join(root(), 'wan', 'boom_s1.mp4'));
    expect(safeClipPath(root(), 'wan/boom_s1.json')).not.toBeNull();
  });
  it('refuses traversal, absolute paths, backslashes and other types', () => {
    for (const bad of ['../secret.json', 'wan/../../secret.json', '/etc/passwd.json', 'C:/x.mp4', 'wan\\..\\..\\secret.json', 'wan/a.exe', 'wan/a.mp4\0.png', '']) {
      expect(safeClipPath(root(), bad), bad).toBeNull();
    }
  });
  it('negative control: without the guard the traversal would land outside the root', () => {
    const naive = join(root(), '../secret.json');
    expect(naive.startsWith(root())).toBe(false);
  });
});

describe('HTTP handler', () => {
  let srv: Server;
  let base: string;
  let votes: string;
  beforeAll(async () => {
    votes = join(dir, 'sbs', 'votes.jsonl');
    const h = createSbsHandler({ clipsRoot: join(dir, 'clips'), votesFile: votes });
    srv = createServer((req, res) => h(req, res, () => ((res.statusCode = 404), res.end())));
    await new Promise<void>((ok) => srv.listen(0, '127.0.0.1', ok));
    base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  });
  afterAll(() => srv.close());

  it('hides names until the vote, serves ranges, stores the vote, and totals update', async () => {
    const n = (await (await fetch(`${base}/api/sbs/next`)).json()) as { pair: { token: string; left: string; right: string } };
    expect(JSON.stringify(n)).not.toMatch(/wan|k6lite|k6pro/);
    const r = await fetch(`${base}${n.pair.left}`, { headers: { range: 'bytes=0-9' } });
    expect(r.status).toBe(206);
    expect((await r.arrayBuffer()).byteLength).toBe(10);
    const rv = await fetch(`${base}/api/sbs/vote`, { method: 'POST', body: JSON.stringify({ token: n.pair.token, vote: 'left', comment: 'ok' }) });
    const names = (await rv.json()) as { left: string; right: string };
    expect(names.left).not.toBe(names.right);
    const line = JSON.parse(readFileSync(votes, 'utf8').trim()) as Vote;
    expect(line).toMatchObject({ prompt_id: 'boom', left: names.left, right: names.right, vote: 'left', comment: 'ok' });
    expect(Object.keys(line.seeds)).toEqual(['left', 'right']);
    const t = (await (await fetch(`${base}/api/sbs/totals`)).json()) as { votes: number; overall: Record<string, { wins: number }> };
    expect(t.votes).toBe(1);
    expect(t.overall[names.left]!.wins).toBe(1);
  });
  it('rejects unknown tokens, bad verdicts and invented clip tokens', async () => {
    expect((await fetch(`${base}/api/sbs/vote`, { method: 'POST', body: JSON.stringify({ token: 'zz', vote: 'left' }) })).status).toBe(404);
    const n = (await (await fetch(`${base}/api/sbs/next`)).json()) as { pair: { token: string } };
    expect((await fetch(`${base}/api/sbs/vote`, { method: 'POST', body: JSON.stringify({ token: n.pair.token, vote: 'win' }) })).status).toBe(400);
    expect((await fetch(`${base}/api/sbs/clip/deadbeef/left`)).status).toBe(404);
    expect((await fetch(`${base}/api/sbs/clip/..%2f..%2fsecret.json/left`)).status).toBe(404);
  });
});
