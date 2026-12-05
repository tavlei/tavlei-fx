// Toon masks must read with hard edges on screen (docs/style/toon.md). A big ring_hard billboard (outer radius ~150 px on
// the 512 px rig frame, the size of a nova ring) is rendered and its outer edge measured: the 10–90 % luminance ramp
// along 13 rays. Negative control: the soft `ring` texture at the same size must measure wide, so the metric can fail.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner } from '../src/render';
import { edgeWidth } from '../src/edge';

/** Ramp width (px) a hard edge may take as `edgeWidth` measures it. An ideal anti-aliased edge measures 1.2 mean / 1.5 max
 * (the calibration test below); 64 px masks measured 7.4 / 8.5, 512 px masks 2.1 / 2.4 (linear-light
 * blending and the texel ramp add the rest). 3 is a GUESS by Claude, not set by the owner. */
const HARD_EDGE_PX = 3;

/** An ideal disc: 8x8 supersampled coverage, white on the rig background, radius `r` at (cx, cy). */
function idealDisc(cx: number, cy: number, r: number): PNG {
  const p = new PNG({ width: 512, height: 512 });
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      let n = 0;
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 8; i++) if (Math.hypot(x + (i + 0.5) / 8 - cx, y + (j + 0.5) / 8 - cy) <= r) n++;
      const v = 0x10 + ((255 - 0x10) * n) / 64;
      const k = (y * 512 + x) * 4;
      p.data[k] = p.data[k + 1] = p.data[k + 2] = Math.round(v);
      p.data[k + 3] = 255;
    }
  return p;
}

const fx = (texture: string, mode = 'billboard') => ({
  fxir: '1.0', id: 'test/mask_edge', style: 'toon',
  taxonomy: { role: 'impact', attach: ['world'], lifecycle: 'one_shot', intensity: 'medium', perf: 'light' },
  duration: 1, seed: 1, phases: [{ name: 'impact', start: 0, end: 1 }], motion: { kind: 'none' },
  defaultElement: 'neutral', elements: { neutral: { gradients: {} } },
  emitters: [{
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1, lifetime: 10, speed: 0, size: 2.9,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }],
    render: { mode, texture, blend: 'alpha', intensity: 1 },
  }],
});

/** Centre and outer radius of the lit shape (bounding box of pixels brighter than the background). */
function shape(p: PNG): { cx: number; cy: number; r: number } {
  let x0 = p.width, x1 = 0, y0 = p.height;
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) {
      const i = (y * p.width + x) * 4;
      if (p.data[i]! > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
    }
  const r = (x1 - x0 + 1) / 2;
  return { cx: (x0 + x1 + 1) / 2, cy: y0 + r, r };
}

// upper half and sides only: the ring sits low in the frame (single-anchor effects play on the ground)
const ANGLES = Array.from({ length: 13 }, (_, i) => -15 + i * 17.5);

describe('toon mask edges', () => {
  let runner: Runner;
  let tmp: string;
  beforeAll(async () => {
    runner = await createRunner();
    tmp = mkdtempSync(join(tmpdir(), 'mask-edge-'));
  }, 120_000);
  afterAll(async () => {
    await runner.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  const measure = async (texture: string) => {
    const path = join(tmp, `${texture}.fx.json`);
    writeFileSync(path, JSON.stringify(fx(texture)));
    const p = PNG.sync.read((await runner.run({ fxPath: path, seed: 1 })).frames[6]!);
    const s = shape(p);
    expect(s.r).toBeGreaterThan(120); // the ring is big on screen: texture magnification is what is tested
    return edgeWidth(p, s.cx, s.cy, s.r, ANGLES);
  };

  it('calibration: an ideal anti-aliased edge measures under the limit', () => {
    const w = edgeWidth(idealDisc(256, 371, 151), 256, 371, 151, ANGLES);
    expect(w.rays).toBe(ANGLES.length);
    expect(w.max).toBeLessThan(HARD_EDGE_PX);
  });

  it(`ring_hard: outer edge ramp <= ${HARD_EDGE_PX} px (guess) on every ray`, async () => {
    const w = await measure('ring_hard');
    expect(w.rays).toBe(ANGLES.length);
    expect(w.max).toBeLessThanOrEqual(HARD_EDGE_PX);
  }, 240_000);

  it('negative control: the soft ring measures wide', async () => {
    const w = await measure('ring');
    expect(w.mean).toBeGreaterThan(4 * HARD_EDGE_PX);
  }, 240_000);

  // A horizontal (ground) ring seen by the side camera (~5 degrees above the ground): the quad is minified ~10x more
  // across than along, so its left and right ends are where a mip picked for the steep axis blurs the edge.
  const measureGround = async (texture: string) => {
    const path = join(tmp, `${texture}-ground.fx.json`);
    writeFileSync(path, JSON.stringify(fx(texture, 'horizontal')));
    const p = PNG.sync.read((await runner.run({ fxPath: path, seed: 1 })).frames[6]!);
    const b = box(p);
    expect(b.x1 - b.x0).toBeGreaterThan(300); // wide on screen
    expect((b.y1 - b.y0) / (b.x1 - b.x0)).toBeLessThan(0.35); // seen at a grazing angle
    // rays along the long axis: the edge there is the one the steep axis minifies
    return edgeWidth(p, (b.x0 + b.x1 + 1) / 2, (b.y0 + b.y1 + 1) / 2, (b.x1 - b.x0 + 1) / 2, [-1, 0, 1, 179, 180, 181]);
  };

  it(`ring_hard on the ground at a grazing angle: end edge ramp <= ${HARD_EDGE_PX} px (guess)`, async () => {
    const w = await measureGround('ring_hard');
    expect(w.rays).toBe(6);
    expect(w.max).toBeLessThanOrEqual(HARD_EDGE_PX);
  }, 240_000);

  it('negative control: the soft ring on the ground measures wide', async () => {
    const w = await measureGround('ring');
    expect(w.mean).toBeGreaterThan(2 * HARD_EDGE_PX);
  }, 240_000);
});

/** Bounding box of the lit pixels. */
function box(p: PNG): { x0: number; x1: number; y0: number; y1: number } {
  let x0 = p.width, x1 = 0, y0 = p.height, y1 = 0;
  for (let y = 0; y < p.height; y++)
    for (let x = 0; x < p.width; x++) {
      const i = (y * p.width + x) * 4;
      if (p.data[i]! > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
  return { x0, x1, y0, y1 };
}
