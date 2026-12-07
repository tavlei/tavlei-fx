import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { PNG } from 'pngjs';
import { compareAggregate, judgeAggregate, type AggregateThresholds } from '../../../parity/src/compare';
import type { CheckResult } from '../records';
import { framesIn, nonBg, readPng } from './png';

/**
 * Rule for stochastic loops (weather, ash, snow, rain): flakes are placed at random, so two frames one period apart
 * never match cell by cell and gridIou stays low even when the loop has no pop. All numbers are guesses (Claude,
 * 07.12), not set by the owner.
 * - loopGridIouMax: a loop counts as stochastic when the median gridIou of consecutive in-loop frames is below this
 *   (its own frames do not hold their layout either).
 * - ratioMax: the seam difference may be at most ratioMax x the median in-loop frame-to-frame difference...
 * - floor: ...plus this absolute slack, so a nearly static loop (median ~0) does not fail on noise.
 * - grid: cells per side of the coarse spatial density grid.
 * - minPairs: fewer in-loop frame pairs than this: no median, the structured rule alone decides.
 */
export type StochasticSeamRules = { loopGridIouMax: number; ratioMax: number; floor: number; grid: number; minPairs: number };
export type SeamRules = AggregateThresholds & { stochastic?: StochasticSeamRules };

/** Density differences of two frames, each 0..1 (0 = same). */
export type DensityDiff = {
  /** 1 - min/max of the drawn-pixel coverage. */
  coverage: number;
  /** Total variation distance of the brightness histograms (16 bins) of the drawn pixels. */
  value: number;
  /** 1 - soft IoU of the normalised drawn-pixel density on a coarse grid (where the drawn area sits, not how much). */
  spatial: number;
};
const KEYS = ['coverage', 'value', 'spatial'] as const;
const VALUE_BINS = 16; // guess

/** Drawn pixels = differ from bg by more than `delta` in a channel (no blur: small flakes count). */
export function densityDiff(a: PNG, b: PNG, bg: string, delta: number, grid: number): DensityDiff {
  const one = (p: PNG) => {
    const m = nonBg(p, bg, delta);
    const cells = new Float64Array(grid * grid), hist = new Float64Array(VALUE_BINS);
    let n = 0;
    for (let i = 0; i < m.length; i++) {
      if (!m[i]) continue;
      n++;
      const x = i % p.width, y = (i / p.width) | 0;
      cells[Math.floor((y * grid) / p.height) * grid + Math.floor((x * grid) / p.width)]!++;
      const v = Math.max(p.data[i * 4]!, p.data[i * 4 + 1]!, p.data[i * 4 + 2]!);
      hist[Math.min(VALUE_BINS - 1, Math.floor((v * VALUE_BINS) / 256))]!++;
    }
    return { n, cells, hist };
  };
  const A = one(a), B = one(b);
  if (A.n === 0 && B.n === 0) return { coverage: 0, value: 0, spatial: 0 };
  if (A.n === 0 || B.n === 0) return { coverage: 1, value: 1, spatial: 1 };
  let tv = 0, mn = 0, mx = 0;
  for (let i = 0; i < VALUE_BINS; i++) tv += Math.abs(A.hist[i]! / A.n - B.hist[i]! / B.n);
  for (let i = 0; i < A.cells.length; i++) {
    const p = A.cells[i]! / A.n, q = B.cells[i]! / B.n;
    mn += Math.min(p, q);
    mx += Math.max(p, q);
  }
  return { coverage: 1 - Math.min(A.n, B.n) / Math.max(A.n, B.n), value: tv / 2, spatial: 1 - mn / mx };
}

const median = (xs: number[]): number => {
  const s = [...xs].sort((x, y) => x - y), h = s.length >> 1;
  return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2;
};

/** Main-render frames that sit inside the loop phase (frame time = duration * (i + 0.5) / frames, spec/render-rig.json). */
function loopFrames(dir: string, fx: SeamFx): string[] {
  const loop = fx.phases?.find((p) => p.name === 'loop');
  const files = framesIn(dir);
  if (!loop || !fx.duration) return [];
  return files.filter((_, i) => {
    const t = (fx.duration! * (i + 0.5)) / files.length;
    return t >= loop.start && t < loop.end;
  });
}

export type SeamFx = { taxonomy: { lifecycle: string }; duration?: number; phases?: { name: string; start: number; end: number }[] };

/**
 * Loop seam: two frames one period apart (seam/a.png, seam/b.png) must look alike.
 * Structured loops (auras, flames): aggregate metrics against fixed guess thresholds, as before.
 * Stochastic loops (in-loop frames do not hold their layout, see StochasticSeamRules): no pop at the seam, i.e. the
 * seam's coverage / brightness-histogram / coarse-density differences are each within ratioMax x the median in-loop
 * frame-to-frame difference + floor. The stochastic rule only applies when the structured one fails.
 */
export function checkSeam(dir: string, fx: SeamFx, t: SeamRules, bg: string, delta = 25): CheckResult {
  const lifecycle = fx.taxonomy.lifecycle;
  if (lifecycle !== 'loop' && lifecycle !== 'compound') return { name: 'seam', status: 'n/a', detail: `${lifecycle} has no loop seam` };
  const a = join(dir, 'seam/a.png'), b = join(dir, 'seam/b.png');
  if (!existsSync(a) || !existsSync(b)) return { name: 'seam', status: 'fail', detail: 'no seam/a.png and seam/b.png. What to do: render with npm run render:all -- --engine web --checks' };
  const pa = readPng(a), pb = readPng(b);
  const m = compareAggregate(pa, pb, bg);
  const f = judgeAggregate(m, t);
  const agg = `gridIou ${m.gridIou.toFixed(3)}, coverageRatio ${m.coverageRatio.toFixed(3)}, histDistance ${m.histDistance.toFixed(3)}`;
  if (!f.length) return { name: 'seam', status: 'pass', detail: agg };
  const fail: CheckResult = { name: 'seam', status: 'fail', detail: `loop frames one period apart differ (guess thresholds): ${f.join(', ')}` };
  const s = t.stochastic;
  if (!s) return fail;
  const frames = loopFrames(dir, fx).map((n) => readPng(join(dir, n)));
  if (frames.length - 1 < s.minPairs) return fail;
  const pairs = frames.slice(1).map((p, i) => [frames[i]!, p] as const);
  const loopIou = median(pairs.map(([x, y]) => compareAggregate(x, y, bg).gridIou));
  if (loopIou >= s.loopGridIouMax) return { ...fail, detail: `${fail.detail}; structured loop (in-loop median gridIou ${loopIou.toFixed(3)} >= ${s.loopGridIouMax})` };
  const seam = densityDiff(pa, pb, bg, delta, s.grid);
  const inLoop = pairs.map(([x, y]) => densityDiff(x, y, bg, delta, s.grid));
  const parts: string[] = [], bad: string[] = [];
  for (const k of KEYS) {
    const med = median(inLoop.map((d) => d[k])), lim = s.ratioMax * med + s.floor;
    parts.push(`${k} ${seam[k].toFixed(3)} (in-loop median ${med.toFixed(3)}, limit ${lim.toFixed(3)})`);
    if (seam[k] > lim) bad.push(k);
  }
  const head = `stochastic loop (in-loop median gridIou ${loopIou.toFixed(3)} < ${s.loopGridIouMax}; guess thresholds): `;
  return bad.length
    ? { name: 'seam', status: 'fail', detail: `${head}density pops at the seam in ${bad.join(', ')}: ${parts.join(', ')}; ${agg}` }
    : { name: 'seam', status: 'pass', detail: `${head}${parts.join(', ')}; ${agg}` };
}

