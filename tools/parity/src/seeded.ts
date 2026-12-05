import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
import { compareEvents, COVERAGE_FLOOR, DEFAULT_BG, frameFiles, makeMask, thresholds, type Thresholds } from "./compare";

/**
 * Seeded parity (random emitters). The engines draw different random numbers (Shuriken's generator is internal to
 * Unity), so one seed never lines up particle for particle. Each engine renders the same seeds 1..N; per frame we
 * compare the mean mask over the seeds: P(x) = fraction of seeds whose mask covers pixel x. A deterministic adapter
 * bug (wrong size, offset, colour, timing) moves every seed the same way, so it moves the mean too; random scatter
 * averages out.
 */
export type SeededMetrics = {
  /** Soft IoU of the two mean masks (blurred, MEAN_BLUR): sum min(Pw, Pu) / sum max(Pw, Pu). 1 = same distribution. */
  meanIou: number;
  /** min/max of the expected drawn area (sum of P). 1 = same amount drawn on average. */
  areaRatio: number;
  /** Distance of the P-weighted centroids, px. */
  centroidPx: number;
  /** Distance of the mean colours of the drawn pixels over all seeds (RGB 0..255). */
  colorDelta: number;
  /** Mean mask coverage (fraction of pixels) in web and unity. */
  coverage: [number, number];
  /** Set when exactly one engine drew (almost) nothing on average. */
  emptyIn?: "web" | "unity";
};

export const SEED_DIR = /^seed-(\d+)$/;

/** `seed-<n>` subdirs of a dir that hold frames, by seed number. */
export function seedDirs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && SEED_DIR.test(e.name) && existsSync(join(dir, e.name, "frame_00.png")))
    .map((e) => e.name)
    .sort((a, b) => Number(SEED_DIR.exec(a)![1]) - Number(SEED_DIR.exec(b)![1]));
}

type MeanMask = { w: number; h: number; p: Float64Array; rgb: [number, number, number]; n: number };

/** Mean mask and mean colour of one frame over several seeds' images. */
export function meanMask(frames: PNG[], bg: string = DEFAULT_BG): MeanMask {
  const { width: w, height: h } = frames[0]!;
  const p = new Float64Array(w * h);
  let n = 0, r = 0, g = 0, b = 0;
  for (const f of frames) {
    if (f.width !== w || f.height !== h) throw new Error("frame sizes differ");
    const m = makeMask(f, bg);
    for (let i = 0; i < m.length; i++)
      if (m[i]) {
        p[i]! += 1 / frames.length;
        n++;
        r += f.data[i * 4]!; g += f.data[i * 4 + 1]!; b += f.data[i * 4 + 2]!;
      }
  }
  return { w, h, p, rgb: n ? [r / n, g / n, b / n] : [0, 0, 0], n };
}

/**
 * Radius of the box blur (applied twice, about a Gaussian) of the mean masks before meanIou, as a fraction of the
 * frame width (guess: 1/32, 16 px of a 512 px frame). A few seeds of sparse sparks leave a speckled mean mask;
 * without the blur the speckle alone drops meanIou to ~0.3 for the same effect. Area and centroid use the raw mean.
 */
export const MEAN_BLUR = 1 / 32;

function boxBlur(src: Float64Array, w: number, h: number, r: number): Float64Array {
  const tmp = new Float64Array(w * h), out = new Float64Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += src[y * w + Math.min(w - 1, Math.max(0, x + k))]!;
      tmp[y * w + x] = s / n;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += tmp[Math.min(h - 1, Math.max(0, y + k)) * w + x]!;
      out[y * w + x] = s / n;
    }
  return out;
}

export function compareMeanMasks(a: MeanMask, b: MeanMask): SeededMetrics {
  if (a.w !== b.w || a.h !== b.h) throw new Error("frame sizes differ");
  const { w, h } = a;
  const r = Math.max(1, Math.round(w * MEAN_BLUR));
  const ba = boxBlur(boxBlur(a.p, w, h, r), w, h, r), bb = boxBlur(boxBlur(b.p, w, h, r), w, h, r);
  let mn = 0, mx = 0, sa = 0, sb = 0, ax = 0, ay = 0, bx = 0, by = 0;
  for (let i = 0; i < a.p.length; i++) {
    const pa = a.p[i]!, pb = b.p[i]!;
    mn += Math.min(ba[i]!, bb[i]!); mx += Math.max(ba[i]!, bb[i]!);
    sa += pa; sb += pb;
    const x = i % w, y = (i / w) | 0;
    ax += pa * x; ay += pa * y; bx += pb * x; by += pb * y;
  }
  const coverage: [number, number] = [sa / a.p.length, sb / b.p.length];
  const emptyA = coverage[0] < COVERAGE_FLOOR, emptyB = coverage[1] < COVERAGE_FLOOR;
  if (emptyA && emptyB) return { meanIou: 1, areaRatio: 1, centroidPx: 0, colorDelta: 0, coverage };
  if (emptyA || emptyB)
    return { meanIou: 0, areaRatio: 0, centroidPx: NaN, colorDelta: NaN, coverage, emptyIn: emptyA ? "web" : "unity" };
  return {
    meanIou: mn / mx,
    areaRatio: Math.min(sa, sb) / Math.max(sa, sb),
    centroidPx: Math.hypot(ax / sa - bx / sb, ay / sa - by / sb),
    colorDelta: Math.hypot(a.rgb[0] - b.rgb[0], a.rgb[1] - b.rgb[1], a.rgb[2] - b.rgb[2]),
    coverage,
  };
}

/**
 * One frame of a seeded comparison. `cross`: web seeds vs unity seeds. `mixed`: the same 2N renders split so that each
 * side holds half web, half unity (web odd + unity even vs web even + unity odd seeds). Both splits have N renders a
 * side, so they carry the same sampling noise; only `cross` also carries a difference between the engines. The verdict
 * asks how much worse `cross` is than `mixed` instead of comparing to a fixed number that sparse sparks would miss.
 */
export type SeededFrame = { cross: SeededMetrics; mixed: SeededMetrics };

export function compareSeedFrames(web: PNG[], unity: PNG[], bg: string = DEFAULT_BG): SeededFrame {
  if (web.length !== unity.length || web.length < 2) throw new Error("need the same number (>= 2) of seeds per engine");
  const even = (_: PNG, i: number) => i % 2 === 0, odd = (_: PNG, i: number) => i % 2 === 1;
  return {
    cross: compareMeanMasks(meanMask(web, bg), meanMask(unity, bg)),
    mixed: compareMeanMasks(
      meanMask([...web.filter(even), ...unity.filter(odd)], bg),
      meanMask([...web.filter(odd), ...unity.filter(even)], bg),
    ),
  };
}

/** Thresholds of the seeded verdict (thresholds.json `seeded`, plus the absolute colorDeltaMax). All guesses. */
export type SeededThresholds = {
  /** Shape gaps are judged only when both engines' mean coverage reaches this fraction (fainter frames are noise). */
  judgeCoverage: number;
  /** cross.meanIou may be this much (plus noiseScale x the noise) below mixed.meanIou. */
  iouMargin: number;
  /** cross.areaRatio may be this much (plus noiseScale x the noise) below mixed.areaRatio. */
  areaMargin: number;
  /**
   * Extra allowance per unit of noise: noise = 1 - mixed (how far the two noise halves already differ). Deterministic
   * frames (mixed ~ 1) get only the margin; sparse random frames get more.
   */
  noiseScale: number;
  /** cross.centroidPx may be this much above mixed.centroidPx. */
  centroidMarginPx: number;
  /** Mean colours over all seeds are stable: judged absolutely, the same limit as single renders. */
  colorDeltaMax: number;
};

/** One engine "drew nothing" only if the other drew at least this many times the coverage floor (guess). */
export const FAINT_FACTOR = 2;

export function seededThresholds(t: Thresholds = thresholds): SeededThresholds {
  if (!t.seeded) throw new Error("thresholds.json has no `seeded` section");
  const { judgeCoverage, iouMargin, areaMargin, noiseScale, centroidMarginPx } = t.seeded;
  return { judgeCoverage, iouMargin, areaMargin, noiseScale, centroidMarginPx, colorDeltaMax: t.colorDeltaMax };
}

/** Failure reasons for one frame of a seeded comparison; empty means pass. */
export function judgeSeeded(fr: SeededFrame, t: SeededThresholds = seededThresholds()): string[] {
  const { cross: m, mixed: x } = fr;
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  if (m.emptyIn) {
    const [e, o] = m.emptyIn === "web" ? [0, 1] : [1, 0];
    if (m.coverage[o]! < FAINT_FACTOR * COVERAGE_FLOOR) return []; // both faint: a speck either side of the floor
    return [`${m.emptyIn} drew nothing on average (mean coverage ${pct(m.coverage[e]!)} < floor ${COVERAGE_FLOOR * 100}%) while ${m.emptyIn === "web" ? "unity" : "web"} drew ${pct(m.coverage[o]!)}`];
  }
  const f: string[] = [];
  if (m.colorDelta > t.colorDeltaMax) f.push(`colorDelta ${m.colorDelta.toFixed(1)} > ${t.colorDeltaMax}`);
  if (Math.min(...m.coverage) < t.judgeCoverage) return f;
  const iouAllow = t.iouMargin + t.noiseScale * (1 - x.meanIou), areaAllow = t.areaMargin + t.noiseScale * (1 - x.areaRatio);
  if (m.meanIou < x.meanIou - iouAllow)
    f.push(`meanIou ${m.meanIou.toFixed(3)} < mixed ${x.meanIou.toFixed(3)} - ${iouAllow.toFixed(3)}`);
  if (m.areaRatio < x.areaRatio - areaAllow)
    f.push(`areaRatio ${m.areaRatio.toFixed(3)} < mixed ${x.areaRatio.toFixed(3)} - ${areaAllow.toFixed(3)}`);
  if (m.centroidPx > (Number.isFinite(x.centroidPx) ? x.centroidPx : 0) + t.centroidMarginPx)
    f.push(`centroidPx ${m.centroidPx.toFixed(1)} > mixed ${x.centroidPx.toFixed(1)} + ${t.centroidMarginPx}`);
  return f;
}

const read = (p: string) => PNG.sync.read(readFileSync(p));

/**
 * Compares two seeded variant dirs (each holds `seed-<n>/frame_NN.png`). Both engines must have the same seeds and
 * frames; events must match exactly for every seed (timing is not random).
 */
export function compareSeedDirs(
  webDir: string,
  unityDir: string,
  bg: string = DEFAULT_BG,
  t: SeededThresholds = seededThresholds(),
): { seeded: SeededFrame[]; seeds: number; pass: boolean; failures: string[] } {
  const failures: string[] = [];
  const ws = seedDirs(webDir), us = seedDirs(unityDir);
  if (ws.length !== us.length || ws.some((s, i) => s !== us[i]))
    failures.push(`seed sets differ: web ${ws.length} (${ws.join(",")}), unity ${us.length} (${us.join(",")})`);
  const seeds = ws.filter((s) => us.includes(s));
  if (seeds.length < 2) return { seeded: [], seeds: seeds.length, pass: false, failures: [...failures, "fewer than 2 common seeds"] };
  for (const s of seeds) {
    const we = join(webDir, s, "events.json"), ue = join(unityDir, s, "events.json");
    if (!existsSync(we) && !existsSync(ue)) continue;
    if (!existsSync(we) || !existsSync(ue)) failures.push(`${s}: events.json missing in ${existsSync(we) ? "unity" : "web"}`);
    else failures.push(...compareEvents(JSON.parse(readFileSync(we, "utf8")), JSON.parse(readFileSync(ue, "utf8"))).map((f) => `${s}: ${f}`));
  }
  const wf = frameFiles(join(webDir, seeds[0]!)), uf = frameFiles(join(unityDir, seeds[0]!));
  if (wf.length !== uf.length || wf.some((f, i) => f !== uf[i])) failures.push(`frame lists differ: web ${wf.length}, unity ${uf.length}`);
  const seeded: SeededFrame[] = [];
  for (const f of wf.filter((x) => uf.includes(x))) {
    const fr = compareSeedFrames(seeds.map((s) => read(join(webDir, s, f))), seeds.map((s) => read(join(unityDir, s, f))), bg);
    seeded.push(fr);
    for (const why of judgeSeeded(fr, t)) failures.push(`${f}: ${why}`);
  }
  if (seeded.length === 0) failures.push("no frames compared");
  return { seeded, seeds: seeds.length, pass: failures.length === 0, failures };
}
