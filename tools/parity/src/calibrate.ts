import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { batchCompare } from "./batch";
import type { AggregateMetrics, FrameMetrics } from "./compare";

export type Quantiles = { min: number; p10: number; p50: number; p90: number; max: number };

/** Quantiles with linear interpolation between ranks. */
export function quantiles(values: number[]): Quantiles | null {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (v.length === 0) return null;
  const at = (p: number) => {
    const x = p * (v.length - 1), lo = Math.floor(x), hi = Math.ceil(x);
    return v[lo]! + (v[hi]! - v[lo]!) * (x - lo);
  };
  return { min: v[0]!, p10: at(0.1), p50: at(0.5), p90: at(0.9), max: v[v.length - 1]! };
}

/** Per-metric quantiles over every frame of every variant (what the thresholds should be tuned against). */
export function calibrate(
  webRoot: string,
  unityRoot: string,
): Record<"iou" | "colorDelta" | "centroidPx" | keyof AggregateMetrics, Quantiles | null> {
  const rows = batchCompare(webRoot, unityRoot);
  const frames = rows.flatMap((r) => r.frames);
  const aggs = rows.flatMap((r) => r.aggregates);
  const q = (k: "iou" | "colorDelta" | "centroidPx") => quantiles(frames.map((m: FrameMetrics) => m[k]));
  const a = (k: keyof AggregateMetrics) => quantiles(aggs.map((m) => m[k]));
  return {
    iou: q("iou"), colorDelta: q("colorDelta"), centroidPx: q("centroidPx"),
    gridIou: a("gridIou"), coverageRatio: a("coverageRatio"), histDistance: a("histDistance"),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dirs = process.argv.slice(2);
  if (dirs.length !== 2) {
    console.error("usage: npm run parity:calibrate -- <webRoot> <unityRoot>");
    process.exit(2);
  }
  const base = process.env.INIT_CWD ?? process.cwd();
  const res = calibrate(resolve(base, dirs[0]!), resolve(base, dirs[1]!));
  console.log("metric        min      p10      p50      p90      max   (all frames, all variants; thresholds are guesses; gridIou, coverageRatio, histDistance are informational)");
  for (const [k, q] of Object.entries(res))
    console.log(
      q
        ? `${k.padEnd(12)} ${[q.min, q.p10, q.p50, q.p90, q.max].map((x) => x.toFixed(3).padStart(8)).join(" ")}`
        : `${k.padEnd(12)} no frames`,
    );
}
