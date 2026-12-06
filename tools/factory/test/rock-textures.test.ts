// Procedural rock chips and grit (tools/textures/procedural/rock_chips.py): present with procedural provenance, used by
// an effect (so publish copies them to both runtimes), neutral grey (the effect's colour keys give the hue), with real
// alpha, and an atlas of distinct, angular chips. The checks run on synthetic negatives too, so they can fail.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '../../..');
const DIR = 'textures/procedural';
const NAMES = ['rock_chips', 'rock_grit'] as const;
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

/** Shares of fully transparent and of solid (alpha >= 250) pixels. */
export function alphaShares(img: Img): { clear: number; solid: number } {
  let clear = 0, solid = 0;
  const n = img.width * img.height;
  for (let i = 3; i < img.data.length; i += 4) {
    if (img.data[i]! === 0) clear++;
    if (img.data[i]! >= 250) solid++;
  }
  return { clear: clear / n, solid: solid / n };
}

type Cell = { alpha: number[]; luma: number[] };
export function cells(img: Img, cols: number, rows: number): Cell[] {
  const cw = img.width / cols, ch = img.height / rows;
  const out: Cell[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const alpha: number[] = [], luma: number[] = [];
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const i = ((r * ch + y) * img.width + c * cw + x) * 4;
          alpha.push(img.data[i + 3]! / 255);
          luma.push(img.data[i]! / 255);
        }
      out.push({ alpha, luma });
    }
  return out;
}

/** Smallest mean |alpha difference| over all pairs of cells: 0 when two frames are the same. */
export function minPairDiff(cs: Cell[]): number {
  let m = Infinity;
  for (let i = 0; i < cs.length; i++)
    for (let j = i + 1; j < cs.length; j++) {
      let d = 0;
      for (let k = 0; k < cs[i]!.alpha.length; k++) d += Math.abs(cs[i]!.alpha[k]! - cs[j]!.alpha[k]!);
      m = Math.min(m, d / cs[i]!.alpha.length);
    }
  return m;
}

/** Std-dev of luma inside the chip (alpha > 0.9): facet shading, not a flat fill. */
export function innerShading(c: Cell): number {
  const v = c.luma.filter((_, k) => c.alpha[k]! > 0.9);
  if (v.length === 0) return 0;
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  return Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
}

/** Max / min extent of the silhouette from its centroid over 32 directions: ~1 for a round dot. */
export function irregularity(c: Cell, size: number): number {
  let sx = 0, sy = 0, n = 0;
  c.alpha.forEach((a, k) => { if (a > 0.5) { sx += k % size; sy += Math.floor(k / size); n++; } });
  if (n === 0) return 1;
  const [cx, cy] = [sx / n, sy / n];
  const ext: number[] = [];
  for (let d = 0; d < 32; d++) {
    const a = (2 * Math.PI * d) / 32;
    let r = 0;
    for (let t = 0; t < size; t += 0.5) {
      const x = Math.round(cx + t * Math.cos(a)), y = Math.round(cy + t * Math.sin(a));
      if (x < 0 || y < 0 || x >= size || y >= size || c.alpha[y * size + x]! <= 0.5) break;
      r = t;
    }
    ext.push(r);
  }
  return Math.max(...ext) / Math.max(1, Math.min(...ext));
}

const synth = (w: number, h: number, px: (x: number, y: number) => [number, number, number, number]): Img => {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(px(x, y), (y * w + x) * 4);
  return { width: w, height: h, data };
};
/** A 4x4 atlas of one identical round dot per cell, flat grey: everything the chips must not be. */
const dotAtlas = synth(512, 512, (x, y) => ((x % 128) - 64) ** 2 + ((y % 128) - 64) ** 2 < 45 ** 2 ? [160, 160, 160, 255] : [0, 0, 0, 0]);

describe('rock textures: the checks catch bad textures (negative controls)', () => {
  it('a duplicated, flat, round-dot atlas fails distinctness, shading and angularity', () => {
    const cs = cells(dotAtlas, 4, 4);
    expect(minPairDiff(cs)).toBe(0);
    expect(innerShading(cs[0]!)).toBeLessThan(1e-6);
    expect(irregularity(cs[0]!, 128)).toBeLessThan(1.15);
  });
  it('a tinted or opaque image fails neutrality and alpha', () => {
    const tinted = synth(8, 8, () => [200, 150, 120, 255]);
    expect(maxChroma(tinted)).toBeGreaterThan(2);
    expect(alphaShares(tinted).clear).toBe(0);
  });
});

describe('rock textures', () => {
  const effects = (readdirSync(join(root, 'effects'), { recursive: true }) as string[]).filter((f) => f.endsWith('.fx.json')).map((f) => readFileSync(join(root, 'effects', f), 'utf8'));

  for (const name of NAMES) {
    const file = `${DIR}/${name}.png`;
    it(`${name}: exists with procedural provenance (script, seed), no AI`, () => {
      expect(existsSync(join(root, file))).toBe(true);
      const p = JSON.parse(readFileSync(join(root, `${file}.provenance.json`), 'utf8'));
      expect(p.procedural).toBe(true);
      expect(p.ai_generated).toBe(false);
      expect(p.generator.script).toBe('tools/textures/procedural/rock_chips.py');
      expect(existsSync(join(root, p.generator.script))).toBe(true);
      expect(Number.isInteger(p.seed)).toBe(true);
      expect(p.output_licence).toBe('CC0-1.0');
    });
    it(`${name}: registered: an effect uses it, so publish ships it to web and Unity`, () => {
      expect(effects.some((t) => t.includes(`"${file}"`))).toBe(true);
    });
    it(`${name}: neutral grey (no hue) with real alpha`, () => {
      const img = load(name);
      expect(maxChroma(img)).toBeLessThanOrEqual(2);
      const a = alphaShares(img);
      expect(a.clear).toBeGreaterThan(0.2);
      expect(a.solid).toBeGreaterThan(0.005);
    });
  }

  it('rock_chips: 16 distinct, shaded, angular chips in a 4x4 atlas', () => {
    const img = load('rock_chips');
    const p = JSON.parse(readFileSync(join(root, DIR, 'rock_chips.png.provenance.json'), 'utf8'));
    expect(p.atlas).toMatchObject({ cols: 4, rows: 4, frames: 16 });
    const cs = cells(img, 4, 4);
    const size = img.width / 4;
    expect(minPairDiff(cs)).toBeGreaterThan(0.05);
    for (const [i, c] of cs.entries()) {
      expect(c.alpha.filter((a) => a > 0.5).length / c.alpha.length, `cell ${i} coverage (not empty; thin shards are fine)`).toBeGreaterThan(0.02);
      expect(innerShading(c), `cell ${i} shading`).toBeGreaterThan(0.06);
      expect(irregularity(c, size), `cell ${i} angular, not a dot`).toBeGreaterThan(1.3);
    }
  });
});
