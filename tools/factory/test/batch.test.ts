import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { nextBatchId, newBatch, runBatch, type Exec } from '../src/batch';
import { readClaims, type CatalogCell } from '../src/queue';
import { BatchManifest, Review, readRecord, writeRecord, type CheckReport } from '../src/records';
import { fxHash, repoRoot } from '../src/repo';

const tmp = mkdtempSync(join(tmpdir(), 'factory-batch-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const cell = (id: string, rank: number, style = 'toon'): CatalogCell => ({
  key: `${id}:fire:${style}:basic`, id, element: 'fire', style, intensity: 'basic', rank, brief: `${id} brief\n`,
});
const cells = [cell('a/one', 1), cell('b/two', 2), cell('c/three', 3), cell('d/four', 4), cell('a/one', 5, 'realistic')];

let repo: string;
let n = 0;
let calls: { cmd: string; args: string[]; cwd: string }[];
let lines: string[];
/** Stub exec: records every call; `git worktree add <path>` makes the dir. */
const stubExec = (onRun?: (args: string[], cwd: string) => { code: number; out: string } | void): Exec => (cmd, args, o) => {
  calls.push({ cmd, args, cwd: o.cwd });
  if (cmd === 'git' && args.includes('worktree')) mkdirSync(args[args.indexOf('add') + 1]!, { recursive: true });
  return onRun?.(args, o.cwd) ?? { code: 0, out: '' };
};
beforeEach(() => {
  repo = join(tmp, `r${n++}`);
  mkdirSync(repo, { recursive: true });
  calls = [];
  lines = [];
});
const log = (s: string) => lines.push(s);

describe('newBatch', () => {
  it('newBatch claims exactly size jobs and a second newBatch gets the next ones', () => {
    const m1 = newBatch({ style: 'toon', size: 2, repo, cells, exec: stubExec(), log, install: false });
    expect(m1.jobs.map((j) => j.key.id)).toEqual(['a/one', 'b/two']);
    expect(m1.jobs.every((j) => j.state === 'briefed' && j.rounds === 0)).toBe(true);
    const m2 = newBatch({ style: 'toon', size: 2, repo, cells, exec: stubExec(), log, install: false });
    expect(m2.jobs.map((j) => j.key.id)).toEqual(['c/three', 'd/four']);
    const c = readClaims(repo);
    expect(c.batches[m1.batch]!.keys).toEqual(['a/one/toon', 'b/two/toon']);
    expect(c.batches[m2.batch]!.branch).toBe(`fx/${m2.batch}`);
  });

  it('batch id increments (records and open claims both count)', () => {
    expect(nextBatchId(repo, 'toon')).toBe('b001-toon');
    writeRecord(join(repo, 'factory/batches/b004-toon.yaml'), { v: 1 });
    expect(nextBatchId(repo, 'realistic')).toBe('b005-realistic');
    const m = newBatch({ style: 'toon', size: 1, repo, cells, exec: stubExec(), log, install: false });
    expect(m.batch).toBe('b005-toon');
    expect(nextBatchId(repo, 'toon')).toBe('b006-toon'); // the claim of b005 counts before its PR merges
  });

  it('--name adds a slug to the batch id; ids without a name stay valid and still count', () => {
    writeRecord(join(repo, 'factory/batches/b002-toon.yaml'), { v: 1 });
    expect(nextBatchId(repo, 'toon', 'hits')).toBe('b003-toon-hits');
    expect(nextBatchId(repo, 'toon')).toBe('b003-toon');
    const m = newBatch({ style: 'toon', name: 'hits', size: 1, repo, cells, exec: stubExec(), log, install: false });
    expect(m.batch).toBe('b003-toon-hits');
    expect(m.branch).toBe('fx/b003-toon-hits');
    expect(nextBatchId(repo, 'toon')).toBe('b004-toon'); // a named claim counts toward the number
    expect(() => nextBatchId(repo, 'toon', 'Bad Name')).toThrow(/not a slug/); // negative control
  });

  it('worktree path and branch are printed, git called with -C', () => {
    const m = newBatch({ style: 'toon', size: 1, repo, cells, exec: stubExec(), log, install: false });
    const wt = join(repo, '.claude', 'worktrees', `fx-${m.batch}`);
    const git = calls.filter((c) => c.cmd === 'git');
    expect(git.length).toBeGreaterThan(0);
    for (const g of git) expect(g.args[0]).toBe('-C');
    expect(git.some((g) => g.args.join(' ').includes(`worktree add ${wt} -b fx/${m.batch} origin/main`))).toBe(true);
    expect(lines.join('\n')).toContain(wt.replace(/\\/g, '/'));
    expect(lines.join('\n')).toContain(`fx/${m.batch}`);
    // manifest in the worktree, brief under the batch scratch dir
    const mf = readRecord(join(wt, `factory/batches/${m.batch}.yaml`), BatchManifest);
    expect(mf.branch).toBe(`fx/${m.batch}`);
    const brief = readFileSync(join(wt, `out/factory/${m.batch}/briefs/a_one.md`), 'utf8');
    expect(brief).toContain('a/one brief');
  });

  it('a failed worktree add releases the claim', () => {
    const fail: Exec = (cmd, args, o) => (calls.push({ cmd, args, cwd: o.cwd }), { code: 1, out: 'fatal: boom' });
    expect(() => newBatch({ style: 'toon', size: 1, repo, cells, exec: fail, log, install: false })).toThrow(/worktree/);
    expect(readClaims(repo).batches).toEqual({});
  });
});

// ---- runBatch ----

const key = { id: 'a/one', style: 'toon' };
function batchRepo(state: 'briefed' | 'authored' = 'briefed'): string {
  const root = join(repo, 'wt');
  const put = (rel: string, text: string) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  put('effects/a/one/toon.fx.ts', '// effect');
  put('effects/a/one/toon.fx.json', JSON.stringify({ id: 'a/one', style: 'toon', defaultElement: 'fire' }));
  put('tools/factory/rules.json', readFileSync(join(repoRoot(), 'tools/factory/rules.json'), 'utf8'));
  writeRecord(join(root, 'factory/batches/b001-toon.yaml'), {
    v: 1, batch: 'b001-toon', style: 'toon', created: '2026-12-05', branch: 'fx/b001-toon', localFilter: 'on',
    jobs: [
      { key, cells: ['a/one:fire:toon:basic'], state, rounds: 0 },
      { key: { id: 'b/two', style: 'toon' }, cells: ['b/two:fire:toon:basic'], state: 'briefed', rounds: 0 },
    ],
  });
  return root;
}
/** Stub renderer: render:all writes one element dir with metrics.json under --out. */
const renderStub = (root: string): Exec =>
  stubExec((args) => {
    if (args.includes('render:all')) {
      const out = args[args.indexOf('--out') + 1]!;
      for (const el of ['fire', 'neutral']) {
        mkdirSync(join(root, out, 'a/one/toon', el), { recursive: true });
        writeFileSync(join(root, out, 'a/one/toon', el, 'metrics.json'), '{}');
      }
    }
  });
const report = (element: string, fail: boolean): CheckReport => ({
  v: 1, key, fxHash: 'h', element,
  results: [
    { name: 'schema', status: 'pass', detail: 'ok' },
    { name: 'budget', status: fail ? 'fail' : 'pass', detail: fail ? 'over the mobile budget (guess): drawCalls 9 > 6' : 'within' },
    { name: 'seam', status: 'n/a', detail: 'one-shot' },
  ],
});

describe('runBatch', () => {
  it('runBatch marks a job with a failing check as authored with the check named', async () => {
    const root = batchRepo();
    const res = await runBatch('b001-toon', {
      root, exec: renderStub(root), log, filter: 'off',
      check: (dir) => report(dir.split(/[\\/]/).pop()!, dir.endsWith('neutral')),
    });
    const j = res.manifest.jobs.find((x) => x.key.id === 'a/one')!;
    expect(j.state).toBe('authored');
    expect(j.note).toContain('budget');
    expect(j.checks!.find((c) => c.name === 'budget')).toMatchObject({ status: 'fail' });
    expect(j.checks!.find((c) => c.name === 'budget')!.detail).toContain('neutral');
    expect(res.actions.join('\n')).toMatch(/a\/one\/toon: fix: budget/);
    // the job without an effect file stays briefed and is named
    expect(res.manifest.jobs[1]!.state).toBe('briefed');
    expect(res.actions.join('\n')).toMatch(/b\/two\/toon: author: write effects\/b\/two\/toon\.fx\.ts/);
    // rendered twice (second = rerun dir), check.json written per element, manifest saved
    const renders = calls.filter((c) => c.args.includes('render:all')).map((c) => c.args[c.args.indexOf('--out') + 1]);
    expect(renders).toEqual(['out/factory/b001-toon/web', 'out/factory/b001-toon/web-rerun']);
    expect(existsSync(join(root, 'out/factory/b001-toon/web/a/one/toon/fire/check.json'))).toBe(true);
    expect(readRecord(join(root, 'factory/batches/b001-toon.yaml'), BatchManifest).jobs[0]!.state).toBe('authored');
  });

  it('a review recorded while batch run renders is not overwritten by the stale manifest copy', async () => {
    const root = batchRepo('authored');
    const mPath = join(root, 'factory/batches/b001-toon.yaml');
    const inner = renderStub(root);
    const exec: Exec = (cmd, args, o) => {
      if (args.includes('render:all')) {
        // like `factory review` on the other job, mid-render
        const cur = readRecord(mPath, BatchManifest);
        cur.jobs[1]!.state = 'passed';
        cur.jobs[1]!.rounds = 2;
        writeRecord(mPath, cur);
      }
      return inner(cmd, args, o);
    };
    const res = await runBatch('b001-toon', { root, exec, log, filter: 'off', check: (dir) => report(dir.split(/[\\/]/).pop()!, dir.endsWith('neutral')) });
    const disk = readRecord(mPath, BatchManifest);
    expect(disk.jobs[1]).toMatchObject({ state: 'passed', rounds: 2 });
    expect(res.manifest.jobs[1]!.state).toBe('passed');
    expect(disk.jobs[0]!.state).toBe('authored'); // this run's own change is kept
  });

  it('passing checks hand the job to the Jev filter, then an Opus critic brief is written', async () => {
    const root = batchRepo('authored');
    const seen: string[] = [];
    const res = await runBatch('b001-toon', {
      root, exec: renderStub(root), log, filter: 'jev',
      check: (dir) => report(dir.split(/[\\/]/).pop()!, false),
      critique: async (i) => {
        seen.push(i.darkSheet.replace(/\\/g, '/'));
        const s = { readability: 7, value_colour: 7, timing_weight: 7, layering_richness: 7, style_fidelity: 7, technical: 7 };
        return {
          v: 1, key: i.key, fxHash: 'h', round: i.round, critic: 'jev', model: 'jev', at: 'now',
          result: { effect_id: i.key.id, style: i.key.style, round: i.round, scores: s, mean: 7, style_checks: [], light_bg_ok: true, verdict: 'pass', fixes: [], notes: '' },
        } satisfies Review;
      },
      templateRoot: repoRoot(),
    });
    expect(seen).toEqual([`${root.replace(/\\/g, '/')}/out/factory/b001-toon/web/a/one/toon/fire/sheet.png`]);
    expect(existsSync(join(root, 'factory/reviews/a/one/toon/round-1-jev.json'))).toBe(true);
    const j = res.manifest.jobs[0]!;
    expect(j.state).toBe('critic'); // a Jev pass never makes the variant passed
    expect(existsSync(join(root, 'out/factory/b001-toon/critic/a/one/toon/round-1.md'))).toBe(true);
    expect(res.actions.join('\n')).toMatch(/a\/one\/toon: critic: round 1/);
  });

  it('a job sent back by a critic is not re-checked or re-critiqued until the effect changes', async () => {
    const root = batchRepo();
    const mPath = join(root, 'factory/batches/b001-toon.yaml');
    const m = readRecord(mPath, BatchManifest);
    m.jobs[0]!.rounds = 1;
    writeRecord(mPath, m);
    const fx = join(root, 'effects/a/one/toon.fx.json');
    const s = { readability: 5, value_colour: 7, timing_weight: 7, layering_richness: 7, style_fidelity: 7, technical: 7 };
    writeRecord(join(root, 'factory/reviews/a/one/toon/round-1-opus.json'), {
      v: 1, key, fxHash: fxHash(fx), round: 1, critic: 'opus', model: 'opus', at: 'now',
      result: { effect_id: 'a/one', style: 'toon', round: 1, scores: s, mean: 6.7, style_checks: [], light_bg_ok: true, verdict: 'revise', fixes: [{ criterion: 'readability', layer: null, change: 'brighter core' }], notes: '' },
    });
    const opts = { root, exec: renderStub(root), log, filter: 'off' as const, check: (dir: string) => report(dir.split(/[\\/]/).pop()!, false), templateRoot: repoRoot() };
    const res = await runBatch('b001-toon', opts);
    expect(res.manifest.jobs[0]!.state).toBe('briefed');
    expect(calls.some((c) => c.args.includes('render:all'))).toBe(false);
    expect(res.actions.join('\n')).toMatch(/a\/one\/toon: fix: critic round 1 \(opus\): brighter core/);
    // the author changes the effect: now it is checked and goes to round 2
    writeFileSync(fx, JSON.stringify({ id: 'a/one', style: 'toon', defaultElement: 'fire', fixed: true }));
    const res2 = await runBatch('b001-toon', opts);
    expect(res2.manifest.jobs[0]!.state).toBe('critic');
    expect(res2.actions.join('\n')).toMatch(/a\/one\/toon: critic: round 2/);
  });

  it('a Jev reject sends the job back to the author and uses no Opus round', async () => {
    const root = batchRepo('authored');
    const res = await runBatch('b001-toon', {
      root, exec: renderStub(root), log, filter: 'jev',
      check: (dir) => report(dir.split(/[\\/]/).pop()!, false),
      critique: async (i) => {
        const s = { readability: 3, value_colour: 5, timing_weight: 5, layering_richness: 5, style_fidelity: 5, technical: 5 };
        return {
          v: 1, key: i.key, fxHash: 'h', round: i.round, critic: 'jev', model: 'jev', at: 'now',
          result: { effect_id: i.key.id, style: i.key.style, round: i.round, scores: s, mean: 4.7, style_checks: [], light_bg_ok: true, verdict: 'revise', fixes: [{ criterion: 'readability', layer: null, change: 'brighter core' }], notes: '' },
        } satisfies Review;
      },
      templateRoot: repoRoot(),
    });
    const j = res.manifest.jobs[0]!;
    expect(j.state).toBe('briefed');
    expect(j.rounds).toBe(0);
    expect(existsSync(join(root, 'out/factory/b001-toon/critic/a/one/toon/round-1.md'))).toBe(false);
    expect(res.actions.join('\n')).toMatch(/a\/one\/toon: fix: critic round 1 \(jev\)/);
  });
});

describe('runBatch: stale jobs', () => {
  const s7 = { readability: 7, value_colour: 7, timing_weight: 7, layering_richness: 7, style_fidelity: 7, technical: 7 };
  const jevReview = (fx: string, round: 1 | 2 | 3): Review => ({
    v: 1, key, fxHash: fx, round, critic: 'jev', model: 'jev', at: 'now',
    result: { effect_id: 'a/one', style: 'toon', round, scores: s7, mean: 7, style_checks: [], light_bg_ok: true, verdict: 'pass', fixes: [], notes: '' },
  });
  const setup = (renderedHash: string | undefined) => {
    const root = batchRepo();
    const mPath = join(root, 'factory/batches/b001-toon.yaml');
    const m = readRecord(mPath, BatchManifest);
    Object.assign(m.jobs[0]!, { state: 'critic', renderedHash });
    writeRecord(mPath, m);
    const cur = fxHash(join(root, 'effects/a/one/toon.fx.json'));
    return { root, cur };
  };
  let critiqued: number;
  const opts = (root: string) => ({
    root, exec: renderStub(root), log, filter: 'jev' as const, templateRoot: repoRoot(),
    check: (dir: string) => report(dir.split(/[\/]/).pop()!, false),
    critique: async (i: { key: typeof key; round: 1 | 2 | 3 }) => (critiqued++, jevReview('h', i.round)),
  });
  beforeEach(() => { critiqued = 0; });

  it('a job in state critic whose effect changed since its render is re-rendered and its stale Jev record redone', async () => {
    const { root, cur } = setup('old-hash');
    writeRecord(join(root, 'factory/reviews/a/one/toon/round-1-jev.json'), jevReview('old-hash', 1));
    const res = await runBatch('b001-toon', opts(root));
    expect(calls.filter((c) => c.args.includes('render:all'))).toHaveLength(2);
    expect(res.manifest.jobs[0]!.renderedHash).toBe(cur);
    expect(critiqued).toBe(1);
    expect(readRecord(join(root, 'factory/reviews/a/one/toon/round-1-jev.json'), Review).fxHash).toBe('h');
  });

  it('stale is also found from the last review hash when the manifest has no renderedHash (old manifests)', async () => {
    const { root } = setup(undefined);
    writeRecord(join(root, 'factory/reviews/a/one/toon/round-1-jev.json'), jevReview('old-hash', 1));
    await runBatch('b001-toon', opts(root));
    expect(calls.some((c) => c.args.includes('render:all'))).toBe(true);
    expect(critiqued).toBe(1);
  });

  it('batch run rebuilds effects first: a .fx.ts edit (fx:build rewrites .fx.json) makes the job stale and re-rendered', async () => {
    const { root, cur } = setup(undefined);
    const mPath = join(root, 'factory/batches/b001-toon.yaml');
    const m = readRecord(mPath, BatchManifest);
    Object.assign(m.jobs[0]!, { renderedHash: cur }); // rendered from the current .fx.json
    writeRecord(mPath, m);
    writeRecord(join(root, 'factory/reviews/a/one/toon/round-1-jev.json'), jevReview(cur, 1));
    const fxJson = join(root, 'effects/a/one/toon.fx.json');
    const stub = renderStub(root);
    const exec: Exec = (cmd, args, o) => {
      if (args.includes('fx:build')) writeFileSync(fxJson, JSON.stringify({ id: 'a/one', style: 'toon', defaultElement: 'fire', edited: true }));
      return stub(cmd, args, o);
    };
    const res = await runBatch('b001-toon', { ...opts(root), exec });
    expect(calls.findIndex((c) => c.args.includes('fx:build'))).toBeLessThan(calls.findIndex((c) => c.args.includes('render:all')));
    expect(res.manifest.jobs[0]!.renderedHash).toBe(fxHash(fxJson));
    expect(res.manifest.jobs[0]!.renderedHash).not.toBe(cur);
  });

  it('negative control: an up-to-date job in state critic is neither re-rendered nor re-filtered', async () => {
    const { root, cur } = setup(undefined);
    writeRecord(join(root, 'factory/reviews/a/one/toon/round-1-jev.json'), jevReview(cur, 1));
    await runBatch('b001-toon', opts(root));
    expect(calls.some((c) => c.args.includes('render:all'))).toBe(false);
    expect(critiqued).toBe(0);
  });
});

describe('runBatch gate message', () => {
  it('one escalated cell is listed for the owner and the batch goes on (no whole-batch escalate message)', async () => {
    const root = batchRepo();
    const mPath = join(root, 'factory/batches/b001-toon.yaml');
    const m = readRecord(mPath, BatchManifest);
    m.jobs[0]!.state = 'escalated';
    m.jobs[0]!.rounds = 3;
    writeRecord(mPath, m);
    const res = await runBatch('b001-toon', { root, exec: renderStub(root), log, filter: 'off', templateRoot: repoRoot() });
    const text = res.actions.join('\n');
    expect(text).toMatch(/escalated cells.*a\/one\/toon/);
    expect(text).not.toMatch(/batch gate/);
    // negative control: two escalated cells below the pass threshold do raise the batch gate
    const m2 = readRecord(mPath, BatchManifest);
    m2.jobs[1]!.state = 'escalated';
    writeRecord(mPath, m2);
    const res2 = await runBatch('b001-toon', { root, exec: renderStub(root), log, filter: 'off', templateRoot: repoRoot() });
    expect(res2.actions.join('\n')).toMatch(/batch gate/);
  });
});
