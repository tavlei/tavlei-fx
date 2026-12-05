// Agreement table: Jev raw reviews (./raw) against the Opus reference verdicts of branch `critic-reference`.
// Usage (repo root): npx tsx docs/research/jev-critic-probe/agree.mts [reference-dir]
// reference-dir defaults to docs/reports/2026-12-05-critic-reference; it holds `<variant>.opus.json` files (a rubric
// CriticResult, or a Review with `result`). Matching is by effect_id + style. Nothing is invented: no reference, no row.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { criticPasses } from '../../../tools/factory/src/records';
import rules from '../../../tools/factory/rules.json' with { type: 'json' };

const refDir = process.argv[2] ?? 'docs/reports/2026-12-05-critic-reference';
const rawDir = 'docs/research/jev-critic-probe/raw';
if (!existsSync(refDir)) throw new Error(`${refDir} does not exist. What to do: merge the critic-reference PR, or pass its directory.`);
type R = { effect_id: string; style: string; scores: Record<string, number>; mean: number; verdict: string };
const opus: R[] = readdirSync(refDir).filter((f) => f.endsWith('.opus.json')).map((f) => {
  const j = JSON.parse(readFileSync(join(refDir, f), 'utf8'));
  return (j.result ?? j) as R;
});
const jev = readdirSync(rawDir).filter((f) => f.endsWith('.json') && !f.includes('blank-control')).map((f) => JSON.parse(readFileSync(join(rawDir, f), 'utf8')).review);
const lines = ['| effect | Opus mean | Opus verdict | Jev mean (runs) | Jev filter | Jev full rule | filter agrees | full rule agrees |', '|---|---|---|---|---|---|---|---|'];
let n = 0, fa = 0, ra = 0;
for (const o of opus) {
  const runs = jev.filter((r: any) => r.key.id === o.effect_id && r.key.style === o.style && r.result.scores);
  if (!runs.length) { lines.push(`| ${o.effect_id}/${o.style} | ${o.mean} | ${o.verdict} | not run | | | | |`); continue; }
  const m = runs.reduce((a: number, r: any) => a + r.result.mean, 0) / runs.length;
  const filter = runs.every((r: any) => r.result.verdict === 'pass') ? 'hand to Opus' : 'revise';
  const full = runs.every((r: any) => criticPasses(r.result, rules as never)) ? 'pass' : 'revise';
  const opusPass = o.verdict === 'pass';
  // the filter should hand over whatever Opus passes; a revise on an Opus pass is a false reject
  const fOk = opusPass ? filter === 'hand to Opus' : true, rOk = opusPass === (full === 'pass');
  n++; fa += fOk ? 1 : 0; ra += rOk ? 1 : 0;
  lines.push(`| ${o.effect_id}/${o.style} | ${o.mean} | ${o.verdict} | ${m.toFixed(1)} (${runs.map((r: any) => r.result.mean).join(', ')}) | ${filter} | ${full} | ${fOk ? 'yes' : 'NO'} | ${rOk ? 'yes' : 'NO'} |`);
}
lines.push('', `${n} effects with both: filter has no false reject on ${fa}, full rule agrees on ${ra}.`);
console.log(lines.join('\n'));
