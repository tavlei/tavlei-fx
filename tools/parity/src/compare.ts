import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";

export type FrameMetrics = { iou: number; colorDelta: number; centroidPx: number };
export type Thresholds = { status: string; iouMin: number; colorDeltaMax: number; centroidMaxPx: number };

export const thresholds: Thresholds = JSON.parse(
  readFileSync(new URL("../thresholds.json", import.meta.url), "utf8"),
);

const MASK_MARGIN = 25;
const BLUR_RADIUS = 4; // 9x9 box

function parseHex(bg: string): [number, number, number] {
  const h = bg.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** Mask: max channel exceeds bg's max channel by > 25, then 9x9 box blur of the mask, thresholded at 0.5. */
function makeMask(p: PNG, bg: string): Uint8Array {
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
  let inter = 0, union = 0;
  for (let i = 0; i < ma.length; i++) {
    if (ma[i] && mb[i]) inter++;
    if (ma[i] || mb[i]) union++;
  }
  const sa = stats(a, ma), sb = stats(b, mb);
  if (union === 0) return { iou: 1, colorDelta: 0, centroidPx: 0 };
  if (!sa || !sb) return { iou: 0, colorDelta: Infinity, centroidPx: Infinity };
  return {
    iou: inter / union,
    colorDelta: Math.hypot(sa.rgb[0]! - sb.rgb[0]!, sa.rgb[1]! - sb.rgb[1]!, sa.rgb[2]! - sb.rgb[2]!),
    centroidPx: Math.hypot(sa.cx - sb.cx, sa.cy - sb.cy),
  };
}

/** Failure reasons for one frame; empty means pass. */
export function judge(m: FrameMetrics, t: Thresholds = thresholds): string[] {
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

export function compareDirs(webDir: string, unityDir: string, bg: string = DEFAULT_BG): { frames: FrameMetrics[]; pass: boolean; failures: string[] } {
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
  for (const f of wf.filter((x) => uf.includes(x))) {
    const m = compareFrames(PNG.sync.read(readFileSync(join(webDir, f))), PNG.sync.read(readFileSync(join(unityDir, f))), bg);
    frames.push(m);
    for (const why of judge(m)) failures.push(`${f}: ${why}`);
  }
  if (frames.length === 0) failures.push("no frames compared");
  return { frames, pass: failures.length === 0, failures };
}
