import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export type Metrics = { peakParticles: number; drawCalls: number; overdraw: number };
export type Budgets = { status: string; [tier: string]: Metrics | string };

export const budgets: Budgets = JSON.parse(readFileSync(new URL("../budgets.json", import.meta.url), "utf8"));

export type Report = { rel: string; tier: string; metrics: Metrics; over: string[]; note?: string };

/** The metrics over the tier's budget, as readable lines. Empty means within budget. */
export function overBudget(m: Metrics, tier: Metrics): string[] {
  const out: string[] = [];
  for (const k of ["peakParticles", "drawCalls", "overdraw"] as const) if (m[k] > tier[k]) out.push(`${k} ${m[k]} > ${tier[k]}`);
  return out;
}

/** Reports one variant against a tier (the taxonomy.perf value). A tier with no budget (handheld) is reported as such. */
export function checkVariant(rel: string, tier: string, metrics: Metrics, b: Budgets = budgets): Report {
  const t = b[tier];
  if (!t || typeof t === "string") return { rel, tier, metrics, over: [], note: `no budget for tier "${tier}"` };
  return { rel, tier, metrics, over: overBudget(metrics, t) };
}

/** Dirs under root holding a metrics.json, as `/`-joined paths relative to root. */
function metricDirs(root: string, dir = root, out: string[] = []): string[] {
  if (existsSync(join(dir, "metrics.json"))) out.push(dir.slice(root.length).replace(/^[\\/]/, "").split("\\").join("/"));
  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) metricDirs(root, join(dir, e.name), out);
  return out.sort();
}

/** Every variant under a render root (`<role>/<variant>/<style>/<element>`) against its effect's taxonomy.perf tier. */
export function checkRoot(root: string, effectsDir: string, b: Budgets = budgets): Report[] {
  return metricDirs(root).map((rel) => {
    const [role, variant, style] = rel.split("/");
    const metrics = JSON.parse(readFileSync(join(root, rel, "metrics.json"), "utf8")) as Metrics;
    const fxPath = join(effectsDir, role!, variant!, `${style}.fx.json`);
    if (!existsSync(fxPath)) return { rel, tier: "?", metrics, over: [], note: `effect file not found: ${fxPath}` };
    const tier = (JSON.parse(readFileSync(fxPath, "utf8")) as { taxonomy: { perf: string } }).taxonomy.perf;
    return checkVariant(rel, tier, metrics, b);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const ei = args.indexOf("--effects");
  const base = process.env.INIT_CWD ?? process.cwd();
  const effects = resolve(base, ei >= 0 ? args[ei + 1]! : "effects");
  const roots = ei >= 0 ? args.filter((_, i) => i !== ei && i !== ei + 1) : args;
  if (roots.length !== 1) {
    console.error("usage: npm run budget -- <renderRoot, e.g. out/ref/web> [--effects <dir>]");
    process.exit(2);
  }
  const reports = checkRoot(resolve(base, roots[0]!), effects);
  console.log(`budgets are guesses (${budgets.status}); report only, not a gate`);
  for (const r of reports) {
    const m = r.metrics;
    const state = r.note ? `(${r.note})` : r.over.length ? `OVER ${r.over.join(", ")}` : "ok";
    console.log(`${r.rel} [${r.tier}] particles ${m.peakParticles}, draw calls ${m.drawCalls}, overdraw ${m.overdraw}: ${state}`);
  }
}
