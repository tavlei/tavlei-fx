// `npm run factory -- parity plan` | `parity record <webRoot> <unityRoot>` (plan T10/T11).
import { mkdirSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pendingParity, thresholdsVersion, writeParityRecords, type RowLike } from '../parity-lane';
import { repoRoot } from '../repo';
import type { VariantKey } from '../records';

// Loaded by file URL: tools/parity and tools/render are separate workspaces (no cross-rootDir type import).
const load = <T>(rel: string): Promise<T> => import(pathToFileURL(join(repoRoot(), rel)).href) as Promise<T>;

type Job = { id: string; style: string; element: string; fxPath: string; seed: number; rel: string };
const UNITY_OUT = 'out/factory/parity/unity';

async function plan(): Promise<number> {
  const repo = repoRoot();
  const pending = pendingParity(repo);
  const { listJobs, withSeeds } = await load<{
    listJobs: (dir: string, only?: string) => Job[];
    withSeeds: (jobs: Job[], n: number) => Job[];
  }>('tools/render/src/set.ts');
  const { thresholds } = await load<{ thresholds: { seeded?: { seeds: number } } }>('tools/parity/src/compare.ts');
  const seeds = thresholds.seeded?.seeds ?? 1;
  const want = new Set(pending.map((k) => `${k.id}|${k.style}`));
  // The seed set: random emitters are judged on the mean over seeds 1..N (tools/parity/src/seeded.ts).
  const jobs = withSeeds(listJobs(join(repo, 'effects')).filter((j) => want.has(`${j.id}|${j.style}`)), seeds);
  const list = jobs.map((j) => ({ fx: j.fxPath, element: j.element, seed: j.seed, out: resolve(repo, UNITY_OUT, j.rel) }));
  const file = join(repo, 'out/factory/parity/list.json');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(list, null, 2) + '\n');
  process.stdout.write(`${pending.length} variants pending parity, ${list.length} renders (${seeds} seeds each): out/factory/parity/list.json\n`);
  process.stdout.write(`web side: npm run render:all -- --engine web --seeds ${seeds} --out out/factory/parity/web --only <role/variant>\n`);
  for (const k of pending) process.stdout.write(`  ${k.id}/${k.style}\n`);
  return 0;
}

async function record(args: string[]): Promise<number> {
  const [web, unity] = args;
  if (!web || !unity) {
    process.stderr.write('parity record needs two directories.\nWhat to do: npm run factory -- parity record out/factory/parity/web out/factory/parity/unity\n');
    return 2;
  }
  const repo = repoRoot();
  const base = process.env.INIT_CWD ?? process.cwd();
  const { batchCompare, renderMarkdown } = await load<{
    batchCompare: (w: string, u: string) => RowLike[];
    renderMarkdown: (rows: RowLike[], title?: string) => string;
  }>('tools/parity/src/batch.ts');
  const rows = batchCompare(resolve(base, web), resolve(base, unity));
  if (rows.length === 0) {
    process.stderr.write(`no rendered variants under ${web}.\nWhat to do: run \`npm run render:all -- --engine web --seeds <seeded.seeds in tools/parity/thresholds.json> --out ${web}\` first.\n`);
    return 2;
  }
  const keys = new Map<string, VariantKey>();
  for (const r of rows) {
    const p = r.rel.split('/'); // role/variant/style/element
    if (p.length === 4) keys.set(`${p[0]}/${p[1]}|${p[2]}`, { id: `${p[0]}/${p[1]}`, style: p[2]! });
  }
  const recs = writeParityRecords(rows, [...keys.values()], thresholdsVersion(repo), repo);
  const date = new Date().toISOString().slice(0, 10);
  const dir = join(repo, 'docs/reports');
  mkdirSync(dir, { recursive: true });
  const n = (existsSync(dir) ? readdirSync(dir).filter((f) => f.startsWith(`${date}-parity-`)).length : 0) + 1;
  writeFileSync(join(dir, `${date}-parity-${n}.md`), renderMarkdown(rows, `Parity run ${date} #${n}`));
  const bad = recs.filter((r) => r.engines.unity === 'fail');
  process.stdout.write(`${recs.length - bad.length}/${recs.length} variants pass Unity parity; report docs/reports/${date}-parity-${n}.md\n`);
  for (const r of bad) process.stdout.write(`  FAIL ${r.key.id}/${r.key.style} (stays web-only): ${r.failures[0]}\n`);
  return 0;
}

export async function run(args: string[]): Promise<number> {
  const [sub, ...rest] = args;
  if (sub === 'plan') return plan();
  if (sub === 'record') return record(rest);
  process.stderr.write(`unknown parity subcommand "${sub ?? ''}".\nWhat to do: use "plan" or "record <webRoot> <unityRoot>".\n`);
  return 1;
}
