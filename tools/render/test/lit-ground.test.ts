// A lit effect's ground is a neutral light receiver (spec/render-rig.json `ground`): away from the light it is the
// sheet background on both passes and views, and it never hides or clips the effect's billboards. It used to be an
// opaque grey disc lit only by the effect's light: black over most of the frame (b004-toon movement/land and
// level_up/ring scored low for it) and a depth wall that cut billboards sitting at y = 0 in half.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner, type RunOutput } from '../src/render';

const root = resolve(__dirname, '../../..');
const rig = JSON.parse(readFileSync(join(root, 'spec/render-rig.json'), 'utf8'));

/** A single-anchor one-shot: a bright billboard sitting on the ground (y = 0) the whole effect, and a small light. */
const blob = (lit: boolean) => ({
  fxir: '1.0', id: 'test/lit_blob', style: 'toon',
  taxonomy: { role: 'impact', attach: ['world'], lifecycle: 'one_shot', intensity: 'medium', perf: 'light' },
  duration: 1, seed: 1,
  phases: [{ name: 'impact', start: 0, end: 1 }],
  motion: { kind: 'none' }, defaultElement: 'neutral', elements: { neutral: { gradients: {} } },
  emitters: [{
    id: 'blob', phase: 'impact', anchor: 'source', loop: false, maxParticles: 2, lifetime: 1, speed: 0, size: 0.6,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }],
  ...(lit ? { lights: [{ id: 'pool', anchor: 'source', phase: 'impact', color: '#ffd080', intensity: [[0, 4], [1, 4]], range: 1 }] } : {}),
});

const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const at = (p: PNG, x: number, y: number) => [0, 1, 2].map((c) => p.data[(y * p.width + x) * 4 + c]!);

let runner: Runner;
let tmp: string;
let litPath: string;
let unlitPath: string;
beforeAll(async () => {
  runner = await createRunner();
  tmp = mkdtempSync(join(tmpdir(), 'lit-ground-'));
  litPath = join(tmp, 'lit.fx.json');
  unlitPath = join(tmp, 'unlit.fx.json');
  writeFileSync(litPath, JSON.stringify(blob(true)));
  writeFileSync(unlitPath, JSON.stringify(blob(false)));
}, 120_000);
afterAll(async () => {
  await runner?.close();
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

describe('lit ground', () => {
  // corners and lower edge of the frame: on the ground disc in both views, far outside the light's 1 m range
  const away: [number, number][] = [[6, 506], [506, 506], [256, 508], [6, 420], [506, 420]];

  for (const view of ['side', 'elevated'] as const)
    for (const [pass, bg] of [['dark', rig.background], ['light', rig.lightBackground]] as const)
      it(`${view} view, ${pass} pass: the ground away from the light is the background colour`, async () => {
        const run: RunOutput = await runner.run({ fxPath: litPath, seed: 1, view, background: bg });
        const want = hex(bg);
        for (const i of [0, 5, 11]) {
          const p = PNG.sync.read(run.frames[i]!);
          for (const [x, y] of away) {
            const got = at(p, x, y);
            got.forEach((v, c) => expect(Math.abs(v - want[c]!), `frame ${i} (${x}, ${y}) = ${got}, want ${want}`).toBeLessThanOrEqual(1));
          }
        }
      }, 240_000);

  it('the light still shows on the ground (a soft pool next to the effect)', async () => {
    const [lit, unlit] = await Promise.all([
      runner.run({ fxPath: litPath, seed: 1, view: 'elevated' }),
      runner.run({ fxPath: unlitPath, seed: 1, view: 'elevated' }),
    ]);
    // the sum over the frame: the light adds to the ground around the anchor, nothing else changes
    const sum = (b: Buffer) => PNG.sync.read(b).data.reduce((s, v, i) => (i % 4 === 3 ? s : s + v), 0);
    expect(sum(lit.frames[5]!)).toBeGreaterThan(sum(unlit.frames[5]!) + 2000);
  }, 240_000);

  it('a billboard sitting at y = 0 is not clipped by the ground', async () => {
    const bright = (b: Buffer) => {
      const p = PNG.sync.read(b);
      const rows: number[] = [];
      for (let y = 0; y < p.height; y++)
        for (let x = 0; x < p.width; x++) if (p.data[(y * p.width + x) * 4 + 2]! > 0xa0) rows.push(y);
      return rows;
    };
    const unlit = bright((await runner.run({ fxPath: unlitPath, seed: 1 })).frames[5]!);
    const lit = bright((await runner.run({ fxPath: litPath, seed: 1 })).frames[5]!);
    expect(unlit.length).toBeGreaterThan(200); // fixture sanity: the blob is drawn
    // the lower half of the blob (below its centre, under the ground line) is there with the light on, as without it
    const mid = unlit.reduce((s, y) => s + y, 0) / unlit.length;
    const below = (rows: number[]) => rows.filter((y) => y > mid + 4).length;
    expect(below(unlit)).toBeGreaterThan(50);
    expect(below(lit)).toBeGreaterThanOrEqual(below(unlit) * 0.95);
  }, 240_000);
});
