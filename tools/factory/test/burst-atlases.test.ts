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
const NAMES = ['fireball_burst', 'smoke_plume', 'debris_burst', 'smoke_billow', 'smoke_wisp', 'dust_kick', 'smoke_column_a', 'smoke_column_b'] as const;
/** Smoke v2: built to fix the critic's recurring smoke faults (cauliflower puffs, flat unlit smoke, dark scribbles, hard holes). */
const SMOKE_V2 = ['smoke_billow', 'smoke_wisp', 'dust_kick', 'smoke_column_a', 'smoke_column_b'] as const;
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

type Cell = { lum: Float32Array; a: Float32Array; size: number };
/** One frame of an atlas: luma (0..1, linear) and alpha (0..1). */
export function cellOf(img: Img, grid: number, f: number): Cell {
  const size = img.width / grid, ox = (f % grid) * size, oy = Math.floor(f / grid) * size;
  const lum = new Float32Array(size * size), a = new Float32Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = ((oy + y) * img.width + ox + x) * 4;
      lum[y * size + x] = (img.data[i]! / 255) ** 2.2;
      a[y * size + x] = img.data[i + 3]! / 255;
    }
  return { lum, a, size };
}

/** Mean luma of the upper half of the visible mass minus the lower half (by the median row): > 0 when lit from the top. */
export function topLight(c: Cell): number {
  const rows: number[] = [];
  for (let i = 0; i < c.a.length; i++) if (c.a[i]! > 0.3) rows.push(Math.floor(i / c.size));
  if (rows.length < 20) return 0;
  const mid = rows.slice().sort((p, q) => p - q)[rows.length >> 1]!;
  let t = 0, nt = 0, b = 0, nb = 0;
  for (let i = 0; i < c.a.length; i++) {
    if (c.a[i]! <= 0.3) continue;
    if (Math.floor(i / c.size) < mid) [t, nt] = [t + c.lum[i]!, nt + 1];
    else [b, nb] = [b + c.lum[i]!, nb + 1];
  }
  return t / Math.max(nt, 1) - b / Math.max(nb, 1);
}

/** Fine luma detail inside the mass (dark scribbles): mean |luma - mean of its 3x3| over well-covered pixels. */
export function scribble(c: Cell): number {
  let s = 0, n = 0;
  const w = c.size;
  for (let y = 1; y < w - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      let m = 0, ok = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * w + x + dx; if (c.a[j]! < 0.5) ok = false; m += c.lum[j]!; }
      if (!ok) continue;
      s += Math.abs(c.lum[y * w + x]! - m / 9);
      n++;
    }
  return n ? s / n : 0;
}

/** Hard alpha edges (cut-outs, hard holes): the 99.9th percentile of the alpha step between neighbouring pixels. */
export function alphaStep(c: Cell): number {
  const d: number[] = [];
  const w = c.size;
  for (let y = 0; y < w - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const v = c.a[y * w + x]!, r = c.a[y * w + x + 1]!, b = c.a[(y + 1) * w + x]!;
      if (v + r + b > 0) d.push(Math.max(Math.abs(v - r), Math.abs(v - b)));
    }
  if (!d.length) return 0;
  d.sort((p, q) => p - q);
  return d[Math.floor(d.length * 0.999)]!;
}

/** Roundness of the silhouette (alpha > 0.3): the coefficient of variation of the boundary radius from the centroid.
 * A disc gives ~0; lobed, irregular masses give more. Also returns width / height of the silhouette. */
export function shape(c: Cell): { wobble: number; aspect: number } {
  const w = c.size;
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < w && c.a[y * w + x]! > 0.3;
  let cx = 0, cy = 0, n = 0, x0 = w, x1 = 0, y0 = w, y1 = 0;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (on(x, y)) { cx += x; cy += y; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (n < 20) return { wobble: 0, aspect: 1 };
  cx /= n; cy /= n;
  const r: number[] = [];
  for (let y = 0; y < w; y++)
    for (let x = 0; x < w; x++)
      if (on(x, y) && (!on(x + 1, y) || !on(x - 1, y) || !on(x, y + 1) || !on(x, y - 1))) r.push(Math.hypot(x - cx, y - cy));
  const mean = r.reduce((p, q) => p + q, 0) / r.length;
  const sd = Math.sqrt(r.reduce((p, q) => p + (q - mean) ** 2, 0) / r.length);
  return { wobble: sd / mean, aspect: (x1 - x0 + 1) / (y1 - y0 + 1) };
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

describe('smoke v2 metrics catch the critic faults (negative controls)', () => {
  const C = 64;
  const disc = (x: number, y: number) => (x - 32) ** 2 + (y - 32) ** 2 < 20 ** 2;
  const cell = (lum: (x: number, y: number) => number, a: (x: number, y: number) => number): Cell => {
    const L = new Float32Array(C * C), A = new Float32Array(C * C);
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) [L[y * C + x], A[y * C + x]] = [lum(x, y), a(x, y)];
    return { lum: L, a: A, size: C };
  };
  it('a flat (unlit) puff has no top light; a lit one has', () => {
    expect(topLight(cell(() => 0.5, (x, y) => (disc(x, y) ? 1 : 0)))).toBeCloseTo(0, 5);
    expect(topLight(cell((_, y) => 1 - y / C, (x, y) => (disc(x, y) ? 1 : 0)))).toBeGreaterThan(0.2);
  });
  it('scribbled noise in the luma scores high; smooth luma scores ~0', () => {
    const hash = (x: number, y: number) => ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;
    expect(scribble(cell((x, y) => 0.5 + 0.4 * (hash(x, y) - 0.5), (x, y) => (disc(x, y) ? 1 : 0)))).toBeGreaterThan(0.05);
    expect(scribble(cell((_, y) => y / C, (x, y) => (disc(x, y) ? 1 : 0)))).toBeLessThan(0.001);
  });
  it('a hard cut-out disc has a full alpha step; a soft gaussian does not', () => {
    expect(alphaStep(cell(() => 0.5, (x, y) => (disc(x, y) ? 1 : 0)))).toBe(1);
    expect(alphaStep(cell(() => 0.5, (x, y) => Math.exp(-((x - 32) ** 2 + (y - 32) ** 2) / 150)))).toBeLessThan(0.1);
  });
  it('a round disc has ~0 wobble and aspect 1', () => {
    const s = shape(cell(() => 0.5, (x, y) => (disc(x, y) ? 1 : 0)));
    expect(s.wobble).toBeLessThan(0.05);
    expect(s.aspect).toBeCloseTo(1, 1);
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

// Thresholds are guesses picked from the metric on the negative controls and the old smoke_plume; none is an owner target.
describe('smoke v2 atlases fix the critic smoke faults', () => {
  const frames = [12, 20, 28, 36, 44];
  for (const name of SMOKE_V2) {
    const img = () => load(name);
    it(`${name}: lit from the top in every mid frame (top half brighter than the underside)`, () => {
      const im = img();
      for (const f of frames) expect(topLight(cellOf(im, GRID, f)), `frame ${f}`).toBeGreaterThan(0.08);
    });
    it(`${name}: no dark scribble detail in the luma, and no hard alpha edges or holes`, () => {
      const im = img();
      for (const f of frames) {
        const c = cellOf(im, GRID, f);
        expect(scribble(c), `frame ${f}`).toBeLessThan(0.006);
        expect(alphaStep(c), `frame ${f}`).toBeLessThan(0.2);
      }
    });
  }
  it('smoke_billow: irregular lobed silhouette, not a round puff, and it grows then dissipates', () => {
    const im = load('smoke_billow');
    for (const f of [20, 28, 36]) expect(shape(cellOf(im, GRID, f)).wobble, `frame ${f}`).toBeGreaterThan(0.1);
    const s = frameStats(im, GRID);
    const peakAt = s.findIndex((x) => x.cover === Math.max(...s.map((y) => y.cover)));
    expect(peakAt).toBeGreaterThan(10);
    expect(peakAt).toBeLessThan(56);
  });
  for (const name of ['smoke_column_a', 'smoke_column_b'] as const)
    it(`${name}: a lobed column, taller than wide, that fills more of the cell than the old plume (peak cover > 1.15x)`, () => {
      const im = load(name), old = frameStats(load('smoke_plume'), GRID);
      for (const f of [28, 36, 44]) {
        const s = shape(cellOf(im, GRID, f));
        if (f >= 36) expect(s.wobble, `frame ${f}`).toBeGreaterThan(0.1); // the young column is compact; its lobes show later
        expect(s.aspect, `frame ${f}`).toBeLessThan(0.9);
      }
      const peak = (st: { cover: number }[]) => Math.max(...st.map((x) => x.cover));
      expect(peak(frameStats(im, GRID))).toBeGreaterThan(peak(old) * 1.15);
    });
  it('smoke_wisp: a long thin jet along +x (much wider than tall)', () => {
    const im = load('smoke_wisp');
    for (const f of [12, 20, 28]) expect(shape(cellOf(im, GRID, f)).aspect, `frame ${f}`).toBeGreaterThan(2);
  });
  it('dust_kick: low and wide, and it spreads sideways over the clip', () => {
    const im = load('dust_kick');
    const asp = [6, 20, 36].map((f) => shape(cellOf(im, GRID, f)).aspect);
    for (const a of asp.slice(1)) expect(a).toBeGreaterThan(2);
    expect(asp[2]!).toBeGreaterThan(asp[0]!);
  });
  it('the old smoke_plume fails the scribble or top-light bar somewhere (the metrics see the old fault)', () => {
    const im = load('smoke_plume');
    const bad = frames.some((f) => { const c = cellOf(im, GRID, f); return scribble(c) >= 0.006 || topLight(c) <= 0.08 || alphaStep(c) >= 0.2; });
    expect(bad).toBe(true);
  });
});
