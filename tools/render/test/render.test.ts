import { beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PNG } from 'pngjs';
import { compareFrames, judge, DEFAULT_BG } from '../../parity/src/compare';
import { renderFrames } from '../src/render';
import { writeOutputs } from '../src/output';

// The stage 0 orb, frozen as a fixture when T16 redrew the real effect: these tests pin the harness, not the look.
const fxPath = resolve(__dirname, '../../../spec/test/fixtures/orb-stage0.json');
let s1a: Buffer[];
let s1b: Buffer[];
let s2: Buffer[];

beforeAll(async () => {
  s1a = await renderFrames({ fxPath, element: 'fire', seed: 1 });
  s1b = await renderFrames({ fxPath, element: 'fire', seed: 1 });
  s2 = await renderFrames({ fxPath, element: 'fire', seed: 2 });
}, 180_000);

describe('headless render', () => {
  it('renders 12 frames of 512x512', () => {
    expect(s1a).toHaveLength(12);
    for (const f of s1a) {
      const p = PNG.sync.read(f);
      expect([p.width, p.height]).toEqual([512, 512]);
    }
  });

  it('same seed twice -> identical bytes for every frame', () => {
    s1a.forEach((f, i) => expect(f.equals(s1b[i]!), `frame ${i}`).toBe(true));
  });

  it('seed 1 vs seed 2 -> at least one frame differs (negative control)', () => {
    expect(s1a.some((f, i) => !f.equals(s2[i]!))).toBe(true);
  });

  it('frame 0 is not all background', () => {
    const { data } = PNG.sync.read(s1a[0]!);
    const bg = [0x10, 0x10, 0x14];
    let bright = false;
    for (let i = 0; i < data.length && !bright; i += 4) {
      for (let c = 0; c < 3; c++) if (data[i + c]! - bg[c]! > 30) bright = true;
    }
    expect(bright).toBe(true);
  });

  it('output dir with spaces and Cyrillic works', () => {
    const root = mkdtempSync(join(tmpdir(), 'тест dir '));
    try {
      const dir = join(root, 'вывод файлов');
      writeOutputs(dir, s1a);
      for (const f of ['frame_00.png', 'frame_11.png', 'sheet.png', 'anim.gif']) expect(existsSync(join(dir, f))).toBe(true);
      const sheet = PNG.sync.read(readFileSync(join(dir, 'sheet.png')));
      expect([sheet.width, sheet.height]).toEqual([4 * 512 + 3, 3 * 512 + 2]);
      expect(readFileSync(join(dir, 'anim.gif')).subarray(0, 6).toString()).toBe('GIF89a');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('headless render on WebGPURenderer (WebGL2 backend)', () => {
  let g1a: Buffer[];
  let g1b: Buffer[];
  let g2: Buffer[];
  beforeAll(async () => {
    g1a = await renderFrames({ fxPath, element: 'fire', seed: 1, renderer: 'webgpu' });
    g1b = await renderFrames({ fxPath, element: 'fire', seed: 1, renderer: 'webgpu' });
    g2 = await renderFrames({ fxPath, element: 'fire', seed: 2, renderer: 'webgpu' });
  }, 180_000);

  it('stage 0 orb renders identical bytes twice and differs for seed 2', () => {
    expect(g1a).toHaveLength(12);
    g1a.forEach((f, i) => expect(f.equals(g1b[i]!), `frame ${i}`).toBe(true));
    expect(g1a.some((f, i) => !f.equals(g2[i]!))).toBe(true);
  });

  it('orb passes parity against the WebGLRenderer reference on every frame (guess thresholds)', () => {
    // The WebGPU run sets up and renders off the seeded stream (harness `seeded`), so its particles draw the same
    // random numbers as the reference; before that, frames 7–10 failed.
    g1a.forEach((f, i) => {
      const m = compareFrames(PNG.sync.read(f), PNG.sync.read(s1a[i]!), DEFAULT_BG);
      expect(judge(m), `frame ${i}`).toEqual([]);
    });
  });

  it('frame 6 is not all background (the effect is drawn)', () => {
    const { data } = PNG.sync.read(g1a[6]!);
    let bright = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i]! - 0x10 > 30) bright++;
    expect(bright).toBeGreaterThan(100);
  });
});
