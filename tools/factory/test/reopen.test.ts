import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { reopenBatch } from '../src/commands/reopen';
import { planCriticBriefs } from '../src/critic';
import { BatchManifest, Review, readRecord, writeRecord } from '../src/records';
import { repoRoot } from '../src/repo';
import { BAD, review } from './helpers';

const k = (id: string) => ({ id, style: 'toon' });
const rev = (id: string, round: 1 | 2 | 3, critic: 'jev' | 'opus', notes?: string): Review => {
  const r = review(round, 'opus', BAD);
  return { ...r, key: k(id), critic, result: notes && 'verdict' in r.result ? { ...r.result, notes } : r.result };
};
const put = (root: string, id: string, r: Review) => writeRecord(join(root, `factory/reviews/${id}/toon/round-${r.round}-${r.critic}.json`), r);
const IDS = ['projectile/jev', 'projectile/opus', 'projectile/ok', 'projectile/late', 'projectile/neu'];

function setup() {
  const root = mkdtempSync(join(tmpdir(), 'fx-reopen-'));
  writeRecord(join(root, 'tools/factory/rules.json'), JSON.parse(readFileSync(join(repoRoot(), 'tools/factory/rules.json'), 'utf8')));
  const m: BatchManifest = {
    v: 1, batch: 'b1', style: 'toon', created: 'x', branch: 'b1', localFilter: 'on',
    jobs: IDS.map((id) => ({ key: k(id), cells: [`${id}:fire:toon:basic`], state: 'escalated' as const, rounds: 3 })),
  };
  m.jobs[2]!.state = 'passed';
  writeRecord(join(root, 'factory/batches/b1.yaml'), m);
  for (const r of [1, 2, 3] as const) {
    put(root, 'projectile/jev', rev('projectile/jev', r, 'jev')); // old rule: three Jev rejects escalated it
    put(root, 'projectile/opus', rev('projectile/opus', r, 'opus', 'frame 3 is muddy')); // a real escalation
    put(root, 'projectile/neu', rev('projectile/neu', r, 'opus', r === 3 ? 'the neutral element is flat' : 'x'));
  }
  // old rule: Jev rounds 1 and 2 used up rounds, Opus saw it once, at "round 3"
  put(root, 'projectile/late', rev('projectile/late', 1, 'jev'));
  put(root, 'projectile/late', rev('projectile/late', 2, 'jev'));
  put(root, 'projectile/late', rev('projectile/late', 3, 'opus'));
  return root;
}
const jobs = (root: string) => Object.fromEntries(readRecord(join(root, 'factory/batches/b1.yaml'), BatchManifest).jobs.map((j) => [j.key.id, j]));

describe('factory reopen', () => {
  it('re-opens jobs escalated under the old rules; a real Opus final-round fail stays escalated (negative control)', () => {
    const root = setup();
    expect(reopenBatch(root, 'b1').sort()).toEqual(['projectile/jev/toon (filter-only)', 'projectile/late/toon (rounds-used-by-filters)', 'projectile/neu/toon (neutral-only)']);
    const j = jobs(root);
    expect(j['projectile/jev']).toMatchObject({ state: 'authored', rounds: 0, filterRejects: 5 });
    expect(j['projectile/jev']!.renderedHash).toBeUndefined();
    expect(j['projectile/opus']!.state).toBe('escalated');
    expect(j['projectile/ok']!.state).toBe('passed');
  });
  it('named variants only; unknown name is an error; a named real escalation is not touched', () => {
    const root = setup();
    expect(reopenBatch(root, 'b1', ['projectile/opus/toon'])).toEqual([]);
    expect(() => reopenBatch(root, 'b1', ['projectile/nope/toon'])).toThrow(/not in batch/);
    expect(reopenBatch(root, 'b1', ['projectile/jev/toon'])).toEqual(['projectile/jev/toon (filter-only)']);
    expect(jobs(root)['projectile/late']!.state).toBe('escalated');
  });
  it('after reopen the next Opus brief has the right round: filter-only 1, rounds-used 2 (Opus reviews renumbered), neutral-only 3', () => {
    const root = setup();
    reopenBatch(root, 'b1');
    const m = readRecord(join(root, 'factory/batches/b1.yaml'), BatchManifest);
    for (const j of m.jobs) if (j.state === 'authored') j.state = 'critic'; // what batch run does after a clean render
    const rules = JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8'));
    expect(planCriticBriefs(root, m, rules, repoRoot()).map((p) => `${p.key.id}#${p.round}`).sort()).toEqual(['projectile/jev#1', 'projectile/late#2', 'projectile/neu#3']);
    expect(readRecord(join(root, 'factory/reviews/projectile/late/toon/round-1-opus.json'), Review).result).toMatchObject({ round: 1 });
    expect(existsSync(join(root, 'factory/reviews/projectile/late/toon/round-3-opus.json'))).toBe(false);
    // the set-aside neutral review is kept, only renamed
    expect(existsSync(join(root, 'factory/reviews/projectile/neu/toon/round-3-opus.json.set-aside-neutral'))).toBe(true);
  });
  it('a neutral complaint on a job whose catalog cell IS neutral stays escalated', () => {
    const root = setup();
    const m = readRecord(join(root, 'factory/batches/b1.yaml'), BatchManifest);
    m.jobs[4]!.cells = ['projectile/neu:neutral:toon:basic'];
    writeRecord(join(root, 'factory/batches/b1.yaml'), m);
    expect(reopenBatch(root, 'b1', ['projectile/neu/toon'])).toEqual([]);
  });
});
