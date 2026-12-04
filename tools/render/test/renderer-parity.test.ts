// WebGPURenderer must match the WebGLRenderer reference on a lit effect with sparks (board #114): the same particles
// (rendering must not consume the simulation's random numbers) and the same light on the ground every frame.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { PNG } from 'pngjs';
import { compareFrames, judge, DEFAULT_BG } from '../../parity/src/compare';
import { createRunner, type RunOutput, type Runner } from '../src/render';

const fxPath = resolve(__dirname, 'fixtures/lit-sparks.fx.json');
let runner: Runner;
let gl: RunOutput;
let gpu: RunOutput;

beforeAll(async () => {
  runner = await createRunner();
  gl = await runner.run({ fxPath, seed: 1, renderer: 'webgl' });
  gpu = await runner.run({ fxPath, seed: 1, renderer: 'webgpu' });
}, 240_000);

afterAll(async () => {
  await runner?.close();
});

/** Red channel at a pixel of a frame. */
const red = (png: Buffer, x: number, y: number) => {
  const p = PNG.sync.read(png);
  return p.data[(y * p.width + x) * 4]!;
};

describe('WebGPURenderer matches WebGLRenderer on sparks and lights', () => {
  it('the same particle counts every frame (one simulation, not two particle clouds)', () => {
    expect(gpu.counts).toEqual(gl.counts);
  });

  it('the ground light follows the intensity curve on both renderers', () => {
    // a ground pixel under the target (rig `to` [1.4, 1, 0]); frame 1 is before impact (light 0), frame 2 near its peak
    const [x, y] = [370, 360];
    const glRed = gl.frames.map((f) => red(f, x, y));
    const gpuRed = gpu.frames.map((f) => red(f, x, y));
    expect(glRed[2]!).toBeGreaterThan(glRed[1]! + 20); // the reference is lit at impact (fixture sanity)
    gpuRed.forEach((v, i) => expect(Math.abs(v - glRed[i]!), `frame ${i}: webgpu ${v} vs webgl ${glRed[i]}`).toBeLessThanOrEqual(4));
  });

  it('passes parity against the WebGL reference on every frame (thresholds unchanged)', () => {
    gpu.frames.forEach((f, i) => {
      const m = compareFrames(PNG.sync.read(f), PNG.sync.read(gl.frames[i]!), DEFAULT_BG);
      expect(judge(m), `frame ${i}`).toEqual([]);
    });
  });
});
