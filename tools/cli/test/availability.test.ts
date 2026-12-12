import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { findEffects, listEffects, loadCore, repoRoot, showEffect } from '../src/core';

describe('runtime availability', () => {
  const root = mkdtempSync(join(tmpdir(), 'tavlei-fx-availability-'));
  afterAll(() => rmSync(root, { force: true, recursive: true }));
  cpSync(join(repoRoot, 'taxonomy'), join(root, 'taxonomy'), { recursive: true });
  const dir = join(root, 'effects/projectile/orb');
  mkdirSync(dir, { recursive: true });
  const variants = [
    ['aoe/firestorm', 'fire', 'toon'], // missing id
    ['projectile/orb', 'fire', 'realistic'], // matching file name, wrong FXIR style
    ['projectile/orb', 'dark', 'toon'], // absent element
    ['projectile/orb', 'ice', 'toon'],
    ['projectile/orb', 'ice', 'stylized_realistic'], // matching file name, wrong FXIR id
  ];
  const cells = variants.map(([id, element, style]) => ({
    key: [id, element, style, 'damage'].join(':'), id, element, style, intensity: 'damage',
  }));
  writeFileSync(join(root, 'catalog.yaml'), JSON.stringify({ cells }));
  for (const style of ['toon', 'realistic']) {
    writeFileSync(join(dir, style + '.fx.json'), JSON.stringify({
      id: 'projectile/orb', style: 'toon', elements: { ice: {}, fire: {} },
    }));
  }
  writeFileSync(join(dir, 'stylized_realistic.fx.json'), JSON.stringify({
    id: 'projectile/not_orb', style: 'stylized_realistic', elements: { ice: {} },
  }));
  writeFileSync(join(dir, 'extra.fx.json'), JSON.stringify({
    id: 'projectile/orb', style: 'extra', elements: { water: {} },
  }));
  const core = loadCore(root);
  it('resolves an authored style missing from the catalog', () => {
    expect(showEffect(core, 'projectile/orb:water')).toMatchObject({
      ok: true, cells: [], authored: ['effects/projectile/orb/extra.fx.json'],
    });
  });
  it('filters before ranking and applying the result limit', () => {
    expect(findEffects(core, 'orb', { limit: 1 }).hits.map(h => h.key)).toEqual([cells[3]!.key]);
    expect(findEffects(core, 'orb', { style: 'realistic' }).hits).toEqual([]);
  });
  it('lists only playable cells and reports only matching files', () => {
    expect(listEffects(core).effects).toEqual([{ id: 'projectile/orb', cells: 1 }]);
    // Fire exists in the authored file but has no catalog intensity.
    expect(showEffect(core, 'projectile/orb:fire')).toMatchObject({
      ok: true, cells: [], authored: ['effects/projectile/orb/toon.fx.json'],
    });
    expect(showEffect(core, 'projectile/orb:dark').ok).toBe(false);
    expect(showEffect(core, 'projectile/orb:ice')).toMatchObject({
      authored: ['effects/projectile/orb/toon.fx.json'],
    });
    expect(showEffect(core, 'aoe/firestorm').ok).toBe(false);
    const status = showEffect(core, 'status/burn');
    expect(!status.ok && status.didYouMean.includes('status/burn')).toBe(false);
  });
  it('reports exact authored pairs without inventing intensities or mixing styles', () => {
    const r = showEffect(core, 'projectile/orb');
    expect(r.ok && r.variants).toEqual([
      { style: 'extra', element: 'water' },
      { style: 'toon', element: 'fire' },
      { style: 'toon', element: 'ice' },
    ]);
    expect(r.ok && r.cells).toHaveLength(1);
  });
});

it('discovers authored styles and extra palettes without indexing informational neutral', () => {
  const core = loadCore(repoRoot);
  const hits = findEffects(core, 'summon tech', { style: 'stylized_realistic' }).hits;
  expect(hits.map(h => h.key)).toContain('magic_circle/summon:tech:stylized_realistic:basic');
  expect(showEffect(core, 'slash/claw:ice')).toMatchObject({ ok: true });
  // Exact lookup exposes authored variants, but search does not recommend informational neutral.
  expect(showEffect(core, 'slash/claw:neutral')).toMatchObject({ ok: true, cells: [] });
  expect(core.index.cells.some(c => c.id === 'slash/claw' && c.element === 'neutral')).toBe(false);
  expect(showEffect(core, 'telegraph/circle:neutral').ok).toBe(true);
  expect(showEffect(core, 'telegraph/circle:fire').ok).toBe(true);
  expect(core.index.cells.filter(c => c.id === 'slash/arc' && c.style === 'toon' && c.element === 'physical')
    .map(c => c.intensity).sort()).toEqual(['basic', 'damage']);
  const extra = core.index.cells.find(c => c.key === 'magic_circle/summon:tech:stylized_realistic:basic');
  expect(extra?.rank).toBeUndefined();
  expect(extra?.demand).toBeUndefined();
});
