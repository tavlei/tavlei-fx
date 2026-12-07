// Procedural volumetric burst flipbooks (tools/textures/procedural/burst_atlases.py): fireball, smoke plume, debris
// burst. Each is white/luma only (the material's ramp gives the hue), keeps a clear border in every cell (nothing is
// ever cut by the frame), plays once (the last frame is empty, the first is small), and is used by an effect so
// publish ships it. The checks run on synthetic negatives too, so they can fail.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '../../..');
const DIR = 'textures/procedural';
const NAMES = ['fireball_burst', 'smoke_plume', 'debris_burst'] as const;
const GRID = 8;
/** Clear border per cell, as a share of the cell size (the brief asked for at least 10 %). */
const PAD = 0.1;
type Img = { width: number; height: number; data: Uint8Array };
const load = (name: string): Img => PNG.sync.read(readFileSync(join(root, DIR, `${name}.png`)));

/** Largest |r-g|, |g-b|, |r-b| over pixels with some alpha. */
export function maxChroma(img: Img): number {
  let m = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    if (img.data[i + 3]! === 0) continue;
    const [r, g, b] = [img.data[i]!, img.data[i + 1]!, img.data[i + 2]!];
    m = Math.max(m, Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
  }
  return m;
}

/** Largest alpha (0..255) in the border band of any cell: 0 when every frame keeps its padding. */
export function borderAlpha(img: Img, grid: number, pad: number): number {
  const cw = img.width / grid, ch = img.height / grid;
  const bw = Math.floor(cw * pad), bh = Math.floor(ch * pad);
  let m = 0;
  for (let y = 0; y < img.height; y++)
    for (let x = 0; x < img.width; x++) {
      const cx = x % cw, cy = y % ch;
      if (cx >= bw && cx < cw - bw && cy >= bh && cy < ch - bh) continue;
      m = Math.max(m, img.data[(y * img.width + x) * 4 + 3]!);
    }
  return m;
}

/** Per frame: share of pixels with alpha > 0.1, and the mean of the brightest 1 % of visible pixels (0..1, linear). */
export function frameStats(img: Img, grid: number): { cover: number; hot: number }[] {
  const cw = img.width / grid, ch = img.height / grid;
  const out: { cover: number; hot: number }[] = [];
  for (let f = 0; f < grid * grid; f++) {
    const ox = (f % grid) * cw, oy = Math.floor(f / grid) * ch;
    const lum: number[] = [];
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        const i = ((oy + y) * img.width + ox + x) * 4;
        if (img.data[i + 3]! > 25) lum.push((img.data[i]! / 255) ** 2.2);
      }
    lum.sort((a, b) => b - a);
    const top = lum.slice(0, Math.max(1, Math.floor(lum.length / 100)));
    out.push({ cover: lum.length / (cw * ch), hot: lum.length ? top.reduce((a, b) => a + b, 0) / top.length : 0 });
  }
  return out;
}

const synth = (w: number, h: number, px: (x: number, y: number) => [number, number, number, number]): Img => {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(px(x, y), (y * w + x) * 4);
  return { width: w, height: h, data };
};

describe('burst atlases: the checks catch bad atlases (negative controls)', () => {
  it('a blob cut by the cell edge fails the padding check; a centred one passes', () => {
    const cut = synth(256, 256, (x, y) => ((x % 32) - 16) ** 2 + ((y % 32) - 4) ** 2 < 10 ** 2 ? [200, 200, 200, 255] : [0, 0, 0, 0]);
    const ok = synth(256, 256, (x, y) => ((x % 32) - 16) ** 2 + ((y % 32) - 16) ** 2 < 10 ** 2 ? [200, 200, 200, 255] : [0, 0, 0, 0]);
    expect(borderAlpha(cut, 8, PAD)).toBeGreaterThan(0);
    expect(borderAlpha(ok, 8, PAD)).toBe(0);
  });
  it('a tinted atlas fails the grey check', () => {
    expect(maxChroma(synth(8, 8, () => [255, 160, 60, 255]))).toBeGreaterThan(2);
  });
  it('a constant atlas has the same cover first and last (fails the one-shot shape)', () => {
    const s = frameStats(synth(64, 64, () => [128, 128, 128, 255]), 8);
    expect(s[0]!.cover).toBe(s[63]!.cover);
  });
});

describe('burst atlases', () => {
  const effects = (readdirSync(join(root, 'effects'), { recursive: true }) as string[])
    .filter((f) => f.endsWith('.fx.json'))
    .map((f) => readFileSync(join(root, 'effects', f), 'utf8'));

  for (const name of NAMES) {
    const file = `${DIR}/${name}.png`;
    it(`${name}: procedural provenance (script, seed, CC0, no AI) whose hash matches the file`, () => {
      const p = JSON.parse(readFileSync(join(root, `${file}.provenance.json`), 'utf8'));
      expect(p.procedural).toBe(true);
      expect(p.method).toBe('procedural');
      expect(p.ai_generated).toBe(false);
      expect(p.output_licence).toBe('CC0-1.0');
      expect(p.generator.script).toBe('tools/textures/procedural/burst_atlases.py');
      expect(existsSync(join(root, p.generator.script))).toBe(true);
      expect(Number.isInteger(p.seed)).toBe(true);
      expect(p.flipbook).toMatchObject({ cols: GRID, rows: GRID, frames: GRID * GRID, loop: false, alpha: 'straight' });
      expect(createHash('sha256').update(readFileSync(join(root, file))).digest('hex')).toBe(p.sha256);
    });
    it(`${name}: used by an effect, so publish ships it to web and Unity`, () => {
      expect(effects.some((t) => t.includes(`"${file}"`))).toBe(true);
    });
    it(`${name}: white/luma only, and every cell keeps a clear ${PAD * 100} % border (never cut by the frame)`, () => {
      const img = load(name);
      expect(img.width).toBe(img.height);
      expect(maxChroma(img)).toBe(0);
      expect(borderAlpha(img, GRID, PAD)).toBe(0);
    });
    it(`${name}: one-shot: starts small, grows, ends empty (no pop on death)`, () => {
      const s = frameStats(load(name), GRID);
      const peak = Math.max(...s.map((f) => f.cover));
      expect(s[0]!.cover).toBeGreaterThan(0);
      expect(s[0]!.cover).toBeLessThan(peak * 0.25);
      expect(s[63]!.cover).toBe(0);
    });
  }

  it('fireball_burst: white-hot early, cooled to soot late (the burst frames are the brightest)', () => {
    const s = frameStats(load('fireball_burst'), GRID);
    const early = Math.max(...s.slice(1, 12).map((f) => f.hot));
    const late = Math.max(...s.slice(44, 60).map((f) => f.hot));
    expect(early).toBeGreaterThan(0.8);
    expect(late).toBeLessThan(0.35);
  });

  it('smoke_plume and debris_burst stay darker than the fireball core', () => {
    const fire = Math.max(...frameStats(load('fireball_burst'), GRID).map((f) => f.hot));
    for (const n of ['smoke_plume', 'debris_burst'] as const)
      expect(Math.max(...frameStats(load(n), GRID).map((f) => f.hot))).toBeLessThan(fire);
  });
});
