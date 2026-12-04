import { existsSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { compareDirs, COVERAGE_FLOOR, thresholds, type AggregateMetrics, type FrameMetrics } from "./compare";

/** Dirs under root that hold rendered frames (`frame_00.png`), as `/`-joined paths relative to root, sorted. */
export function variantDirs(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    if (existsSync(join(dir, "frame_00.png"))) out.push(relative(root, dir).split("\\").join("/"));
    for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) walk(join(dir, e.name));
  };
  walk(root);
  return out.sort();
}

export type Row = { rel: string; pass: boolean; frames: FrameMetrics[]; aggregates: AggregateMetrics[]; failures: string[] };

/** Compares every variant dir of webRoot with the same path under unityRoot. A variant missing in unity fails. */
export function batchCompare(webRoot: string, unityRoot: string): Row[] {
  return variantDirs(webRoot).map((rel) => {
    const u = join(unityRoot, rel);
    if (!existsSync(join(u, "frame_00.png"))) return { rel, pass: false, frames: [], aggregates: [], failures: ["no unity render for this variant"] };
    return { rel, ...compareDirs(join(webRoot, rel), u) };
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
    "",
    "| variant | result | min iou | max colorDelta | max centroidPx | min gridIou | max histDistance | failures |",
    "|---|---|---|---|---|---|---|---|",
  ];
  for (const r of rows)
    lines.push(
      `| ${r.rel} | ${r.pass ? "PASS" : "FAIL"} | ${fmt(worst(r.frames, "iou", -1), 3)} | ${fmt(worst(r.frames, "colorDelta", 1), 1)} | ${fmt(worst(r.frames, "centroidPx", 1), 1)} | ${fmt(worst(r.aggregates, "gridIou", -1), 3)} | ${fmt(worst(r.aggregates, "histDistance", 1), 3)} | ${r.failures.length} |`,
    );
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
