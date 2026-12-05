// Factory stats (stage 2 plan, T14): numbers from committed records only. Nothing here is a target.
// Ruling: a variant counts as "passed" (reviewed) only with a passing Opus review (file round-<n>-opus.json,
// critic 'opus') at the current fxHash. Local and Jev reviews are a first filter: they count as rounds, never as passes.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  BatchManifest, CriticResult, criticPasses, ParityRecord, PickFile, readRecord, Review,
} from './records';
import type { CheckName, Rules, VariantKey } from './records';
import { fxHash, repoRoot, variantPath } from './repo';

export type Stats = {
  picked: number;
  perDay: number;
  byStyle: Record<string, { authored: number; passed: number; picked: number }>;
  criticPassByRound: [number, number, number];
  escalated: number;
  checkFails: Record<CheckName, number>;
  unityParityPass: number;
  pickYesRate: number;
  hoursPerVariant: { p50: number; p90: number };
  window: { from: string | null; to: string | null; days: number };
};

const CHECKS: CheckName[] = ['schema', 'budget', 'phases', 'determinism', 'seam', 'bounds', 'silhouette'];
const kstr = (k: VariantKey) => `${k.id}/${k.style}`;

function walk(dir: string, ext: RegExp): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, ext));
    else if (ext.test(e.name)) out.push(p);
  }
  return out.sort();
}

function loadRules(): Rules {
  return JSON.parse(readFileSync(join(repoRoot(), 'tools/factory/rules.json'), 'utf8')) as Rules;
}

/** Nearest-rank percentile of an unsorted list; 0 for an empty list. */
export function percentile(xs: number[], p: number): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))]!;
}

const day = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000;

type Rev = { review: Review; kind: 'local' | 'opus' | 'jev' };

export function factoryStats(repo: string = repoRoot(), rules: Rules = loadRules()): Stats {
  const hashes = new Map<string, string | null>();
  const hashOf = (k: VariantKey): string | null => {
    const s = kstr(k);
    if (!hashes.has(s)) {
      const p = join(repo, variantPath(k));
      hashes.set(s, existsSync(p) ? fxHash(p) : null);
    }
    return hashes.get(s)!;
  };
  const current = (k: VariantKey, h: string) => hashOf(k) === h;

  const manifests = walk(join(repo, 'factory/batches'), /\.ya?ml$/).map((p) => readRecord(p, BatchManifest));
  const universe = new Map<string, VariantKey>();
  const add = (k: VariantKey) => universe.set(kstr(k), { id: k.id, style: k.style });
  for (const m of manifests) for (const j of m.jobs) add(j.key);

  // Reviews: factory/reviews/<role>/<variant>/<style>/round-<n>[-local|-opus|-jev].json
  const reviews = new Map<string, Rev[]>();
  for (const p of walk(join(repo, 'factory/reviews'), /^round-\d+(-(local|opus|jev))?\.json$/)) {
    const m = /round-\d+(?:-(local|opus|jev))?\.json$/.exec(p)!;
    const kind = (m[1] ?? 'local') as Rev['kind'];
    let review: Review;
    try {
      review = readRecord(p, Review);
    } catch (e) {
      if (kind === 'opus') throw e; // an unreadable Opus review must be fixed, not skipped
      continue; // Jev files may use their own critic label; they are only a first filter
    }
    add(review.key);
    const list = reviews.get(kstr(review.key)) ?? [];
    list.push({ review, kind });
    reviews.set(kstr(review.key), list);
  }

  const parity = walk(join(repo, 'factory/parity'), /\.json$/).map((p) => readRecord(p, ParityRecord));
  for (const r of parity) add(r.key);

  // Latest current-hash pick per variant (a stale pick is hidden, spec Review Focus 2).
  const pickFiles = walk(join(repo, 'picks'), /\.ya?ml$/).map((p) => readRecord(p, PickFile));
  const latest = new Map<string, { verdict: string; at: string; batch: string }>();
  for (const f of pickFiles) {
    for (const pk of f.picks) {
      const k = { id: pk.effect, style: pk.style };
      add(k);
      if (!current(k, pk.fxHash)) continue;
      const prev = latest.get(kstr(k));
      if (!prev || pk.at >= prev.at) latest.set(kstr(k), { verdict: pk.verdict, at: pk.at, batch: f.batch });
    }
  }

  const byStyle: Stats['byStyle'] = {};
  const style = (s: string) => (byStyle[s] ??= { authored: 0, passed: 0, picked: 0 });
  const passByRound = [0, 0, 0];
  let finished = 0;
  let escalated = 0;
  for (const [s, k] of universe) {
    const h = hashOf(k);
    if (h === null) continue;
    const st = style(k.style);
    st.authored++;
    const revs = (reviews.get(s) ?? []).filter((r) => r.review.fxHash === h);
    const real = revs.filter((r) => !('error' in r.review.result));
    const opusPass = real.find((r) => {
      const res = r.review.result as CriticResult;
      return r.kind === 'opus' && r.review.critic === 'opus' && res.verdict === 'pass' && criticPasses(res, rules);
    });
    if (opusPass) {
      st.passed++;
      finished++;
      passByRound[Math.min(2, opusPass.review.round - 1)]!++;
    } else if (real.some((r) => r.review.round >= rules.maxRounds)) {
      finished++;
      escalated++;
    }
    if (latest.get(s)?.verdict === 'yes') st.picked++;
  }
  // Escalations the manifest knows about but no round-3 review shows yet (e.g. escalated by a batch gate decision).
  for (const m of manifests)
    for (const j of m.jobs)
      if (j.state === 'escalated' && hashOf(j.key) !== null) {
        const revs = (reviews.get(kstr(j.key)) ?? []).filter((r) => r.review.fxHash === hashOf(j.key));
        if (!revs.some((r) => r.review.round >= rules.maxRounds)) {
          escalated++;
          finished++;
        }
      }

  const checkFails = Object.fromEntries(CHECKS.map((c) => [c, 0])) as Record<CheckName, number>;
  for (const m of manifests)
    for (const j of m.jobs) for (const c of j.checks ?? []) if (c.status === 'fail') checkFails[c.name]++;

  const unityParityPass = parity.filter((r) => current(r.key, r.fxHash) && r.engines.unity === 'pass').length;

  const picks = [...latest.entries()];
  const yes = picks.filter(([, p]) => p.verdict === 'yes').length;
  const created = new Map<string, string>(); // earliest batch creation per batch name
  for (const m of manifests) created.set(m.batch, m.created);
  const hours: number[] = [];
  for (const [s, p] of picks) {
    const starts = manifests.filter((m) => m.jobs.some((j) => kstr(j.key) === s)).map((m) => m.created).sort();
    if (!starts.length) continue;
    const h = (Date.parse(p.at) - Date.parse(starts[0]!)) / 3600000;
    if (Number.isFinite(h) && h >= 0) hours.push(h);
  }

  const stamps = [...manifests.map((m) => m.created), ...picks.map(([, p]) => p.at)].sort();
  const from = stamps[0] ?? null;
  const to = stamps[stamps.length - 1] ?? null;
  const days = from && to ? Math.max(1, day(to) - day(from) + 1) : 0;

  return {
    picked: yes,
    perDay: days ? yes / days : 0,
    byStyle,
    criticPassByRound: finished
      ? [passByRound[0]! / finished, passByRound[1]! / finished, passByRound[2]! / finished]
      : [0, 0, 0],
    escalated,
    checkFails,
    unityParityPass,
    pickYesRate: picks.length ? yes / picks.length : 0,
    hoursPerVariant: { p50: percentile(hours, 50), p90: percentile(hours, 90) },
    window: { from, to, days },
  };
}

const pct = (x: number) => `${(x * 100).toFixed(0)}%`;

/** Markdown report. States its window and that no number in it is a target. */
export function statsMarkdown(s: Stats, today: string): string {
  const lines = [
    `# Factory stats (${today})`,
    '',
    `Window: ${s.window.from ?? 'n/a'} to ${s.window.to ?? 'n/a'} (${s.window.days} calendar days, from batch creation to the last pick).`,
    'No number in this report is a target: they are measurements, and every threshold behind them is a guess (tools/factory/rules.json).',
    '"Passed" means a passing Opus review at the current effect hash; local and Jev reviews are a first filter and count only as rounds.',
    '',
    `- Picked (yes): ${s.picked}; per calendar day: ${s.perDay.toFixed(2)}; yes rate of all verdicts: ${pct(s.pickYesRate)}`,
    `- Critic pass by round (share of finished variants): r1 ${pct(s.criticPassByRound[0])}, r2 ${pct(s.criticPassByRound[1])}, r3 ${pct(s.criticPassByRound[2])}`,
    `- Escalated: ${s.escalated}`,
    `- Unity parity pass: ${s.unityParityPass}`,
    `- Hours per variant (batch created to pick): p50 ${s.hoursPerVariant.p50.toFixed(1)}, p90 ${s.hoursPerVariant.p90.toFixed(1)}`,
    '',
    '## By style',
    '',
    '| style | authored | passed | picked |',
    '|---|---|---|---|',
    ...Object.entries(s.byStyle).map(([k, v]) => `| ${k} | ${v.authored} | ${v.passed} | ${v.picked} |`),
    '',
    '## Check failures',
    '',
    '| check | fails |',
    '|---|---|',
    ...Object.entries(s.checkFails).map(([k, v]) => `| ${k} | ${v} |`),
    '',
  ];
  return lines.join('\n');
}
