import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { closestEffect, renderAuthorBrief } from '../src/brief';
import { jobsFromCatalog, type CatalogCell } from '../src/queue';

const tmp = mkdtempSync(join(tmpdir(), 'factory-brief-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const put = (rel: string) => {
  mkdirSync(dirname(join(tmp, rel)), { recursive: true });
  writeFileSync(join(tmp, rel), '');
};

const cell = (element: string, brief: string): CatalogCell => ({
  key: `impact/spark:${element}:toon:basic`, id: 'impact/spark', element, style: 'toon', intensity: 'basic', rank: 1, brief,
});

describe('renderAuthorBrief', () => {
  const job = jobsFromCatalog([cell('physical', 'Burst where a hit lands.\nSpark, flash, small ring.\n'), cell('fire', 'Fire hit: embers and a hot flash.\n')])[0]!;
  const text = renderAuthorBrief(job, { batch: 'b001-toon', worktree: 'W:/wt/fx-b001-toon', style: 'toon', root: tmp });

  it('brief contains every cell brief of the job and the style guide path', () => {
    expect(text).toContain('Burst where a hit lands.\nSpark, flash, small ring.');
    expect(text).toContain('Fire hit: embers and a hot flash.');
    expect(text).toContain('impact/spark:physical:toon:basic');
    expect(text).toContain('impact/spark:fire:toon:basic');
    expect(text).toContain('docs/style/toon.md');
    expect(text).not.toMatch(/\{\{\w+\}\}/);
  });

  it('brief says budgets are guesses', () => {
    expect(text).toMatch(/mobile \(guess\): peak particles \d+/);
    expect(text).toMatch(/budgets are a \*\*guess\*\*/);
  });

  it('names element ramps, the commands with the batch render root, the texture order and the rules', () => {
    expect(text).toContain('- physical: #2a2420');
    expect(text).toContain('- fire:');
    expect(text).toContain('npm run render:all -- --engine web --only impact/spark --checks --out out/factory/b001-toon/web');
    expect(text).toContain('--out out/factory/b001-toon/web-rerun');
    expect(text).toContain('npm run factory -- check out/factory/b001-toon/web --only impact/spark');
    expect(text).toContain('npm run factory -- texture order');
    expect(text).toContain('git -C W:/wt/fx-b001-toon branch --show-current');
    expect(text).toContain('fx/b001-toon');
    expect(text).toMatch(/No Co-Authored-By/);
    expect(text).toMatch(/at most 15 lines/);
  });
});

describe('closestEffect', () => {
  it('prefers same role and style, then same role, then same style', () => {
    put('effects/impact/ring/realistic.fx.ts');
    put('effects/pickup/coin/toon.fx.ts');
    expect(closestEffect('impact/spark', 'toon', tmp)).toBe('effects/impact/ring/realistic.fx.ts');
    put('effects/impact/wave/toon.fx.ts');
    expect(closestEffect('impact/spark', 'toon', tmp)).toBe('effects/impact/wave/toon.fx.ts');
    expect(closestEffect('status/burn', 'toon', tmp)).toBe('effects/impact/wave/toon.fx.ts');
    expect(closestEffect('status/burn', 'anime', tmp)).toBeNull();
  });
});
