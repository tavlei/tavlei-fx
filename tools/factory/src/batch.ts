// Batch runner (stage 2 plan, T6). `newBatch` (orchestrator, main checkout): next jobs → claims → worktree fx/<batch>
// → manifest + author briefs. `runBatch` (in the batch worktree): build → render twice with --checks → checks → first
// filter (Jev by default) → Opus critic briefs, and one next action per job. The factory never spawns an AI.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderAuthorBrief } from './brief';
import { runChecks } from './checks';
import { batchGate, filterCapped, loadReviews, nextStep, planCriticBriefs } from './critic';
import type { CritiqueInput } from './critic-common';
import { authorBriefPath, batchRoot, defaultElement, engineRoot } from './layout';
import { claim, mainCheckout, nextJobs, pruneClaims, readClaims, type CatalogCell } from './queue';
import { BatchManifest, readRecord, writeRecord, type BatchJob, type CheckReport, type CheckResult, type Review, type Rules } from './records';
import { fxHash, repoRoot, variantPath } from './repo';

export type Exec = (cmd: string, args: string[], opts: { cwd: string }) => { code: number; out: string };

/** Real exec: windowless, output captured (callers print only the failing lines). npm needs a shell on Windows. */
export const realExec: Exec = (cmd, args, opts) => {
  const env = { ...process.env };
  delete env.INIT_CWD; // npm sets it to cwd; an inherited one would send render:all output to the caller's dir
  const r = spawnSync(cmd, args, { cwd: opts.cwd, encoding: 'utf8', windowsHide: true, shell: process.platform === 'win32' && cmd === 'npm', env, maxBuffer: 64 << 20 });
  return { code: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? r.error.message : ''}` };
};

const loadRules = (root: string): Rules => JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as Rules;
const kstr = (k: { id: string; style: string }) => `${k.id}/${k.style}`;
const fwd = (p: string) => p.replace(/\\/g, '/');
const lastLines = (s: string, n = 3) => s.trim().split(/\r?\n/).filter((l) => /error|fail|cannot|not /i.test(l)).slice(-n).join(' | ') || s.trim().split(/\r?\n/).slice(-1)[0] || '';

/** Next free batch id `b<NNN>-<style>`: past manifests in factory/batches/ and open claims both count. */
export function nextBatchId(repo: string, style: string, name?: string): string {
  const names = [
    ...(existsSync(join(repo, 'factory/batches')) ? readdirSync(join(repo, 'factory/batches')) : []),
    ...Object.keys(readClaims(repo).batches),
  ];
  const top = names.reduce((m, f) => Math.max(m, Number(/^b(\d+)-/.exec(f)?.[1] ?? 0)), 0);
  if (name !== undefined && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name))
    throw new Error(`batch name "${name}" is not a slug. What to do: use lowercase letters, digits and single dashes, e.g. --name hits.`);
  return `b${String(top + 1).padStart(3, '0')}-${style}${name ? `-${name}` : ''}`;
}

export type NewBatchOpts = {
  style: string;
  size?: number;
  /** Optional slug: batch id b<NNN>-<style>-<name>. */
  name?: string;
  repo?: string;
  cells?: CatalogCell[];
  exec?: Exec;
  log?: (line: string) => void;
  now?: string;
  /** npm ci in the new worktree (default true). */
  install?: boolean;
  /** Base ref of the batch branch (default origin/main). */
  base?: string;
};

export function newBatch(opts: NewBatchOpts): BatchManifest {
  const repo = opts.repo ?? repoRoot();
  const exec = opts.exec ?? realExec;
  const log = opts.log ?? ((l) => process.stdout.write(`${l}\n`));
  const size = opts.size ?? loadRules(repoRoot()).batchSize; // batchSize is a guess (rules.json)
  const jobs = nextJobs(size, { style: opts.style, repo, cells: opts.cells });
  if (!jobs.length) throw new Error(`no todo jobs for style "${opts.style}". What to do: check the queue with npm run factory -- queue --style ${opts.style}.`);
  const batch = nextBatchId(repo, opts.style, opts.name);
  const branch = `fx/${batch}`;
  const main = mainCheckout(repo);
  const wt = join(main, '.claude', 'worktrees', `fx-${batch}`);
  const got = new Set(claim(batch, jobs.map((j) => j.key), { repo, branch }).map(kstr));
  const mine = jobs.filter((j) => got.has(kstr(j.key)));
  if (!mine.length) throw new Error(`every job was claimed by another batch meanwhile. What to do: run batch new again.`);
  const add = exec('git', ['-C', main, 'worktree', 'add', wt, '-b', branch, opts.base ?? 'origin/main'], { cwd: main });
  if (add.code !== 0) {
    pruneClaims((b) => b !== batch, { repo });
    throw new Error(`git worktree add failed: ${lastLines(add.out)}. What to do: git -C ${fwd(main)} fetch origin, remove a stale ${fwd(wt)} or branch ${branch}, then run batch new again.`);
  }
  const m: BatchManifest = {
    v: 1, batch, style: opts.style, created: opts.now ?? new Date().toISOString(), branch,
    // Jev is the first filter (T7); a filter pass only hands the job to the Opus critic.
    localFilter: 'on',
    jobs: mine.map((j) => ({ key: j.key, cells: j.cells.map((c) => c.key), state: 'briefed', rounds: 0 })),
  };
  writeRecord(join(wt, `factory/batches/${batch}.yaml`), m);
  const briefs: string[] = [];
  for (const j of mine) {
    const p = authorBriefPath(batch, j.key);
    mkdirSync(dirname(join(wt, p)), { recursive: true });
    writeFileSync(join(wt, p), renderAuthorBrief(j, { batch, worktree: fwd(wt), style: opts.style, branch, root: repo }));
    briefs.push(fwd(join(wt, p)));
  }
  if (opts.install !== false) {
    const r = exec('npm', ['ci', '--no-audit', '--no-fund'], { cwd: wt });
    if (r.code !== 0) log(`npm ci failed in the worktree: ${lastLines(r.out)}. What to do: run npm ci there before batch run.`);
  }
  log(`batch ${batch}: ${mine.length} job(s), worktree ${fwd(wt)}, branch ${branch}`);
  for (const b of briefs) log(`  brief ${b}`);
  log(`next: dispatch one author per brief; then from the worktree: npm run factory -- batch run ${batch}`);
  return m;
}

// ---- run ----

export type Critique = (input: CritiqueInput) => Promise<Review>;
export type RunBatchOpts = {
  root?: string;
  exec?: Exec;
  log?: (line: string) => void;
  /** Checks of one element render dir (default T5 runChecks). */
  check?: (variantDir: string, fxPath: string, o: { rerunDir?: string; root: string }) => CheckReport;
  /** First filter: jev (default when the manifest says localFilter "on"), local, or off (Opus only). */
  filter?: 'jev' | 'local' | 'off';
  critique?: Critique;
  /** Where the critic template, rubric and style guides are read (default this repo). */
  templateRoot?: string;
};
export type RunResult = { manifest: BatchManifest; actions: string[] };

const SEVERITY = { fail: 2, pass: 1, 'n/a': 0 } as const;
/** One result per check over all element dirs: a fail anywhere fails (detail names the element). */
export function mergeChecks(reports: CheckReport[]): CheckResult[] {
  const out: CheckResult[] = [];
  for (const name of [...new Set(reports.flatMap((r) => r.results.map((x) => x.name)))]) {
    const rs = reports.flatMap((r) => r.results.filter((x) => x.name === name).map((x) => ({ ...x, element: r.element })));
    const worst = rs.reduce((a, b) => (SEVERITY[b.status] > SEVERITY[a.status] ? b : a));
    const detail = worst.status === 'fail' ? rs.filter((x) => x.status === 'fail').map((x) => `${x.element}: ${x.detail}`).join('; ') : worst.detail;
    out.push({ name, status: worst.status, detail });
  }
  return out;
}

function elementDirs(base: string, first: string): string[] {
  if (!existsSync(base)) return [];
  const names = readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(base, e.name, 'metrics.json'))).map((e) => e.name).sort();
  return [...names.filter((n) => n === first), ...names.filter((n) => n !== first)];
}

/** Write back only the jobs this run changed onto a fresh read of the manifest, so a review recorded meanwhile survives. */
function saveMerged(mPath: string, mine: BatchManifest, before: Map<string, string>): BatchManifest {
  const fresh = readRecord(mPath, BatchManifest);
  const changed = new Map(mine.jobs.filter((j) => before.get(kstr(j.key)) !== JSON.stringify(j)).map((j) => [kstr(j.key), j]));
  const merged: BatchManifest = { ...fresh, jobs: fresh.jobs.map((j) => changed.get(kstr(j.key)) ?? j) };
  writeRecord(mPath, merged);
  return merged;
}

export async function runBatch(batch: string, opts: RunBatchOpts = {}): Promise<RunResult> {
  const root = opts.root ?? repoRoot();
  const exec = opts.exec ?? realExec;
  const log = opts.log ?? ((l) => process.stdout.write(`${l}\n`));
  const check = opts.check ?? ((d, fx, o) => runChecks(d, fx, { rerunDir: o.rerunDir }));
  const mPath = join(root, `factory/batches/${batch}.yaml`);
  let m = readRecord(mPath, BatchManifest);
  const out = batchRoot(batch);
  const web = engineRoot(out, 'web');
  const rerun = engineRoot(out, 'web-rerun');
  const hasSrc = (j: BatchJob) => existsSync(join(root, variantPath(j.key).replace(/\.fx\.json$/, '.fx.ts')));
  // Rebuild first, so a .fx.ts edited since the last run reaches .fx.json before staleness is judged and before rendering.
  const built = m.jobs.some((j) => j.state !== 'skipped' && hasSrc(j)) ? exec('npm', ['run', 'fx:build'], { cwd: root }) : undefined;
  // A job is stale when its effect changed since its last render (or, for old manifests, since its last real review).
  const isStale = (j: BatchJob): boolean => {
    if (j.state === 'skipped' || !hasSrc(j)) return false;
    const fxPath = join(root, variantPath(j.key));
    if (!existsSync(fxPath)) return false;
    const last = j.renderedHash ?? loadReviews(root, j.key).filter((r) => !('error' in r.result)).pop()?.fxHash;
    return !!last && last !== fxHash(fxPath);
  };
  // Snapshot to find which jobs this run changes: a `factory review` may write the manifest while we render.
  const before = new Map(m.jobs.map((j) => [kstr(j.key), JSON.stringify(j)]));
  const work = m.jobs.filter((j) => ((j.state === 'briefed' || j.state === 'authored') && hasSrc(j)) || isStale(j));

  if (work.length && built && built.code !== 0) {
    for (const j of work) Object.assign(j, { state: 'authored', note: `fix: fx:build failed: ${lastLines(built.out)}` });
    m = saveMerged(mPath, m, before);
    return { manifest: m, actions: work.map((j) => `${kstr(j.key)}: ${j.note}`) };
  }
  for (const j of work) {
    const fxPath = join(root, variantPath(j.key));
    if (existsSync(fxPath)) {
      // Sent back by a critic or a filter: wait until the author has changed the effect (a new review needs a new effect hash).
      const all = loadReviews(root, j.key);
      const last = all.filter((r) => !('error' in r.result)).pop();
      if (last && last.fxHash === fxHash(fxPath) && nextStep(all, loadRules(root), filterCapped(j, loadRules(root))) === 'author-fix') continue;
    }
    j.state = 'authored';
    j.renderedHash = fxHash(fxPath);
    if (!existsSync(fxPath)) {
      j.note = `fix: fx:build wrote no ${variantPath(j.key)}`;
      continue;
    }
    let failed = '';
    for (const dir of [web, rerun]) {
      const r = exec('npm', ['run', 'render:all', '--', '--engine', 'web', '--only', j.key.id, '--checks', '--out', dir], { cwd: root });
      if (r.code !== 0) failed ||= `render failed: ${lastLines(r.out)}`;
    }
    if (failed) {
      j.note = `fix: ${failed}`;
      continue;
    }
    const base = join(root, web, j.key.id, j.key.style);
    const reports: CheckReport[] = [];
    for (const el of elementDirs(base, defaultElement(j.key, root))) {
      const d = join(base, el);
      const rr = join(root, rerun, j.key.id, j.key.style, el);
      const rep = check(d, fxPath, { rerunDir: existsSync(rr) ? rr : undefined, root });
      writeRecord(join(d, 'check.json'), rep);
      reports.push(rep);
    }
    if (!reports.length) {
      j.note = `fix: no render under ${web}/${j.key.id}/${j.key.style}`;
      continue;
    }
    j.checks = mergeChecks(reports);
    const bad = j.checks.filter((c) => c.status === 'fail').map((c) => c.name);
    if (bad.length) j.note = `fix: ${bad.join(', ')}`;
    else {
      j.state = 'critic';
      delete j.note;
    }
  }
  m = saveMerged(mPath, m, before);

  const filter = opts.filter ?? (m.localFilter === 'on' ? 'jev' : 'off');
  const filterLines: string[] = [];
  if (filter !== 'off' && m.jobs.some((j) => j.state === 'critic')) {
    const { filterBatch } = await import('./commands/critic-local');
    const critique = opts.critique ?? (await defaultCritique(filter, root));
    filterLines.push(...(await filterBatch(root, batch, filter, critique)));
    m = readRecord(mPath, BatchManifest);
  }

  const rules = loadRules(root);
  const briefs = planCriticBriefs(root, m, rules, opts.templateRoot ?? repoRoot());
  for (const p of briefs) {
    mkdirSync(dirname(join(root, p.path)), { recursive: true });
    writeFileSync(join(root, p.path), p.text);
  }
  const actions = nextActions(root, m, briefs.map((b) => ({ key: b.key, round: b.round, path: b.path })));
  const gate = batchGate(m, rules);
  if (gate.escalated.length) actions.push(`escalated cells (owner decides; the batch goes on, only these cells pause): ${gate.escalated.map(kstr).join(', ')}. What to do: npm run factory -- escalate ${batch}.`);
  if (gate.stop) actions.push(`batch gate: ${gate.passed}/${gate.finished} passed, below the ${rules.batchPassMin} guess. What to do: tell the owner (O3); the escalated cells are listed above.`);
  for (const l of filterLines) log(l);
  return { manifest: m, actions };
}

async function defaultCritique(filter: 'jev' | 'local', root: string): Promise<Critique> {
  if (filter === 'jev') {
    const { jevCritique, loadJevCfg } = await import('./critic-jev');
    const cfg = loadJevCfg(root);
    return (i) => jevCritique(i, cfg, { root });
  }
  const { localCritique, loadLocalCfg } = await import('./critic-local');
  const cfg = loadLocalCfg(root);
  return (i) => localCritique(i, cfg, { root });
}

/** One line per job: what happens next and who does it. */
export function nextActions(root: string, m: BatchManifest, briefs: { key: { id: string; style: string }; round: number; path: string }[]): string[] {
  return m.jobs.map((j) => {
    const k = kstr(j.key);
    const b = briefs.find((x) => kstr(x.key) === k);
    switch (j.state) {
      case 'briefed': {
        if (j.rounds > 0 || loadReviews(root, j.key).some((r) => !('error' in r.result))) {
          const last = loadReviews(root, j.key).filter((r) => !('error' in r.result)).pop();
          const fixes = last && !('error' in last.result) ? last.result.fixes.map((f) => f.change).join('; ') : '';
          return `${k}: fix: critic round ${last?.round ?? j.rounds} (${last?.critic ?? '?'}): ${fixes || 'see factory/reviews'}`;
        }
        return `${k}: author: write ${variantPath(j.key).replace(/\.fx\.json$/, '.fx.ts')} (brief ${authorBriefPath(m.batch, j.key)})`;
      }
      case 'authored':
        return `${k}: ${j.note ?? 'fix: run batch run again'}`;
      case 'checked':
      case 'critic':
        return b ? `${k}: critic: round ${b.round}, Opus brief ${b.path}; then npm run factory -- review ${m.batch} ${k} <answer.json>` : `${k}: critic: waiting for the filter (rerun batch run)`;
      case 'passed':
        return `${k}: passed (Opus); next: parity lane (npm run factory -- parity plan after merge)`;
      case 'escalated':
        return `${k}: escalated after ${j.rounds} round(s); npm run factory -- escalate ${m.batch}`;
      default:
        return `${k}: ${j.state}`;
    }
  });
}

/** `batch status`: state, rounds and the failing checks per job, plus the gate. */
export function batchStatus(root: string, batch: string): string[] {
  const m = readRecord(join(root, `factory/batches/${batch}.yaml`), BatchManifest);
  const lines = m.jobs.map((j) => {
    const bad = (j.checks ?? []).filter((c) => c.status === 'fail').map((c) => c.name);
    return `${kstr(j.key)}: ${j.state}, rounds ${j.rounds}${bad.length ? `, failing ${bad.join(',')}` : ''}${j.note ? ` (${j.note})` : ''}`;
  });
  const g = batchGate(m, loadRules(root));
  lines.push(`${m.batch} (${m.branch}): ${g.passed}/${g.finished} finished jobs passed${g.stop ? ' — below the guessed gate, escalate' : ''}`);
  return lines;
}
