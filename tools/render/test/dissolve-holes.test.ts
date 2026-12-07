import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, loadRig, type Runner } from '../src/render';

// Dissolve on a soft alpha sprite (the realistic smoke case, b031/b036): the cut used to threshold the bare noise, so it
// punched hard holes into the dense middle of the puff (dark specks on the dark sheet, light holes on the light one).
// The cut now erodes the sprite's coverage, so it grows in from the rim. A hole here is a pixel equal to the background
// that is not connected to the frame border. Negative control: the old cut in compiler/src/nodes.ts
// (`step(thr, s.mask)`) gives thousands of hole pixels on both sheets and fails both limits.
const fx = {
  fxir: '1.0', id: 'test/dissolve_holes', style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['world'], lifecycle: 'one_shot', intensity: 'basic', perf: 'light' },
  duration: 1.4, seed: 1, phases: [{ name: 'impact', start: 0, end: 1.4 }], motion: { kind: 'none' },
  defaultElement: 'neutral', elements: { neutral: { gradients: {} } },
  materials: {
    m: { nodes: [
      { node: 'noise', scale: 1.3, scroll: [0.05, 0.08], octaves: 3, seed: 41 },
      { node: 'dissolve', from: 0.05, to: 0.32, edge: 0.35, edgeColor: '#a39c92' },
    ] },
  },
  emitters: [{
    id: 'puff', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1, lifetime: 1.4, speed: 0, size: 2.2,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: '#8a847c', a: 0.9 }, { t: 1, color: '#8a847c', a: 0.9 }],
    render: { mode: 'billboard', blend: 'alpha', intensity: 1, material: 'm', texture: 'soft_circle' },
  }],
};

/** Background pixels (exact bg colour) not 4-connected to the frame border. */
function holePixels(png: Buffer): number {
  const p = PNG.sync.read(png);
  const { width: w, height: h, data } = p;
  const bg = [data[0]!, data[1]!, data[2]!];
  const isBg = (i: number) => data[i * 4] === bg[0] && data[i * 4 + 1] === bg[1] && data[i * 4 + 2] === bg[2];
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop()!;
    if (seen[i] || !isBg(i)) continue;
    seen[i] = 1;
    const x = i % w;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (i >= w) stack.push(i - w);
    if (i < w * (h - 1)) stack.push(i + w);
  }
  let n = 0;
  for (let i = 0; i < w * h; i++) if (!seen[i] && isBg(i)) n++;
  return n;
}

describe('dissolve on a soft alpha sprite', () => {
  let runner: Runner;
  let tmp: string;
  beforeAll(async () => {
    runner = await createRunner();
    tmp = mkdtempSync(join(tmpdir(), 'dissolve-holes-'));
  }, 120_000);
  afterAll(async () => {
    await runner.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('erodes from the rim: no holes in the puff on the dark or the light sheet', async () => {
    const path = join(tmp, 'puff.fx.json');
    writeFileSync(path, JSON.stringify(fx));
    for (const background of [undefined, loadRig().lightBackground]) {
      const frames = (await runner.run({ fxPath: path, seed: 1, background })).frames;
      const holes = frames.map(holePixels);
      const msg = `${background ?? 'dark'} holes per frame: ${holes.join(',')}`;
      const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
      // Old cut: ~9500 hole pixels over the 12 frames, ~6900 in frames 6-11 (it grows with the threshold). New cut:
      // ~950 and ~100, the rest small rim pockets early in life. Both limits are guesses by Claude, not owner targets.
      expect(sum(holes), msg).toBeLessThan(2000);
      expect(sum(holes.slice(6)), msg).toBeLessThan(300);
    }
  }, 240_000);
});
