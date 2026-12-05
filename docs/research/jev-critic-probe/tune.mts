// Jev question tuning harness: run question sets on the Opus reference variants and measure agreement.
// Usage (repo root):
//   npx tsx docs/research/jev-critic-probe/tune.mts run <set> <refDir> [runs=2] [capUsd=5]
//   npx tsx docs/research/jev-critic-probe/tune.mts score <refDir> [set,set,...]
// <refDir> is the critic-reference folder, docs/reports/2026-12-05-critic-reference on main (#150): inputs.json + sheets/. Raw responses go to
// docs/research/jev-critic-probe/tuning/<set>/<variant>-run<n>.json and are reused: a file that exists is never re-sent.
// The key is read from the file named by env OPENROUTER_KEY_FILE (default: the studio secrets folder), never printed.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CRITERIA } from '../../../tools/factory/src/critic-common';
import { buildRequest, filterFor, gateHits, jevFilterVerdict, loadJevCfg, mapAnswers, readJevKey, type DecisionsResponse } from '../../../tools/factory/src/critic-jev';
import { combineScores, levelValue, questionSet, type QuestionSet } from '../../../tools/factory/src/jev-question-sets';
import { repoRoot } from '../../../tools/factory/src/repo';

type Item = { effect_id: string; style: string; round: 1; dark_sheet: string; light_sheet: string; meta: string;
  reference_verdict: { mean: number; verdict: string; scores: Record<string, number>; light_bg_ok: boolean } };
type Raw = { set: string; variant: string; run: number; latencyMs: number; response: DecisionsResponse };

const OUT = 'docs/research/jev-critic-probe/tuning';
/** Hold-out effects (whole effects, so that sibling elements do not leak): about 1/3 of the 14 variants. */
export const HOLDOUT = ['environment_loop/torch', 'shield/dome', 'pickup/coin'];
/** Proxy for "Opus would pass": the set has no Opus pass, so a variant with Opus mean >= 6.5 must never be rejected (coordinator rule). */
const PROXY_PASS = 6.5;

const name = (it: Item) => `${it.effect_id.replace('/', '_')}_${it.style}_${/element=(\S+)/.exec(it.meta)?.[1] ?? 'x'}`;
const element = (it: Item) => /element=(\S+)/.exec(it.meta)?.[1];
const loadItems = (refDir: string): Item[] => (JSON.parse(readFileSync(join(refDir, 'inputs.json'), 'utf8')) as { items: Item[] }).items;
const refRoot = (refDir: string) => join(refDir, '../../..'); // inputs.json paths are repo-relative

function spentUsd(): number {
  if (!existsSync(OUT)) return 0;
  let s = 0;
  for (const d of readdirSync(OUT)) {
    if (!existsSync(join(OUT, d)) || !d || d.endsWith('.md')) continue;
    for (const f of readdirSync(join(OUT, d))) {
      if (!f.endsWith('.json')) continue;
      const j = JSON.parse(readFileSync(join(OUT, d, f), 'utf8')) as Partial<Raw> & { usage?: { costUsd?: number | null } };
      s += j.response?.usage?.cost ?? j.usage?.costUsd ?? 0; // effect runs, or clip judgements (tuning/clips)
    }
  }
  return s;
}

async function run(setId: string, refDir: string, runs: number, cap: number) {
  const set = questionSet(setId);
  const root = repoRoot();
  const cfg = loadJevCfg(root);
  const key = readJevKey(cfg);
  const items = loadItems(refDir);
  mkdirSync(join(OUT, setId), { recursive: true });
  let spent = spentUsd();
  for (let n = 1; n <= runs; n++) {
    for (const it of items) {
      const file = join(OUT, setId, `${name(it)}-run${n}.json`);
      if (existsSync(file)) continue;
      if (spent >= cap) { console.log(`cap reached (${spent.toFixed(4)} USD): stop`); return; }
      const input = { key: { id: it.effect_id, style: it.style }, round: 1 as const, element: element(it),
        darkSheet: join(refRoot(refDir), it.dark_sheet), lightSheet: join(refRoot(refDir), it.light_sheet) };
      const body = JSON.stringify(buildRequest(input, cfg, set, root));
      let resp: DecisionsResponse | null = null, ms = 0, err = '';
      for (let attempt = 0; attempt < 3 && !resp; attempt++) {
        const t0 = Date.now();
        try {
          const r = await fetch(cfg.endpoint, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(cfg.timeoutMs) });
          const text = await r.text();
          ms = Date.now() - t0;
          if (r.ok) resp = JSON.parse(text) as DecisionsResponse; else err = `HTTP ${r.status} ${text.slice(0, 200)}`.replace(key, '[redacted]');
        } catch (e) { err = (e as Error).message; }
        if (!resp) await new Promise((r) => setTimeout(r, 3000));
      }
      if (!resp) { console.log(`${name(it)} run${n}: ERROR ${err}`); continue; }
      writeFileSync(file, JSON.stringify({ set: setId, variant: name(it), run: n, latencyMs: ms, response: resp } satisfies Raw, null, 1) + '\n');
      spent += resp.usage?.cost ?? 0;
      const rv = mapAnswers(input, resp, cfg, { fxHash: '-', at: '-', model: cfg.model }, ms, set);
      console.log(`${name(it)} run${n}: ${'mean' in rv.result ? rv.result.mean : 'error'} (${ms} ms, ${resp.usage?.cost})`);
    }
  }
  console.log(`spent so far in tuning: ${spent.toFixed(4)} USD`);
}

// ---------- metrics ----------

function ranks(v: number[]): number[] {
  const idx = v.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const r = new Array<number>(v.length);
  for (let i = 0; i < idx.length;) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1]![0] === idx[i]![0]) j++;
    for (let k = i; k <= j; k++) r[idx[k]![1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
export function spearman(a: number[], b: number[]): number {
  const ra = ranks(a), rb = ranks(b), n = a.length;
  const ma = ra.reduce((s, x) => s + x, 0) / n, mb = rb.reduce((s, x) => s + x, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (ra[i]! - ma) * (rb[i]! - mb); da += (ra[i]! - ma) ** 2; db += (rb[i]! - mb) ** 2; }
  return da && db ? num / Math.sqrt(da * db) : 0;
}

type Opt = { combine: QuestionSet['combine']; penalties: boolean };
type Row = { it: Item; runs: { exact: Record<string, number>; mean: number; light: boolean | null; gates: string[] }[] };

function evaluate(set: QuestionSet, items: Item[], opt: Opt): Row[] {
  const cfg = loadJevCfg(repoRoot());
  return items.map((it) => {
    const runs = [1, 2, 3].map((n) => join(OUT, set.id, `${name(it)}-run${n}.json`)).filter(existsSync).map((f) => {
      const raw = JSON.parse(readFileSync(f, 'utf8')) as Raw;
      const ans = raw.response.answers as Record<string, any>;
      const values: Record<string, number> = {};
      for (const q of set.scores(it.style)) values[q.id] = levelValue(q, ans[q.id], opt.combine);
      const noul: Record<string, number> = {};
      for (const fl of set.flags(it.style)) noul[fl.id] = ans[fl.kind === 'defect' ? fl.id : `check_${fl.id}`]?.noul;
      const exact = combineScores(set, it.style, values, noul, { penalties: opt.penalties });
      const mean = CRITERIA.reduce((s, c) => s + exact[c], 0) / CRITERIA.length;
      const light = typeof noul.light_bg_ok === 'number' ? noul.light_bg_ok >= cfg.noulYesAt.value
        : typeof noul.defect_light_vanishes === 'number' ? noul.defect_light_vanishes < cfg.noulYesAt.value : null;
      return { exact, mean, light, gates: opt.penalties ? gateHits(set, it.style, noul) : [] };
    });
    return { it, runs };
  }).filter((r) => r.runs.length);
}

/** Thresholds from the tune split only (guesses): the lowest Jev mean / criterion of a proxy pass, minus a margin. */
function fitFilter(rows: Row[]): { rejectBelowMean: number; rejectAtOrBelow: number } {
  const pp = rows.filter((r) => r.it.reference_verdict.mean >= PROXY_PASS).flatMap((r) => r.runs);
  // gates are fixed in the set; only the mean cut and the criterion floor are fitted here
  if (!pp.length) return { rejectBelowMean: 5, rejectAtOrBelow: 3 };
  const minMean = Math.min(...pp.map((r) => r.mean));
  const minCrit = Math.min(...pp.flatMap((r) => Object.values(r.exact)));
  return { rejectBelowMean: Math.floor((minMean - 0.3) * 10) / 10, rejectAtOrBelow: Math.min(3, Math.floor((minCrit - 0.5) * 10) / 10) };
}

function metrics(rows: Row[], f: { rejectBelowMean: number; rejectAtOrBelow: number }) {
  const jm = rows.map((r) => r.runs.reduce((s, x) => s + x.mean, 0) / r.runs.length);
  const om = rows.map((r) => r.it.reference_verdict.mean);
  const mae = jm.reduce((s, x, i) => s + Math.abs(x - om[i]!), 0) / rows.length;
  const bias = jm.reduce((s, x, i) => s + (x - om[i]!), 0) / rows.length;
  const critMae = rows.flatMap((r) => r.runs.flatMap((x) => CRITERIA.map((c) => Math.abs(x.exact[c] - r.it.reference_verdict.scores[c]!))));
  const critSp = CRITERIA.map((c) => spearman(rows.map((r) => r.runs.reduce((s, x) => s + x.exact[c], 0) / r.runs.length), rows.map((r) => r.it.reference_verdict.scores[c]!)));
  let fr = 0, pp = 0, agree = 0, n = 0, lightAgree = 0, lightN = 0, stableV = 0, pairs = 0, spread = 0;
  const opusFilter = (s: Record<string, number>) => jevFilterVerdict(s, { rejectBelowMean: 5, rejectAtOrBelow: 3 });
  for (const r of rows) {
    const vs = r.runs.map((x) => jevFilterVerdict(x.exact, f, x.gates));
    for (const v of vs) {
      n++;
      if (v === opusFilter(r.it.reference_verdict.scores)) agree++;
      if (r.it.reference_verdict.mean >= PROXY_PASS) { pp++; if (v === 'revise') fr++; }
    }
    for (const x of r.runs) if (x.light !== null) { lightN++; if (x.light === r.it.reference_verdict.light_bg_ok) lightAgree++; }
    if (r.runs.length >= 2) { pairs++; if (vs[0] === vs[1]) stableV++; spread += Math.abs(r.runs[0]!.mean - r.runs[1]!.mean); }
  }
  return {
    n: rows.length, spearman: spearman(jm, om), mae, bias, critMae: critMae.reduce((a, b) => a + b, 0) / critMae.length,
    critSpearman: critSp.reduce((a, b) => a + b, 0) / critSp.length,
    falseRejects: `${fr}/${pp}`, filterAgree: `${agree}/${n}`, lightAgree: lightN ? `${lightAgree}/${lightN}` : 'n/a',
    stableVerdicts: `${stableV}/${pairs}`, runSpread: pairs ? spread / pairs : 0,
  };
}

function score(refDir: string, sets: string[]) {
  const items = loadItems(refDir);
  const tune = items.filter((i) => !HOLDOUT.includes(i.effect_id));
  const hold = items.filter((i) => HOLDOUT.includes(i.effect_id));
  const head = '| set | combine | penalties | split | n | Spearman (mean) | mean Spearman per criterion | MAE mean | bias | MAE per criterion | filter cut (guess, fit on tune) | false rejects (Opus >= 6.5) | filter agrees with Opus-under-filter | light_bg agrees | stable verdicts (2 runs) | run spread of mean |';
  const lines = [head, '|' + '---|'.repeat(head.split('|').length - 2)];
  const per: string[] = [];
  for (const id of sets) {
    const set = questionSet(id);
    const opts: Opt[] = [{ combine: 'ev', penalties: true }, { combine: 'argmax', penalties: true }];
    if (set.flags(items[0]!.style).some((f) => f.kind === 'defect')) opts.push({ combine: 'ev', penalties: false });
    for (const opt of opts) {
      const tr = evaluate(set, tune, opt), hr = evaluate(set, hold, opt);
      if (!tr.length) continue;
      const f = fitFilter(tr);
      for (const [split, rows] of [['tune', tr], ['hold-out', hr], ['all', [...tr, ...hr]]] as const) {
        if (!rows.length) continue;
        const m = metrics(rows, f);
        lines.push(`| ${id} | ${opt.combine} | ${opt.penalties ? 'on' : 'off'} | ${split} | ${m.n} | ${m.spearman.toFixed(2)} | ${m.critSpearman.toFixed(2)} | ${m.mae.toFixed(2)} | ${m.bias >= 0 ? '+' : ''}${m.bias.toFixed(2)} | ${m.critMae.toFixed(2)} | mean < ${f.rejectBelowMean}, any <= ${f.rejectAtOrBelow} | ${m.falseRejects} | ${m.filterAgree} | ${m.lightAgree} | ${m.stableVerdicts} | ${m.runSpread.toFixed(2)} |`);
      }
      if (opt.combine === 'ev' && opt.penalties) {
        // the thresholds in tools/factory/critic-jev.json, as the adapter applies them
        const cf = filterFor(loadJevCfg(repoRoot()), id);
        for (const [split, rows] of [['hold-out', hr], ['all', [...tr, ...hr]]] as const) {
          const m = metrics(rows, cf);
          lines.push(`| ${id} | ev | on | ${split}, configured cut | ${m.n} | | | | | | mean < ${cf.rejectBelowMean}, any <= ${cf.rejectAtOrBelow} | ${m.falseRejects} | ${m.filterAgree} | | ${m.stableVerdicts} | |`);
        }
      }
      if (opt.combine === 'ev' && opt.penalties) {
        per.push(`\n${id}: variant | Opus mean | Jev mean (runs)`);
        for (const r of [...tr, ...hr]) per.push(`  ${name(r.it)} | ${r.it.reference_verdict.mean} | ${(r.runs.reduce((s, x) => s + x.mean, 0) / r.runs.length).toFixed(2)} (${r.runs.map((x) => x.mean.toFixed(2)).join(', ')})${HOLDOUT.includes(r.it.effect_id) ? ' hold-out' : ''}`);
      }
    }
  }
  console.log(lines.join('\n'));
  console.log(per.join('\n'));
  console.log(`\ntotal spent in tuning: ${spentUsd().toFixed(4)} USD`);
}

const [cmd, a, b, c, d] = process.argv.slice(2);
if (cmd === 'run' && a && b) await run(a, b, Number(c ?? 2), Number(d ?? 5));
else if (cmd === 'score' && a) score(a, (b ?? readdirSync(OUT).filter((x) => !x.endsWith('.md') && x !== 'clips').join(',')).split(',').filter(Boolean));
else throw new Error('usage: tune.mts run <set> <refDir> [runs] [capUsd] | score <refDir> [sets]');
