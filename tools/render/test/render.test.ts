import { beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PNG } from 'pngjs';
import { renderFrames } from '../src/render';
import { writeOutputs } from '../src/output';

const fxPath = resolve(__dirname, '../../../effects/projectile/orb/toon.fx.json');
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
