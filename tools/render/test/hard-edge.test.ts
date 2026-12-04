import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner } from '../src/render';

// A short-lived ring that draws as a flat blank (a transparent black quad) at one frame: three.quarks divides by the
// width of a gradient segment, so a hard band (two keys at one t) is NaN exactly
// when a particle's age hits it, and the rig frame times land on it for some lifetimes (0.6 s for the nova's shock ring;
// fixed in toColorOverLife, #117). Guards that fix at render level (negative control: remove it and the test fails).
// Lifetimes are swept inside one effect, so every frame time meets a band edge on some emitter.
const LIFETIMES = [0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.9];
const bands = [
  { t: 0, color: '#2a6f9c', a: 1 }, { t: 0.25, color: '#2a6f9c', a: 1 },
  { t: 0.25, color: '#5ec4e6', a: 1 }, { t: 0.5, color: '#5ec4e6', a: 1 },
  { t: 0.5, color: '#b5ebf7', a: 0.8 }, { t: 0.75, color: '#b5ebf7', a: 0.8 },
  { t: 0.75, color: '#f2fcff', a: 0.6 }, { t: 1, color: '#f2fcff', a: 0.6 },
];

const ring = (id: string, lifetime: number, extra: Record<string, unknown>) => ({
  id, phase: 'impact', anchor: 'source', loop: false, maxParticles: 2, lifetime, speed: 0, size: 1,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: bands,
  render: {
    mode: 'mesh', mesh: { procedural: 'ring', inner: 0.5, outer: 1, segments: 32 }, texture: 'noise', blend: 'additive',
    intensity: 1, material: 'm',
  },
  ...extra,
});

const fx = (extra: Record<string, unknown>) => ({
  fxir: '1.0', id: 'test/hard_edge', style: 'toon',
  taxonomy: { role: 'impact', attach: ['world'], lifecycle: 'one_shot', intensity: 'medium', perf: 'light' },
  duration: 1.2, seed: 1, phases: [{ name: 'impact', start: 0, end: 1.2 }], motion: { kind: 'none' },
  defaultElement: 'neutral', elements: { neutral: { gradients: {} } },
  materials: {
    m: { nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 3 },
      { node: 'ramp', input: 'mask', gradient: [{ t: 0, color: '#2a6f9c', a: 1 }, { t: 0.5, color: '#2a6f9c', a: 1 }, { t: 0.5, color: '#b5ebf7', a: 1 }, { t: 1, color: '#b5ebf7', a: 1 }] },
      { node: 'emissive', intensity: 0.2 },
    ] },
  },
  emitters: LIFETIMES.map((l, i) => ring(`ring${i}`, l, extra)),
});

/** Pixels that are transparent black: the canvas bg is #101014, opaque; a NaN fragment ends as rgb 0, alpha 0. */
const blank = (png: Buffer) => {
  const p = PNG.sync.read(png);
  let n = 0;
  for (let k = 0; k < p.data.length; k += 4) if (p.data[k + 3]! < 255 || (p.data[k]! < 8 && p.data[k + 1]! < 8 && p.data[k + 2]! < 8)) n++;
  return n;
};
const lit = (png: Buffer) => {
  const p = PNG.sync.read(png);
  let n = 0;
  for (let k = 0; k < p.data.length; k += 4) if (p.data[k + 2]! > 0x40) n++;
  return n;
};

describe('hard band edges render finite', () => {
  let runner: Runner;
  let tmp: string;
  beforeAll(async () => {
    runner = await createRunner();
    tmp = mkdtempSync(join(tmpdir(), 'hard-edge-'));
  }, 120_000);
  afterAll(async () => {
    await runner.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  const frames = async (name: string, extra: Record<string, unknown>) => {
    const path = join(tmp, `${name}.fx.json`);
    writeFileSync(path, JSON.stringify(fx(extra)));
    return (await runner.run({ fxPath: path, seed: 1 })).frames;
  };

  it('hard colour bands: no frame has a transparent black quad', async () => {
    const f = await frames('bands', {});
    f.forEach((png, i) => expect(blank(png), `frame ${i}`).toBe(0));
    expect(Math.max(...f.map(lit))).toBeGreaterThan(500); // the rings are there
  }, 240_000);
});
