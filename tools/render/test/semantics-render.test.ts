// Pixel checks of the FXIR render semantics (spec/src/semantics/render.ts) in the reference renderer.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { blendPixel, proceduralTexture } from '@tavlei-fx/spec';
import { renderFrames } from '../src/render';

const BG = '#101014';
const bg = [0x10, 0x10, 0x14];

function effect(emitters: object[]): object {
  return {
    fxir: '1.0', id: 'test/render_semantics', style: 'test',
    taxonomy: { role: 'test', attach: ['world'], lifecycle: 'one_shot', intensity: 'low', perf: 'pc' },
    duration: 2, seed: 1,
    phases: [{ name: 'anticipation', start: 0, end: 1 }, { name: 'impact', start: 1, end: 2 }],
    motion: { kind: 'none' }, defaultElement: 'plain', elements: { plain: { gradients: {} } },
    emitters: emitters.map((e) => ({
      phase: 'anticipation', loop: false, maxParticles: 1, lifetime: 10, speed: 0, rate: 0,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...e,
    })),
  };
}
const flat = (color: string, a: number) => [{ t: 0, color, a }, { t: 1, color, a }];
/** Toon hard-stop bands (effects' `bandsAt`): two flat bands of one value with a zero-width step at t 0.5. */
const bands = (color: string, a: number) => [{ t: 0, color, a }, { t: 0.5, color, a }, { t: 0.5, color, a }, { t: 1, color, a }];

let dir: string;
let colour: PNG;
let stretch: PNG;
let rest: PNG;
let drift: PNG;
let faint: PNG;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'fx-semantics-'));
  const colourFx = join(dir, 'colour.fx.json');
  writeFileSync(colourFx, JSON.stringify(effect([
    { id: 'opaque', anchor: 'source', size: 0.6, colorOverLifetime: flat('#ee5a14', 1),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 } },
    { id: 'glow', anchor: 'target', size: 0.6, colorOverLifetime: flat('#ffffff', 0.5),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 } },
  ])));
  const stretchFx = join(dir, 'stretch.fx.json');
  writeFileSync(stretchFx, JSON.stringify(effect([
    { id: 'spark', anchor: 'source', size: 0.2, gravity: 2, colorOverLifetime: flat('#ffffff', 1),
      render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'additive', intensity: 1 } },
  ])));
  const restFx = join(dir, 'rest.fx.json');
  writeFileSync(restFx, JSON.stringify(effect([
    { id: 'rest', anchor: 'source', size: 0.4, gravity: 0, colorOverLifetime: flat('#ffffff', 1),
      render: { mode: 'stretched', stretch: 0.5, texture: 'disc', blend: 'alpha', intensity: 1 } },
  ])));
  rest = PNG.sync.read((await renderFrames({ fxPath: restFx, seed: 1 }))[5]!);
  const driftFx = join(dir, 'drift.fx.json');
  writeFileSync(driftFx, JSON.stringify(effect([
    { id: 'drift', anchor: 'source', size: 0.4, gravity: 0, velocity: [1, 0, 0], colorOverLifetime: flat('#ffffff', 1),
      render: { mode: 'stretched', stretch: 0.5, texture: 'disc', blend: 'alpha', intensity: 1 } },
  ])));
  drift = PNG.sync.read((await renderFrames({ fxPath: driftFx, seed: 1 }))[5]!);
  colour = PNG.sync.read((await renderFrames({ fxPath: colourFx, seed: 1 }))[0]!);
  const faintFx = join(dir, 'faint.fx.json');
  writeFileSync(faintFx, JSON.stringify(effect([
    { id: 'flat', anchor: 'source', size: 0.8, colorOverLifetime: flat('#ffffff', 0.1),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
    { id: 'bands', anchor: 'target', size: 0.8, colorOverLifetime: bands('#ffffff', 0.1),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  ])));
  faint = PNG.sync.read((await renderFrames({ fxPath: faintFx, seed: 1 }))[2]!);
  stretch = PNG.sync.read((await renderFrames({ fxPath: stretchFx, seed: 1 }))[5]!);
}, 180_000);

afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** Pixel with the largest channel sum in columns [x0, x1). */
function peak(p: PNG, x0: number, x1: number): number[] {
  let best = [0, 0, 0];
  for (let y = 0; y < p.height; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * p.width + x) * 4;
      const px = [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!];
      if (px[0]! + px[1]! + px[2]! > best[0]! + best[1]! + best[2]!) best = px;
    }
  return best;
}

// Peak texture coverage of the 64 px soft_circle (the four centre texels; bilinear sampling keeps it at the centre).
const tex = proceduralTexture('soft_circle', 64);
const texPeak = tex[32 * 64 + 32]! / 255;

describe('render semantics in the web reference render', () => {
  it('an alpha-blended particle shows its sRGB hex colour (blended in linear light)', () => {
    const want = blendPixel('alpha', BG, '#ee5a14', 1, texPeak);
    peak(colour, 0, 256).forEach((c, i) => expect(Math.abs(c - want[i]!), `channel ${i}: ${c} vs ${want[i]}`).toBeLessThanOrEqual(3));
  });

  it('a faint alpha (0.1) is coverage in linear light, flat or in toon bands (not an sRGB-space blend)', () => {
    // docs/reports/2026-12-06-web-alpha.md: white at a 0.1 over #101014 is (91, 91, 92), not the sRGB-space (40, 40, 44)
    const want = blendPixel('alpha', BG, '#ffffff', 1, 0.1);
    for (const [name, got] of [['flat', peak(faint, 0, 256)], ['bands', peak(faint, 256, 512)]] as const)
      got.forEach((c, i) => expect(Math.abs(c - want[i]!), `${name} channel ${i}: ${c} vs ${want[i]}`).toBeLessThanOrEqual(2));
  });

  it('an additive glow adds its linear colour times intensity and alpha', () => {
    const want = blendPixel('additive', BG, '#ffffff', 0.6, 0.5 * texPeak);
    peak(colour, 256, 512).forEach((c, i) => expect(Math.abs(c - want[i]!), `channel ${i}: ${c} vs ${want[i]}`).toBeLessThanOrEqual(3));
  });

  it('a stretched particle is size + speed * stretch long and size wide', () => {
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < stretch.height; y++)
      for (let x = 0; x < stretch.width; x++) {
        const i = (y * stretch.width + x) * 4;
        if ([0, 1, 2].some((c) => stretch.data[i + c]! - bg[c]! > 10)) {
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
    // frame 5: floor(2 * 5.5 / 12 * 60) = 55 steps of 1/60 s; falling under gravity 2 -> speed 2 * 55 / 60
    const speed = (2 * 55) / 60;
    const want = (0.2 + speed * 0.5) / 0.2;
    const got = (y1 - y0 + 1) / (x1 - x0 + 1);
    expect(Math.abs(got / want - 1), `length/width ${got.toFixed(2)} vs ${want.toFixed(2)}`).toBeLessThan(0.15);
  });

  it('a stretched particle at rest is a round billboard of its size (no NaN, not invisible)', () => {
    let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < rest.height; y++)
      for (let x = 0; x < rest.width; x++) {
        const i = (y * rest.width + x) * 4;
        if ([0, 1, 2].some((c) => rest.data[i + c]! - bg[c]! > 10)) {
          n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
    expect(n, 'visible pixels').toBeGreaterThan(100);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    expect(Math.abs(w / h - 1), `bbox ${w}x${h}`).toBeLessThan(0.1);
    // a disc texture fills pi/4 of its square, a hard-edged square would fill ~1
    expect(n / (w * h), 'fill ratio').toBeLessThan(0.85);
    expect(n / (w * h), 'fill ratio').toBeGreaterThan(0.7);
  });

  it('a stretched particle with speed 0 that only drifts (FXIR velocity) is drawn, stretched along its drift', () => {
    let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < drift.height; y++)
      for (let x = 0; x < drift.width; x++) {
        const i = (y * drift.width + x) * 4;
        if ([0, 1, 2].some((c) => drift.data[i + c]! - bg[c]! > 10)) {
          n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
    expect(n, 'visible pixels').toBeGreaterThan(100);
    // drift speed 1 m/s: length (0.4 + 1 * 0.5) / width 0.4, along x
    const got = (x1 - x0 + 1) / (y1 - y0 + 1);
    expect(Math.abs(got / 2.25 - 1), `length/width ${got.toFixed(2)} vs 2.25`).toBeLessThan(0.15);
  });
});
