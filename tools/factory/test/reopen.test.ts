import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { reopenBatch } from '../src/commands/reopen';
import { planCriticBriefs } from '../src/critic';
import { BatchManifest, readRecord, writeRecord } from '../src/records';
import { repoRoot } from '../src/repo';
import { BAD, review } from './helpers';

const k = (id: string) => ({ id, style: 'toon' });
const rev = (id: string, round: 1 | 2 | 3, critic: 'jev' | 'opus') => ({ ...review(round, 'opus', BAD), key: k(id), critic });

function setup() {
  const root = mkdtempSync(join(tmpdir(), 'fx-reopen-'));
  writeRecord(join(root, 'tools/factory/rules.json'), JSON.parse(readFileSync(join(repoRoot(), 'tools/factory/rules.json'), 'utf8')));
  const m: BatchManifest = {
    v: 1, batch: 'b1', style: 'toon', created: 'x', branch: 'b1', localFilter: 'on',
    jobs: ['projectile/jev', 'projectile/opus', 'projectile/ok'].map((id) => ({ key: k(id), cells: [], state: 'escalated' as const, rounds: 3 })),
  };
  m.jobs[2]!.state = 'passed';
  writeRecord(join(root, 'factory/batches/b1.yaml'), m);
  for (let r = 1 as 1 | 2 | 3; r <= 3; r++) {
    writeRecord(join(root, `factory/reviews/projectile/jev/toon/round-${r}-jev.json`), rev('projectile/jev', r, 'jev'));
    writeRecord(join(root, `factory/reviews/projectile/opus/toon/round-${r}-opus.json`), rev('projectile/opus', r, 'opus'));
  }
  return root;
}
const jobs = (root: string) => readRecord(join(root, 'factory/batches/b1.yaml'), BatchManifest).jobs;

describe('factory reopen', () => {
  it('re-opens only jobs escalated by a filter alone; an Opus final-round fail stays escalated', () => {
    const root = setup();
    expect(reopenBatch(root, 'b1')).toEqual(['projectile/jev/toon']);
    const [a, b, c] = jobs(root);
    expect(a).toMatchObject({ state: 'authored', rounds: 2 });
    expect(a!.renderedHash).toBeUndefined();
    expect(b!.state).toBe('escalated'); // negative control
    expect(c!.state).toBe('passed');
  });
  it('named variants only; unknown name is an error; a named Opus-escalated job is not touched', () => {
    const root = setup();
    expect(reopenBatch(root, 'b1', ['projectile/opus/toon'])).toEqual([]);
    expect(() => reopenBatch(root, 'b1', ['projectile/nope/toon'])).toThrow(/not in batch/);
    expect(reopenBatch(root, 'b1', ['projectile/jev/toon'])).toEqual(['projectile/jev/toon']);
  });
  it('after reopen and re-render (state critic) the final-round Opus brief is written', () => {
    const root = setup();
    reopenBatch(root, 'b1');
    const m = readRecord(join(root, 'factory/batches/b1.yaml'), BatchManifest);
    m.jobs[0]!.state = 'critic'; // what batch run does after a clean render
    const rules = JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8'));
    expect(planCriticBriefs(root, m, rules, repoRoot()).map((p) => `${p.key.id}#${p.round}`)).toEqual(['projectile/jev#3']);
  });
});
