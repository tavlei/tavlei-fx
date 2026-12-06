import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { applyTransform, decideList, decideTodo, readChoices, resolveShot } from '../src/decide-core';
import { DECISIONS, type DecisionDef } from '../src/decide-data';
import { createDecideHandler } from '../src/decide-server';

let repo: string;
let out: string;
let server: Server;
let base: string;

const FX = JSON.stringify({ emitters: [{ id: 'a', c: '#AABBCC' }, { id: 'flash', c: '#112233' }] });
const DEFS: DecisionDef[] = [
  {
    id: 'd1',
    title: 'T',
    differs: 'x',
    rows: ['e'],
    options: [
      { id: 'now', label: 'сейчас', shots: [{ fx: 'effects/e/toon.fx.json' }] },
      { id: 'alt', label: 'alt', shots: [{ fx: 'effects/e/toon.fx.json', transform: { dropEmitters: ['flash'] } }] },
      { id: 'later', label: 'later', pending: 'в работе' },
      { id: 'gone', label: 'gone', shots: [{ fx: 'effects/missing/toon.fx.json' }] },
    ],
  },
];

beforeAll(async () => {
  server = createServer((req, res) => createDecideHandler({ repo, outRoot: out, picker: 'owner', defs: DEFS })(req, res, () => res.end('next')));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((ok) => server.close(() => ok())));
beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'decide-'));
  out = join(repo, 'out', 'decide');
  mkdirSync(join(repo, 'effects', 'e'), { recursive: true });
  writeFileSync(join(repo, 'effects', 'e', 'toon.fx.json'), FX);
  return () => rmSync(repo, { recursive: true, force: true });
});

describe('transforms', () => {
  it('swaps hex in any case, never twice', () => {
    expect(applyTransform('"#aabbcc" "#AABBCC" "#112233"', { hex: { '#aabbcc': '#112233', '#112233': '#aabbcc' } })).toBe('"#112233" "#112233" "#aabbcc"');
  });
  it('drops emitters by id and fails on an unknown id', () => {
    expect(JSON.parse(applyTransform(FX, { dropEmitters: ['flash'] })).emitters.map((e: { id: string }) => e.id)).toEqual(['a']);
    expect(() => applyTransform(FX, { dropEmitters: ['nope'] })).toThrow(/nope/);
  });
  it('a transform or an element changes the hash', () => {
    const shot = { fx: 'effects/e/toon.fx.json' };
    const h = resolveShot(repo, shot)!.hash;
    expect(resolveShot(repo, { ...shot, element: 'holy' })!.hash).not.toBe(h);
    expect(resolveShot(repo, { ...shot, transform: { dropEmitters: ['flash'] } })!.hash).not.toBe(h);
    expect(resolveShot(repo, { fx: 'effects/missing/toon.fx.json' })).toBeNull();
  });
});

describe('list and todo', () => {
  it('renders two backgrounds per present shot; pending and missing render nothing', () => {
    const todo = decideTodo(repo, out, DEFS);
    expect(todo.map((j) => `${j.rel.split('/').slice(0, 2).join('/')} ${j.bg}`)).toEqual(['d1/now dark', 'd1/now light', 'd1/alt dark', 'd1/alt light']);
    const f = join(out, todo[0]!.rel);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, 'mp4');
    const v = decideList(repo, out, DEFS)[0]!;
    expect(v.options[0]!.shots[0]!.videos).toEqual({ dark: todo[0]!.rel, light: null });
    expect(v.options[2]!.pending).toBe('в работе');
    expect(v.options[3]!.shots[0]!.missing).toBe(true);
    expect(decideTodo(repo, out, DEFS)).toHaveLength(3);
  });
});

describe('choice API', () => {
  const post = (body: unknown): Promise<Response> => fetch(`${base}/api/decide/choice`, { method: 'POST', body: JSON.stringify(body) });
  it('records one choice per decision, replacing the old one', async () => {
    expect((await post({ decision: 'd1', choice: 'now' })).status).toBe(200);
    expect((await post({ decision: 'd1', choice: 'alt', note: 'лучше' })).status).toBe(200);
    expect(readChoices(repo).map((c) => [c.decision, c.choice, c.note])).toEqual([['d1', 'alt', 'лучше']]);
  });
  it('refuses pending and unknown options, and «none» without a note', async () => {
    expect((await post({ decision: 'd1', choice: 'later' })).status).toBe(400);
    expect((await post({ decision: 'd1', choice: 'zzz' })).status).toBe(400);
    expect((await post({ decision: 'nope', choice: 'now' })).status).toBe(400);
    expect((await post({ decision: 'd1', choice: 'none' })).status).toBe(400);
    expect(existsSync(join(repo, 'picks', 'decisions.yaml'))).toBe(false);
    expect((await post({ decision: 'd1', choice: 'none', note: 'оба плохие' })).status).toBe(200);
  });
  it('serves the page and refuses media outside the render root', async () => {
    expect(await (await fetch(`${base}/decide`)).text()).toBe('next');
    expect((await fetch(`${base}/api/decide/media/..%2F..%2Fsecret.mp4`)).status).toBe(404);
  });
});

describe('the real decisions', () => {
  const root = resolve(import.meta.dirname, '../../..');
  it('every shown option of every decision points at an effect file in this repo, «сейчас» first', () => {
    for (const d of DECISIONS) {
      expect(d.options[0]!.label).toContain('сейчас');
      for (const o of d.options.filter((x) => !x.pending)) {
        expect(o.shots, `${d.id}/${o.id}`).toHaveLength(d.rows.length);
        for (const s of o.shots!) {
          const r = resolveShot(root, s);
          expect(r, `${d.id}/${o.id} ${s.fx}`).not.toBeNull();
          // A transform that changes nothing would show the same video twice.
          if (s.transform) expect(r!.text, `${d.id}/${o.id} ${s.fx}`).not.toBe(resolveShot(root, { fx: s.fx })!.text);
        }
      }
    }
  });
});
