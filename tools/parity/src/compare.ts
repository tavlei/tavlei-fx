import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";

export type FrameMetrics = {
  iou: number;
  colorDelta: number;
  centroidPx: number;
  /** Mask coverage (fraction of pixels) in web and unity. */
  coverage: [number, number];
  /** Set when exactly one engine drew (almost) nothing: that engine's name. Shape metrics are not meaningful then. */
  emptyIn?: "web" | "unity";
};
export type Thresholds = {
  status: string; iouMin: number; colorDeltaMax: number; centroidMaxPx: number;
  /** Seeded verdict (random emitters): seeds per engine and mean-mask limits. Guesses, see thresholds.json. */
  seeded?: { seeds: number; judgeCoverage: number; iouMargin: number; areaMargin: number; noiseScale: number; centroidMarginPx: number };
};

export const thresholds: Thresholds = JSON.parse(
  readFileSync(new URL("../thresholds.json", import.meta.url), "utf8"),
);

/**
 * A frame whose mask covers less than this fraction of the image counts as empty (guess, not a measured value:
 * 0.2% is about 500 px of a 512x512 frame, a speck smaller than one particle).
 */
export const COVERAGE_FLOOR = 0.002;

const MASK_MARGIN = 25;
const BLUR_RADIUS = 4; // 9x9 box

function parseHex(bg: string): [number, number, number] {
  const h = bg.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** Mask: max channel exceeds bg's max channel by > 25, then 9x9 box blur of the mask, thresholded at 0.5. */
export function makeMask(p: PNG, bg: string): Uint8Array {
  const { width: w, height: h, data } = p;
  const bgMax = Math.max(...parseHex(bg));
  const raw = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const m = Math.max(data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!);
    raw[i] = m - bgMax > MASK_MARGIN ? 1 : 0;
  }
  const tmp = new Float32Array(w * h);
  const out = new Uint8Array(w * h);
  const n = 2 * BLUR_RADIUS + 1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let k = -BLUR_RADIUS; k <= BLUR_RADIUS; k++) {
        const xx = x + k;
        if (xx >= 0 && xx < w) s += raw[y * w + xx]!;
      }
      tmp[y * w + x] = s / n;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let k = -BLUR_RADIUS; k <= BLUR_RADIUS; k++) {
        const yy = y + k;
        if (yy >= 0 && yy < h) s += tmp[yy * w + x]!;
      }
      out[y * w + x] = s / n >= 0.5 ? 1 : 0;
    }
  return out;
}

function stats(p: PNG, mask: Uint8Array) {
  let n = 0, r = 0, g = 0, b = 0, sx = 0, sy = 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    n++;
    r += p.data[i * 4]!; g += p.data[i * 4 + 1]!; b += p.data[i * 4 + 2]!;
    sx += i % p.width; sy += Math.floor(i / p.width);
  }
  return n === 0 ? null : { n, rgb: [r / n, g / n, b / n], cx: sx / n, cy: sy / n };
}

export function compareFrames(a: PNG, b: PNG, bg: string): FrameMetrics {
  if (a.width !== b.width || a.height !== b.height) throw new Error("frame sizes differ");
  const ma = makeMask(a, bg), mb = makeMask(b, bg);
  let inter = 0, union = 0, na = 0, nb = 0;
  for (let i = 0; i < ma.length; i++) {
    if (ma[i]) na++;
    if (mb[i]) nb++;
    if (ma[i] && mb[i]) inter++;
    if (ma[i] || mb[i]) union++;
  }
  const coverage: [number, number] = [na / ma.length, nb / ma.length];
  const emptyA = coverage[0] < COVERAGE_FLOOR, emptyB = coverage[1] < COVERAGE_FLOOR;
  // Both (almost) empty: nothing to compare, the shape metrics pass. One empty: a real difference, flagged by judge().
  if (emptyA && emptyB) return { iou: 1, colorDelta: 0, centroidPx: 0, coverage };
  if (emptyA || emptyB)
    return { iou: 0, colorDelta: NaN, centroidPx: NaN, coverage, emptyIn: emptyA ? "web" : "unity" };
  const sa = stats(a, ma)!, sb = stats(b, mb)!;
  return {
    iou: inter / union,
    colorDelta: Math.hypot(sa.rgb[0]! - sb.rgb[0]!, sa.rgb[1]! - sb.rgb[1]!, sa.rgb[2]! - sb.rgb[2]!),
    centroidPx: Math.hypot(sa.cx - sb.cx, sa.cy - sb.cy),
    coverage,
  };
}

export type AggregateMetrics = {
  /** Soft IoU of the per-cell mask coverage on a coarse grid (1 = same spatial distribution of drawn area). 0..1 */
  gridIou: number;
  /** min(coverage)/max(coverage) of the whole frame (1 = same amount drawn). 0..1; 1 when both are empty. */
  coverageRatio: number;
  /** Total variation distance of the colour histograms of the drawn pixels (0 = same colours). 0..1 */
  histDistance: number;
};

const GRID = 8; // cells per side (guess)
const HIST_LEVELS = 4; // bins per channel (guess)

/**
 * Aggregate comparison for stochastic effects. The engines draw different random numbers, so particles never line
 * up pixel for pixel; this compares where and how much was drawn and with which colours, not which pixel.
 * Both frames below the coverage floor: all 1 / 1 / 0 (pass). One empty: gridIou 0, coverageRatio 0, histDistance 1.
 */
export function compareAggregate(a: PNG, b: PNG, bg: string): AggregateMetrics {
  if (a.width !== b.width || a.height !== b.height) throw new Error("frame sizes differ");
  const { width: w, height: h } = a;
  const ma = makeMask(a, bg), mb = makeMask(b, bg);
  const cells = (m: Uint8Array) => {
    const c = new Float64Array(GRID * GRID);
    let n = 0;
    for (let i = 0; i < m.length; i++)
      if (m[i]) {
        n++;
        c[Math.floor(((i / w) | 0) * GRID / h) * GRID + Math.floor(((i % w) * GRID) / w)]!++;
      }
    return { c, n };
  };
  const hist = (p: PNG, m: Uint8Array, n: number) => {
    const bins = new Float64Array(HIST_LEVELS ** 3);
    const q = (v: number) => Math.min(HIST_LEVELS - 1, Math.floor((v * HIST_LEVELS) / 256));
    for (let i = 0; i < m.length; i++)
      if (m[i]) bins[(q(p.data[i * 4]!) * HIST_LEVELS + q(p.data[i * 4 + 1]!)) * HIST_LEVELS + q(p.data[i * 4 + 2]!)]! += 1 / n;
    return bins;
  };
  const A = cells(ma), B = cells(mb);
  const emptyA = A.n / ma.length < COVERAGE_FLOOR, emptyB = B.n / ma.length < COVERAGE_FLOOR;
  if (emptyA && emptyB) return { gridIou: 1, coverageRatio: 1, histDistance: 0 };
  if (emptyA || emptyB) return { gridIou: 0, coverageRatio: 0, histDistance: 1 };
  let mn = 0, mx = 0;
  for (let i = 0; i < A.c.length; i++) {
    mn += Math.min(A.c[i]!, B.c[i]!);
    mx += Math.max(A.c[i]!, B.c[i]!);
  }
  const ha = hist(a, ma, A.n), hb = hist(b, mb, B.n);
  let tv = 0;
  for (let i = 0; i < ha.length; i++) tv += Math.abs(ha[i]! - hb[i]!);
  return { gridIou: mn / mx, coverageRatio: Math.min(A.n, B.n) / Math.max(A.n, B.n), histDistance: tv / 2 };
}

export type AggregateThresholds = { gridIouMin: number; coverageRatioMin: number; histDistanceMax: number };

/**
 * Failure reasons of the aggregate metrics. There are no calibrated thresholds yet, so the judge passes them in;
 * with none given nothing is judged (thresholds.json is unchanged in this step).
 */
export function judgeAggregate(m: AggregateMetrics, t?: AggregateThresholds): string[] {
  if (!t) return [];
  const f: string[] = [];
  if (m.gridIou < t.gridIouMin) f.push(`gridIou ${m.gridIou.toFixed(3)} < ${t.gridIouMin}`);
  if (m.coverageRatio < t.coverageRatioMin) f.push(`coverageRatio ${m.coverageRatio.toFixed(3)} < ${t.coverageRatioMin}`);
  if (m.histDistance > t.histDistanceMax) f.push(`histDistance ${m.histDistance.toFixed(3)} > ${t.histDistanceMax}`);
  return f;
}

/** Failure reasons for one frame; empty means pass. */
export function judge(m: FrameMetrics, t: Thresholds = thresholds): string[] {
  if (m.emptyIn)
    return [`${m.emptyIn} drew nothing (coverage ${(m.coverage[m.emptyIn === "web" ? 0 : 1] * 100).toFixed(2)}% < floor ${COVERAGE_FLOOR * 100}%) while ${m.emptyIn === "web" ? "unity" : "web"} drew ${(m.coverage[m.emptyIn === "web" ? 1 : 0] * 100).toFixed(2)}%`];
  const f: string[] = [];
  if (m.iou < t.iouMin) f.push(`iou ${m.iou.toFixed(3)} < ${t.iouMin}`);
  if (m.colorDelta > t.colorDeltaMax) f.push(`colorDelta ${m.colorDelta.toFixed(1)} > ${t.colorDeltaMax}`);
  if (m.centroidPx > t.centroidMaxPx) f.push(`centroidPx ${m.centroidPx.toFixed(1)} > ${t.centroidMaxPx}`);
  return f;
}

// Render rig background (spec/render-rig.json, stage 0 plan Global Constraints).
export const DEFAULT_BG = "#101014";

const FRAME = /^frame_(\d+)\.png$/;

/** Rendered frames in a dir (`frame_NN.png`, by number); sheet.png, anim.gif and other files are not frames. */
export function frameFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => FRAME.test(f))
    .sort((a, b) => Number(FRAME.exec(a)![1]) - Number(FRAME.exec(b)![1]));
}

export type EventEntry = { kind: string; step: number; phase?: string; seconds?: number; index?: number };

/** `phase:impact@66`, `hit@66`, `hitstop(0.05)@66`, `shake#0@66`, `done@120`. */
export function eventLabel(e: EventEntry): string {
  const what =
    e.kind === "phase" ? `phase:${e.phase}` : e.kind === "hitstop" ? `hitstop(${e.seconds})` : e.kind === "shake" ? `shake#${e.index}` : e.kind;
  return `${what}@${e.step}`;
}

/** Events must match exactly in both engines (order inside one step is not significant). Failure lines name the events. */
export function compareEvents(web: EventEntry[], unity: EventEntry[]): string[] {
  const key = (e: EventEntry) => `${String(e.step).padStart(8, "0")} ${eventLabel(e)}`;
  const w = web.map(key).sort(), u = unity.map(key).sort();
  const strip = (k: string) => k.slice(9);
  const failures: string[] = [];
  const left = [...u];
  for (const k of w) {
    const j = left.indexOf(k);
    if (j >= 0) left.splice(j, 1);
    else failures.push(`event ${strip(k)} in web, not in unity`);
  }
  for (const k of left) failures.push(`event ${strip(k)} in unity, not in web`);
  return failures;
}

export function compareDirs(
  webDir: string,
  unityDir: string,
  bg: string = DEFAULT_BG,
  aggregateThresholds?: AggregateThresholds,
): { frames: FrameMetrics[]; aggregates: AggregateMetrics[]; pass: boolean; failures: string[] } {
  const wf = frameFiles(webDir), uf = frameFiles(unityDir);
  const failures: string[] = [];
  const we = join(webDir, "events.json"), ue = join(unityDir, "events.json");
  if (existsSync(we) || existsSync(ue)) {
    if (!existsSync(we)) failures.push("events.json missing in web");
    else if (!existsSync(ue)) failures.push("events.json missing in unity");
    else failures.push(...compareEvents(JSON.parse(readFileSync(we, "utf8")), JSON.parse(readFileSync(ue, "utf8"))));
  }
  if (wf.length !== uf.length || wf.some((f, i) => f !== uf[i]))
    failures.push(`frame lists differ: web ${wf.length}, unity ${uf.length}`);
  const frames: FrameMetrics[] = [];
  const aggregates: AggregateMetrics[] = [];
  for (const f of wf.filter((x) => uf.includes(x))) {
    const pw = PNG.sync.read(readFileSync(join(webDir, f))), pu = PNG.sync.read(readFileSync(join(unityDir, f)));
    const m = compareFrames(pw, pu, bg);
    frames.push(m);
    for (const why of judge(m)) failures.push(`${f}: ${why}`);
    const ag = compareAggregate(pw, pu, bg);
    aggregates.push(ag);
    for (const why of judgeAggregate(ag, aggregateThresholds)) failures.push(`${f}: ${why}`);
  }
  if (frames.length === 0) failures.push("no frames compared");
  return { frames, aggregates, pass: failures.length === 0, failures };
}
