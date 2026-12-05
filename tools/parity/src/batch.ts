import { existsSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { compareDirs, COVERAGE_FLOOR, thresholds, type AggregateMetrics, type FrameMetrics } from "./compare";
import { compareSeedDirs, seedDirs, type SeededFrame } from "./seeded";

/**
 * Dirs under root that hold rendered frames (`frame_00.png`) or a seed set (`seed-<n>/frame_00.png`: one seeded
 * variant, its seed dirs are not variants of their own), as `/`-joined paths relative to root, sorted.
 */
export function variantDirs(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    const rel = relative(root, dir).split("\\").join("/");
    if (seedDirs(dir).length > 0) {
      out.push(rel);
      return;
    }
    if (existsSync(join(dir, "frame_00.png"))) out.push(rel);
    for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) walk(join(dir, e.name));
  };
  walk(root);
  return out.sort();
}

export type Row = {
  rel: string; pass: boolean; frames: FrameMetrics[]; aggregates: AggregateMetrics[]; failures: string[];
  /** Seeded variants: the mean-mask metrics per frame and the number of seeds compared (frames/aggregates are empty). */
  seeded?: SeededFrame[]; seeds?: number;
};

/**
 * Compares every variant dir of webRoot with the same path under unityRoot. A variant missing in unity fails. A seed
 * set (random emitters) is judged by the seeded verdict (mean masks over the seeds), a single render by the per-pixel one.
 */
export function batchCompare(webRoot: string, unityRoot: string): Row[] {
  return variantDirs(webRoot).map((rel) => {
    const w = join(webRoot, rel), u = join(unityRoot, rel);
    if (seedDirs(w).length > 0) {
      if (seedDirs(u).length === 0) return { rel, pass: false, frames: [], aggregates: [], failures: ["no unity render for this variant"] };
      const r = compareSeedDirs(w, u);
      return { rel, pass: r.pass, frames: [], aggregates: [], failures: r.failures, seeded: r.seeded, seeds: r.seeds };
    }
    if (!existsSync(join(u, "frame_00.png"))) return { rel, pass: false, frames: [], aggregates: [], failures: ["no unity render for this variant"] };
    return { rel, ...compareDirs(w, u) };
  });
}

const worst = <T extends object>(f: T[], k: keyof T & string, dir: 1 | -1): number => {
  const v = f.map((m) => m[k] as unknown as number).filter(Number.isFinite);
  return v.length ? (dir === 1 ? Math.max(...v) : Math.min(...v)) : NaN;
};

/** Markdown report: one table row per variant (worst frame per metric), then the failures. */
export function renderMarkdown(rows: Row[], title = "Parity report"): string {
  const fmt = (n: number, d: number) => (Number.isFinite(n) ? n.toFixed(d) : "-");
  const lines = [
    `# ${title}`,
    "",
    `Thresholds (${thresholds.status}): iou >= ${thresholds.iouMin}, colorDelta <= ${thresholds.colorDeltaMax}, centroidPx <= ${thresholds.centroidMaxPx}. Events must match exactly. A frame with mask coverage below ${COVERAGE_FLOOR * 100}% (guess) is empty: both empty passes the shape metrics, one empty fails. Aggregate columns (grid iou, hist distance) are informational, not judged yet.`,
    ...(thresholds.seeded
      ? [
          "",
          `Seeded verdict (${thresholds.status}; rows with seeds > 1, for random emitters): each engine renders seeds 1..${thresholds.seeded.seeds}; per frame the mean masks over the seeds are compared (cross: web vs unity). The noise reference (mixed) is the same renders split half web, half unity on each side. Fails when cross is worse than mixed by more than: meanIou ${thresholds.seeded.iouMargin} + ${thresholds.seeded.noiseScale} x (1 - mixed), areaRatio ${thresholds.seeded.areaMargin} + ${thresholds.seeded.noiseScale} x (1 - mixed), centroidPx ${thresholds.seeded.centroidMarginPx}, judged only where both mean coverages reach ${thresholds.seeded.judgeCoverage * 100}%; colorDelta <= ${thresholds.colorDeltaMax} absolute. One engine empty fails only if the other drew 2x the floor. Columns for these rows: min iou = cross meanIou, gap = worst (mixed - cross) meanIou on judged frames.`,
        ]
      : []),
    "",
    "| variant | result | seeds | min iou | max iou gap | min areaRatio | max colorDelta | max centroidPx | min gridIou | max histDistance | failures |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const r of rows) {
    const s = r.seeded?.map((f) => f.cross);
    const judged = (r.seeded ?? []).filter((f) => thresholds.seeded && Math.min(...f.cross.coverage) >= thresholds.seeded.judgeCoverage);
    const gap = judged.length ? Math.max(...judged.map((f) => f.mixed.meanIou - f.cross.meanIou)) : NaN;
    const iou = s ? worst(s, "meanIou", -1) : worst(r.frames, "iou", -1);
    const col = s ? worst(s, "colorDelta", 1) : worst(r.frames, "colorDelta", 1);
    const cen = s ? worst(s, "centroidPx", 1) : worst(r.frames, "centroidPx", 1);
    lines.push(
      `| ${r.rel} | ${r.pass ? "PASS" : "FAIL"} | ${r.seeds ?? 1} | ${fmt(iou, 3)} | ${s ? fmt(gap, 3) : "-"} | ${s ? fmt(worst(s, "areaRatio", -1), 3) : "-"} | ${fmt(col, 1)} | ${fmt(cen, 1)} | ${fmt(worst(r.aggregates, "gridIou", -1), 3)} | ${fmt(worst(r.aggregates, "histDistance", 1), 3)} | ${r.failures.length} |`,
    );
  }
  const bad = rows.filter((r) => !r.pass);
  if (bad.length) {
    lines.push("", "## Failures", "");
    for (const r of bad) {
      lines.push(`### ${r.rel}`, "");
      for (const f of r.failures) lines.push(`- ${f}`);
      lines.push("");
    }
  }
  const passed = rows.filter((r) => r.pass).length;
  lines.push("", `${passed}/${rows.length} variants pass.`, "");
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const mi = args.indexOf("--md");
  const md = mi >= 0 ? args[mi + 1] : undefined;
  const dirs = mi >= 0 ? args.filter((_, i) => i !== mi && i !== mi + 1) : args;
  if (dirs.length !== 2) {
    console.error("usage: npm run parity:batch -- <webRoot> <unityRoot> [--md report.md]");
    process.exit(2);
  }
  const base = process.env.INIT_CWD ?? process.cwd();
  const rows = batchCompare(resolve(base, dirs[0]!), resolve(base, dirs[1]!));
  if (rows.length === 0) {
    console.error(`no rendered variants under ${dirs[0]}. Run \`npm run render:all\` first.`);
    process.exit(2);
  }
  for (const r of rows) {
    console.log(`${r.pass ? "PASS" : "FAIL"} ${r.rel}`);
    for (const f of r.failures) console.log(`  ${f}`);
  }
  if (md) {
    mkdirSync(dirname(resolve(base, md)), { recursive: true });
    writeFileSync(resolve(base, md), renderMarkdown(rows));
  }
  const ok = rows.every((r) => r.pass);
  console.log(ok ? "PASS" : "FAIL");
  process.exit(ok ? 0 : 1);
}
