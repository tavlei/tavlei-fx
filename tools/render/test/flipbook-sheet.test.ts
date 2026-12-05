import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner } from '../src/render';

// A generated flipbook as the library ships it (textures/flipbooks/, tools/textures/video/atlas_to_library.py): a 2x2
// atlas, straight alpha, frame 0 at the top-left, row-major. Frame k is one flat colour; frame 2 is half transparent.
const COLORS: [number, number, number, number][] = [
  [255, 0, 0, 255], // 0 top-left: red
  [0, 255, 0, 255], // 1 top-right: green
  [0, 0, 255, 128], // 2 bottom-left: blue, alpha 0.5 (straight: colour is not premultiplied)
  [255, 255, 0, 255], // 3 bottom-right: yellow
];

function atlasPng(): Buffer {
  const p = new PNG({ width: 64, height: 64 });
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) p.data.set(COLORS[(y >> 5) * 2 + (x >> 5)]!, (y * 64 + x) * 4);
  return PNG.sync.write(p);
}

// Rig frames sit at duration * (i + 0.5) / 12 = 0.05, 0.15, ... s. At fps 10/3 the sheet index is age * fps, so frames
// 1, 4, 7, 10 (0.15, 0.45, 0.75, 1.05 s) show sheet frames 0.5, 1.5, 2.5, 3.5: the middle of frames 0, 1, 2, 3.
const fx = (blend: boolean) => ({
  fxir: '1.0', id: 'explosion/sheet', style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.2, seed: 1, phases: [{ name: 'impact', start: 0, end: 1.2 }], motion: { kind: 'none' },
  defaultElement: 'fire', elements: { fire: { gradients: {} } },
  ...(blend ? { materials: { fb: { nodes: [{ node: 'flipbook', blend: true }] } } } : {}),
  emitters: [{
    id: 'sheet', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1, lifetime: 2, speed: 0, size: 3,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }],
    textureSheet: { cols: 2, rows: 2, mode: 'fps', fps: 10 / 3 },
    render: { mode: 'billboard', texture: { file: 'textures/flipbooks/test/sheet.png' }, blend: 'alpha', intensity: 1, ...(blend ? { material: 'fb' } : {}) },
  }],
});

/** Mean colour of the pixels the particle covers (any channel above 24 on the black background), 0-255 sRGB. */
function covered(png: Buffer): [number, number, number] {
  const { data } = PNG.sync.read(png);
  const sum = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < data.length; i += 4)
    if (data[i]! > 24 || data[i + 1]! > 24 || data[i + 2]! > 24) {
      for (let c = 0; c < 3; c++) sum[c]! += data[i + c]!;
      n++;
    }
  return sum.map((s) => (n ? s / n : 0)) as [number, number, number];
}

let root: string;
let runner: Runner;
let plain: Buffer[];
let blended: Buffer[];
let blendedTsl: Buffer[];

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'fx-sheet-'));
  const dir = join(root, 'assets', 'textures', 'flipbooks', 'test');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'sheet.png'), atlasPng());
  writeFileSync(join(dir, 'sheet.png.provenance.json'), JSON.stringify({ source: 'generated in test', licence: 'CC0', tool: 'pngjs' }));
  runner = await createRunner();
  const render = async (blend: boolean, renderer: 'webgl' | 'webgpu' = 'webgl') => {
    const p = join(root, `sheet-${blend}.fx.json`);
    writeFileSync(p, JSON.stringify(fx(blend)));
    return (await runner.run({ fxPath: p, seed: 1, assetRoot: join(root, 'assets'), background: '#000000', renderer })).frames;
  };
  plain = await render(false);
  blended = await render(true);
  blendedTsl = await render(true, 'webgpu');
}, 180_000);

afterAll(async () => {
  await runner?.close();
  rmSync(root, { recursive: true, force: true });
});

describe('textureSheet with a { file } flipbook (web)', () => {
  it('frame order: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right, at the authored fps', () => {
    const [r0, g0, b0] = covered(plain[1]!);
    expect(r0).toBeGreaterThan(200);
    expect(g0 + b0).toBeLessThan(40);
    const [r1, g1, b1] = covered(plain[4]!);
    expect(g1).toBeGreaterThan(200);
    expect(r1 + b1).toBeLessThan(40);
    const [r2, g2, b2] = covered(plain[7]!);
    expect(b2).toBeGreaterThan(r2 + g2);
    const [r3, g3, b3] = covered(plain[10]!);
    expect(Math.min(r3, g3)).toBeGreaterThan(200);
    expect(b3).toBeLessThan(40);
  });

  it('straight alpha: blue at alpha 0.5 over black is 0.5 linear (sRGB ~188), not premultiplied twice (~137)', () => {
    const [, , b] = covered(plain[7]!);
    expect(b).toBeGreaterThan(170);
    expect(b).toBeLessThan(205);
  });

  for (const [name, frames] of [['GLSL', () => blended], ['TSL', () => blendedTsl]] as const)
    it(`frame blend past the last frame wraps to frame 0 (a loop), not off the atlas (${name})`, () => {
      // Index 3.5: half yellow (frame 3), half red (frame 0). Off the atlas, the clamp would pull in frame 2's blue.
      const [r, g, b] = covered(frames()[10]!);
      expect(r).toBeGreaterThan(200);
      expect(g).toBeGreaterThan(90);
      expect(b).toBeLessThan(30);
    });
});
