import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { loadCatalogCells, claim, jobsFromCatalog, nextJobs, pruneClaims, readClaims, variantStatus, type CatalogCell } from '../src/queue';
import { fxHash } from '../src/repo';
import { writeRecord } from '../src/records';

const tmp = mkdtempSync(join(tmpdir(), 'factory-queue-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const cell = (id: string, style: string, element: string, rank: number, needs?: string[]): CatalogCell => ({
  key: `${id}:${element}:${style}:basic`, id, element, style, intensity: 'basic', rank, ...(needs ? { needs } : {}),
});

let repo: string;
let n = 0;
beforeEach(() => {
  repo = join(tmp, `r${n++}`);
  mkdirSync(repo, { recursive: true });
});
const put = (rel: string, text: string) => {
  mkdirSync(dirname(join(repo, rel)), { recursive: true });
  writeFileSync(join(repo, rel), text);
};
const key = { id: 'impact/spark', style: 'toon' };
const hash = () => fxHash(join(repo, 'effects/impact/spark/toon.fx.json'));
const scores = (v: number) => ({ readability: v, value_colour: v, timing_weight: v, layering_richness: v, style_fidelity: v, technical: v });
const review = (fxHash: string, verdict: 'pass' | 'revise', v: number, round: 1 | 2 | 3 = 1) => ({
  v: 1, key, fxHash, round, critic: 'opus', model: 'm', at: '2026-12-05T00:00:00Z',
  result: { effect_id: key.id, style: key.style, round, scores: scores(v), mean: v, style_checks: [], light_bg_ok: true, verdict, fixes: [], notes: '' },
});
const pick = (fxHash: string, verdict: string, at = '2026-12-05T01:00:00Z') => ({
  v: 1, batch: 'b1', picker: 'x', picks: [{ effect: key.id, style: key.style, fxHash, verdict, at }],
});

describe('jobsFromCatalog', () => {
  it('groups cells by id+style, rank = min cell rank, sorted by rank, stable', () => {
    const cells = [cell('a/x', 'toon', 'fire', 5), cell('b/y', 'toon', 'ice', 2), cell('a/x', 'toon', 'ice', 3), cell('a/x', 'realistic', 'fire', 1, ['flipbook'])];
    const jobs = jobsFromCatalog(cells);
    expect(jobs.map((j) => `${j.key.id}/${j.key.style}`)).toEqual(['a/x/realistic', 'b/y/toon', 'a/x/toon']);
    expect(jobs[2]!.rank).toBe(3);
    expect(jobs[2]!.cells).toHaveLength(2);
    expect(jobs[0]!.needs).toEqual(['flipbook']);
    expect(jobsFromCatalog(cells)).toEqual(jobs);
  });

  it('one cell per element: a core basic cell and a generated damage cell of the same element give one cell (core wins)', () => {
    const gen = { ...cell('slash/arc', 'toon', 'physical', 76), intensity: 'damage', key: 'slash/arc:physical:toon:damage' };
    const core = { ...cell('slash/arc', 'toon', 'physical', 9), core: true };
    for (const cells of [[core, gen], [gen, core]]) {
      const j = jobsFromCatalog(cells)[0]!;
      expect(j.cells.map((c) => c.key)).toEqual([core.key]);
      expect(j.rank).toBe(9);
    }
    // negative control: different elements stay separate
    expect(jobsFromCatalog([core, { ...gen, element: 'fire', key: 'slash/arc:fire:toon:damage' }])[0]!.cells).toHaveLength(2);
  });

  it('keeps the 1760 base cells and 905 jobs and adds one job per explicit variant spec', () => {
    const cells = loadCatalogCells(join(import.meta.dirname, '../../../catalog.yaml'));
    const roles = parseYaml(readFileSync(join(import.meta.dirname, '../../../taxonomy/role.yaml'), 'utf8')) as {
      values: Array<{ id: string; variant_specs?: Record<string, [string, string, string]> }>;
    };
    const expected = new Map(roles.values.flatMap(role =>
      Object.entries(role.variant_specs ?? {}).map(([variant, [style, element, intensity]]) => {
        const id = role.id + '/' + variant;
        return [id, [id, element, style, intensity].join(':')] as const;
      }),
    ));
    const base = cells.filter(c => !expected.has(c.id));
    expect(base).toHaveLength(1760);
    expect(jobsFromCatalog(base)).toHaveLength(905);
    const additions = cells.filter(c => expected.has(c.id));
    expect(additions.map(c => c.key).sort()).toEqual([...expected.values()].sort());
    expect(jobsFromCatalog(cells)).toHaveLength(905 + expected.size);
  });
});

describe('nextJobs', () => {
  const cells = [cell('a/x', 'toon', 'fire', 1), cell('b/y', 'realistic', 'ice', 2, ['flipbook']), cell('c/z', 'toon', 'ice', 3)];
  const catalogYaml = () => {
    writeRecord(join(repo, 'catalog.yaml'), { cells });
  };

  it('skips realistic jobs whose needs are in skipNeeds', () => {
    catalogYaml();
    const all = nextJobs(10, { repo, cells });
    expect(all).toHaveLength(3);
    const skipped = nextJobs(10, { repo, cells, skipNeeds: ['flipbook'] });
    expect(skipped.map((j) => j.key.id)).toEqual(['a/x', 'c/z']);
    expect(nextJobs(10, { repo, cells, style: 'realistic' }).map((j) => j.key.id)).toEqual(['b/y']);
    expect(nextJobs(1, { repo, cells })).toHaveLength(1);
  });

  it('a claimed job is not returned (Review Focus 1: two batches, one variant)', () => {
    claim('b1', [{ id: 'a/x', style: 'toon' }], { repo });
    const second = nextJobs(10, { repo, cells });
    expect(second.map((j) => j.key.id)).not.toContain('a/x');
    // the second batch's own claim call also skips the taken variant
    const got = claim('b2', [{ id: 'a/x', style: 'toon' }, { id: 'c/z', style: 'toon' }], { repo });
    expect(got.map((k) => k.id)).toEqual(['c/z']);
  });

  it('pruneClaims releases claims of closed batches only', () => {
    claim('open1', [{ id: 'a/x', style: 'toon' }], { repo });
    claim('gone1', [{ id: 'c/z', style: 'toon' }], { repo });
    expect(pruneClaims((b) => b === 'open1', { repo })).toEqual(['gone1']);
    expect(Object.keys(readClaims(repo).batches)).toEqual(['open1']);
    expect(nextJobs(10, { repo, cells }).map((j) => j.key.id)).toContain('c/z');
  });

  it('a rework job is back in nextJobs', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'picks/b1.yaml'), pick(hash(), 'rework'));
    const spark = [cell('impact/spark', 'toon', 'fire', 1)];
    expect(variantStatus(key, repo, readClaims(repo))).toBe('rework');
    expect(nextJobs(5, { repo, cells: spark }).map((j) => j.key.id)).toEqual(['impact/spark']);
  });

  it('a rework job already claimed by another batch is not returned twice', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'picks/b1.yaml'), pick(hash(), 'rework'));
    claim('b2', [key], { repo });
    expect(nextJobs(5, { repo, cells: [cell('impact/spark', 'toon', 'fire', 1)] })).toEqual([]);
  });
});

describe('variantStatus', () => {
  const st = () => variantStatus(key, repo, readClaims(repo));

  it('walks todo -> claimed -> authored -> reviewed -> parity -> picked', () => {
    expect(st()).toBe('todo');
    claim('b1', [key], { repo });
    expect(st()).toBe('claimed');
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    expect(st()).toBe('authored');
    writeRecord(join(repo, 'factory/reviews/impact/spark/toon/round-1.json'), review(hash(), 'pass', 8));
    expect(st()).toBe('reviewed');
    writeRecord(join(repo, 'factory/parity/impact/spark/toon.json'), { v: 1, key, fxHash: hash(), at: 't', thresholds: 'guess', engines: { web: 'pass', unity: 'pass' }, failures: [] });
    expect(st()).toBe('parity');
    writeRecord(join(repo, 'picks/b1.yaml'), pick(hash(), 'yes'));
    expect(st()).toBe('picked');
  });

  it('local-filter pass alone -> still authored, not reviewed', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'factory/reviews/impact/spark/toon/round-1.json'), { ...review(hash(), 'pass', 8), critic: 'local' });
    expect(st()).toBe('authored');
  });

  it('T8 file names: round-1-opus.json pass -> reviewed; round-1-jev.json pass alone -> authored', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'factory/reviews/impact/spark/toon/round-1-jev.json'), { ...review(hash(), 'pass', 8), critic: 'jev' });
    expect(st()).toBe('authored');
    writeRecord(join(repo, 'factory/reviews/impact/spark/toon/round-1-opus.json'), review(hash(), 'pass', 8));
    expect(st()).toBe('reviewed');
  });

  it('a failing review keeps the variant authored', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'factory/reviews/impact/spark/toon/round-1.json'), review(hash(), 'revise', 5));
    expect(st()).toBe('authored');
  });

  it('review with an old fxHash -> authored (Review Focus 2)', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'factory/reviews/impact/spark/toon/round-1.json'), review(hash(), 'pass', 8));
    expect(st()).toBe('reviewed');
    put('effects/impact/spark/toon.fx.json', '{"a":2}');
    expect(st()).toBe('authored');
  });

  it('stale parity record and stale pick fall back to authored', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'factory/parity/impact/spark/toon.json'), { v: 1, key, fxHash: 'f'.repeat(64), at: 't', thresholds: 'guess', engines: { web: 'pass', unity: 'pass' }, failures: [] });
    writeRecord(join(repo, 'picks/b1.yaml'), pick('f'.repeat(64), 'yes'));
    expect(st()).toBe('authored');
  });

  it('latest current-hash pick wins; no and rework map to rejected and rework', () => {
    put('effects/impact/spark/toon.fx.json', '{"a":1}');
    writeRecord(join(repo, 'picks/b1.yaml'), pick(hash(), 'no', '2026-12-05T01:00:00Z'));
    expect(st()).toBe('rejected');
    writeRecord(join(repo, 'picks/b2.yaml'), pick(hash(), 'rework', '2026-12-05T02:00:00Z'));
    expect(st()).toBe('rework');
  });
});
