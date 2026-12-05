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

describe('grammar', () => {
  it('"In play it a thing leaves" becomes "In play, a thing leaves"; normal reads are untouched', () => {
    const c = { ...cell('physical', 'x'), id: 'death/poof', key: 'death/poof:physical:toon:basic', brief: 'In play it a thing leaves the world; it clears.\nIn play it tells the player the hit landed.\n' };
    const j = jobsFromCatalog([c])[0]!;
    const t = renderAuthorBrief(j, { batch: 'b', worktree: 'w', style: 'toon', root: tmp });
    expect(t).toContain('In play, a thing leaves the world');
    expect(t).not.toContain('In play it a thing');
    expect(t).toContain('In play it tells the player');
  });
});

describe('closestEffect', () => {
  it('prefers same role and style, then same role, then same style', () => {
    put('effects/impact/ring/realistic.fx.ts');
    put('effects/pickup/coin/toon.fx.ts');
    expect(closestEffect('impact/spark', 'toon', tmp)).toBe('effects/impact/ring/realistic.fx.ts');
    put('effects/impact/wave/toon.fx.ts');
    expect(closestEffect('impact/spark', 'toon', tmp)).toBe('effects/impact/wave/toon.fx.ts');
    expect(closestEffect('status/burn', 'toon', tmp)).toBe('effects/pickup/coin/toon.fx.ts'); // shares anatomy layers; not just the first path
    expect(closestEffect('status/burn', 'anime', tmp)).toBeNull();
  });

  it('picks the nearest by role group and anatomy, not the first path in sort order', () => {
    const t = mkdtempSync(join(tmpdir(), 'factory-closest-'));
    const mk = (rel: string) => { mkdirSync(dirname(join(t, rel)), { recursive: true }); writeFileSync(join(t, rel), ''); };
    mk('effects/beam/pillar/toon.fx.ts'); // sorts first, but is far from a slash
    mk('effects/impact/spark/toon.fx.ts');
    mk('effects/weapon_trail/ribbon/toon.fx.ts'); // same group (melee) as slash
    const near = closestEffect('slash/arc', 'toon', t);
    expect(near).toBe('effects/weapon_trail/ribbon/toon.fx.ts');
    // negative control: only beam/pillar shipped -> it is still the answer, because nothing else exists
    const only = mkdtempSync(join(tmpdir(), 'factory-closest-'));
    mkdirSync(join(only, 'effects/beam/pillar'), { recursive: true });
    writeFileSync(join(only, 'effects/beam/pillar/toon.fx.ts'), '');
    expect(closestEffect('slash/arc', 'toon', only)).toBe('effects/beam/pillar/toon.fx.ts');
  });

  it('a same-group effect beats an unrelated one of the same style', () => {
    const t = mkdtempSync(join(tmpdir(), 'factory-closest-'));
    for (const r of ['aoe/ring', 'beam/pillar', 'slash/sweep']) {
      mkdirSync(join(t, 'effects', r), { recursive: true });
      writeFileSync(join(t, 'effects', r, 'toon.fx.ts'), '');
    }
    expect(closestEffect('slash/arc', 'toon', t)).toBe('effects/slash/sweep/toon.fx.ts');
  });
});
