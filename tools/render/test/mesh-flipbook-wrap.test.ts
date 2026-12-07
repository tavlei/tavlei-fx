import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner } from '../src/render';

// Flipbooks on a multi-row atlas across the row wrap (tile 7 -> 8 of an 8x8 sheet), billboard and mesh, both renderers.
// A batch reported mesh flipbooks glitching on every 8th frame (the cell window sliding off the atlas's right edge);
// these renders pin that the tile index is floored, that tile k + 1 after the last column is the first column of the
// next row, and that the frame blend at the wrap mixes exactly those two tiles.

// 8x8 atlas, frame 0 top-left, row-major (textures/flipbooks/ layout). Tile (col, row) is one flat sRGB colour: red
// encodes the column, green the row, blue is a constant marker, so a rendered pixel says which tile it sampled.
const N = 8;
const TILE = 32;
const level = (i: number) => 16 + i * 32; // 16..240
const tileColor = (col: number, row: number): [number, number, number, number] => [level(col), level(row), 128, 255];

function atlasPng(): Buffer {
  const S = N * TILE;
  const p = new PNG({ width: S, height: S });
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) p.data.set(tileColor(Math.floor(x / TILE), Math.floor(y / TILE)), (y * S + x) * 4);
  return PNG.sync.write(p);
}

const MESHES = {
  billboard: {},
  quad: { rotation3d: [0, 0, 0], render: { mesh: { procedural: 'quad' } } },
  // a tilted ring like vortex/black_hole's discs: minified, anisotropic sampling
  ring: { rotation3d: [14, 0, 0], render: { mesh: { procedural: 'ring', inner: 0.5, outer: 1.6, segments: 96 } } },
} as const;
type Shape = keyof typeof MESHES;

// Preview frames every 1/8 s, the sheet at 4 frames/s: odd preview frames sit mid-tile (index k + 0.5 shows tile k)
// and the run crosses two row wraps (7 -> 8, 15 -> 16). Duration 4.5 s: indices 0 .. ~17.75.
const FPS = 4;
const fx = (shape: Shape, blend: boolean) => {
  const m = MESHES[shape] as { rotation3d?: number[]; render?: { mesh: object } };
  return {
    fxir: '1.0', id: 'explosion/sheet_wrap', style: 'realistic',
    taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
    duration: 4.5, seed: 1, phases: [{ name: 'impact', start: 0, end: 4.5 }], motion: { kind: 'none' },
    defaultElement: 'fire', elements: { fire: { gradients: {} } },
    ...(blend ? { materials: { fb: { nodes: [{ node: 'flipbook', blend: true }] } } } : {}),
    emitters: [{
      id: 'sheet', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1, lifetime: 5, speed: 0,
      size: shape === 'ring' ? 1.5 : 3, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }],
      textureSheet: { cols: N, rows: N, mode: 'fps', fps: FPS },
      ...(m.rotation3d ? { rotation3d: m.rotation3d } : {}),
      render: {
        mode: m.render ? 'mesh' : 'billboard', texture: { file: 'textures/flipbooks/test/wrap.png' }, blend: 'alpha', intensity: 1,
        ...(m.render ? { mesh: m.render.mesh, cull: 'none' } : {}),
        ...(blend ? { material: 'fb' } : {}),
      },
    }],
  };
};

/** sRGB byte <-> linear. */
const lin = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** Colours [r, g] of the pixels the particle covers (every tile has blue 128; the background is black), by count. */
function colours(png: Buffer): { total: number; byColour: [string, number][] } {
  const { data } = PNG.sync.read(png);
  const counts = new Map<string, number>();
  let total = 0;
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 2]! > 60) {
      const k = `${data[i]},${data[i + 1]}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
      total++;
    }
  return { total, byColour: [...counts].sort((a, b) => b[1] - a[1]) };
}

/** Share of covered pixels showing tile (col, row) within 6 levels of its colour (the rest: filtered tile edges). */
function share(png: Buffer, col: number, row: number): number {
  const { total, byColour } = colours(png);
  let n = 0;
  for (const [k, c] of byColour) {
    const [r, g] = k.split(',').map(Number) as [number, number];
    if (Math.abs(r - level(col)) <= 6 && Math.abs(g - level(row)) <= 6) n += c;
  }
  return total ? n / total : 0;
}

let root: string;
let runner: Runner;
const runs: Record<string, Buffer[]> = {};
const RENDERERS = ['webgl', 'webgpu'] as const;

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'fx-sheet-wrap-'));
  const dir = join(root, 'assets', 'textures', 'flipbooks', 'test');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'wrap.png'), atlasPng());
  writeFileSync(join(dir, 'wrap.png.provenance.json'), JSON.stringify({ source: 'generated in test', licence: 'CC0', tool: 'pngjs' }));
  runner = await createRunner();
  for (const shape of Object.keys(MESHES) as Shape[])
    for (const blend of [false, true])
      for (const renderer of RENDERERS) {
        const p = join(root, `wrap-${shape}-${blend}.fx.json`);
        writeFileSync(p, JSON.stringify(fx(shape, blend)));
        const opts = { fxPath: p, seed: 1, assetRoot: join(root, 'assets'), background: '#000000', renderer, video: { fps: 2 * FPS } };
        runs[`${shape}/${blend}/${renderer}`] = (await runner.run(opts)).frames;
      }
}, 600_000);

afterAll(async () => {
  await runner?.close();
  rmSync(root, { recursive: true, force: true });
});

describe('flipbook on an 8x8 atlas across the row wrap (web)', () => {
  for (const shape of Object.keys(MESHES) as Shape[])
    for (const renderer of RENDERERS)
      it(`${shape} (${renderer}): mid-tile frame k + 0.5 shows tile k (col k % 8, row k / 8), also around the wraps`, () => {
        const frames = runs[`${shape}/false/${renderer}`]!;
        const bad: string[] = [];
        for (let i = 1; i < frames.length; i += 2) {
          const k = (i - 1) / 2;
          const s = share(frames[i]!, k % N, Math.floor(k / N));
          if (s < 0.95) bad.push(`index ${k}.5: tile ${k} on ${(100 * s).toFixed(1)}% (${JSON.stringify(colours(frames[i]!).byColour.slice(0, 3))})`);
        }
        expect(frames.length).toBeGreaterThanOrEqual(34);
        expect(bad).toEqual([]);
      });

  for (const shape of Object.keys(MESHES) as Shape[])
    for (const renderer of RENDERERS)
      it(`${shape} (${renderer}) with frame blend: across a wrap it mixes the row's last tile and the next row's first`, () => {
        const frames = runs[`${shape}/true/${renderer}`]!;
        // preview frames 15 and 31: indices ~7.4 and ~15.4 (tile 7 -> 8, tile 15 -> 16)
        for (const [i, row] of [[15, 0], [31, 1]] as const) {
          // the most common colour (the particle is one flat mix; filtered edges are a few pixels)
          const [r, g] = colours(frames[i]!).byColour[0]![0].split(',').map(Number) as [number, number];
          // the blend weight from green (row `row` -> row + 1), then red must be the same mix of column 7 -> column 0
          const w = (lin(g) - lin(level(row))) / (lin(level(row + 1)) - lin(level(row)));
          expect(w, `frame ${i}: green ${g} is not between row ${row} and row ${row + 1}`).toBeGreaterThan(0.2);
          expect(w).toBeLessThan(0.8);
          const red = (1 - w) * lin(level(7)) + w * lin(level(0));
          expect(Math.abs(lin(r) - red), `frame ${i}: red ${r} for weight ${w.toFixed(2)}`).toBeLessThan(0.03);
        }
      });
});
