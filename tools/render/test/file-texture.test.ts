import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { renderFrames } from '../src/render';

// A one-emitter effect whose billboard uses a `{ file }` texture: a 64x64 red/white checker made here.
const fx = {
  fxir: '1.0', id: 'projectile/checker', style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1, seed: 1, phases: [{ name: 'travel', start: 0, end: 1 }], motion: { kind: 'straight' },
  defaultElement: 'fire', elements: { fire: { gradients: {} } },
  emitters: [{
    id: 'core', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 4, lifetime: 1, speed: 0, size: 2,
    rate: 30, bursts: [], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }],
    render: { mode: 'billboard', texture: { file: 'textures/checker.png' }, blend: 'alpha', intensity: 1 },
  }],
};

function checkerPng(): Buffer {
  const p = new PNG({ width: 64, height: 64 });
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const white = ((x >> 3) + (y >> 3)) % 2 === 0;
      p.data.set(white ? [255, 255, 255, 255] : [255, 0, 0, 255], (y * 64 + x) * 4);
    }
  return PNG.sync.write(p);
}

/** Pixels where a neighbour differs by more than 150 in some channel: hard checker edges, not smooth blobs. */
function hardEdges(png: Buffer): number {
  const { data, width, height } = PNG.sync.read(png);
  let n = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x + 1 < width; x++) {
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) if (Math.abs(data[i + c]! - data[i + 4 + c]!) > 150) { n++; break; }
    }
  return n;
}

let root: string;
let empty: string;
let fxPath: string;
let a: Buffer[];
let b: Buffer[];
let without: Buffer[];

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'fx-file-tex-'));
  empty = join(root, 'empty');
  mkdirSync(join(root, 'assets', 'textures'), { recursive: true });
  mkdirSync(empty);
  writeFileSync(join(root, 'assets', 'textures', 'checker.png'), checkerPng());
  writeFileSync(join(root, 'assets', 'textures', 'checker.png.provenance.json'), JSON.stringify({ source: 'generated in test', licence: 'CC0', tool: 'pngjs' }));
  fxPath = join(root, 'checker.fx.json');
  writeFileSync(fxPath, JSON.stringify(fx));
  const assetRoot = join(root, 'assets');
  a = await renderFrames({ fxPath, seed: 1, assetRoot });
  b = await renderFrames({ fxPath, seed: 1, assetRoot });
  without = await renderFrames({ fxPath, seed: 1, assetRoot: empty });
}, 180_000);

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('{ file } textures in the render harness', () => {
  it('renders non-empty frames with the checker visible (hard edges)', () => {
    expect(a).toHaveLength(12);
    expect(Math.max(...a.map(hardEdges))).toBeGreaterThan(200);
  });

  it('same seed twice -> identical bytes for every frame', () => {
    a.forEach((f, i) => expect(f.equals(b[i]!), `frame ${i}`).toBe(true));
  });

  it('negative control: when the file is not served, the checker is absent', () => {
    expect(Math.max(...without.map(hardEdges))).toBeLessThan(50);
  });
});
