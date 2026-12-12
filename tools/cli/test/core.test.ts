import { describe, expect, it, vi } from 'vitest';
import { loadCore, findEffects, showEffect, listEffects, parseId } from '../src/core';

const core = loadCore();

describe('parseId', () => {
  it('splits the short form', () => {
    expect(parseId('projectile/orb:fire')).toEqual({ id: 'projectile/orb', element: 'fire' });
    expect(parseId('projectile/orb')).toEqual({ id: 'projectile/orb' });
  });
});

describe('findEffects', () => {
  it('resolves every authored ID and element/style before limiting', () => {
    for (const id of new Set(core.index.cells.map(c => c.id))) {
      const hits = findEffects(core, id).hits;
      expect(hits.length, id).toBeGreaterThan(0);
      expect(hits.every(h => h.id === id), id).toBe(true);
    }
    for (const { id, style, element } of core.index.cells) {
      const query = id + ':' + element;
      expect(findEffects(core, id, { style, limit: 1 }).hits[0]).toMatchObject({ id, style });
      expect(findEffects(core, query, { limit: 1 }).hits[0]).toMatchObject({ id, element });
      const { hits } = findEffects(core, query, { style, limit: 1 });
      expect(hits[0], query + ' ' + style).toMatchObject({ id, style, element });
    }
  });
  it('does not substitute a different ID, element or style on exact misses', () => {
    const typo = findEffects(core, 'projectile/orbb:fire');
    expect(typo.hits).toEqual([]);
    expect(typo.didYouMean).toContain('projectile/orb');
    const missing = findEffects(core, 'slash/claw:water', { style: 'toon' });
    expect(missing.hits).toEqual([]);
    expect(missing.didYouMean).toContain('slash/claw:physical');
    expect(findEffects(core, 'magic_circle/summon:tech', { style: 'toon' }).hits).toEqual([]);
    expect(findEffects(core, 'slash/claw:neutral').hits).toEqual([]);
  });
  it('retains both intensities and leaves mixed text to phrase search', () => {
    const exact = findEffects(core, '  slash/arc:physical  ', { style: 'toon' });
    expect(exact.hits.map(h => h.intensity).sort()).toEqual(['basic', 'damage']);
    expect(findEffects(core, 'projectile/orbb fireball').hits[0]?.id).toBe('projectile/orb');
  });
  it('finds a fireball', () => {
    const r = findEffects(core, 'fireball', { limit: 3 });
    expect(r.hits.length).toBeGreaterThan(0);
    expect(r.hits.length).toBeLessThanOrEqual(3);
    expect(r.hits[0]!.id).toBe('projectile/orb');
    expect(r.hits[0]!.element).toBe('fire');
    expect(r.didYouMean).toEqual([]);
  });
  it('filters by style', () => {
    const r = findEffects(core, 'fireball', { style: 'toon' });
    expect(r.hits.every((h) => h.style === 'toon')).toBe(true);
  });
  it('suggests names for a mistyped word when nothing matches', () => {
    const r = findEffects(core, 'projectle');
    expect(r.hits).toEqual([]);
    expect(r.didYouMean).toContain('projectile');
  });
});

describe('showEffect', () => {
  it('shows an id with its cells', () => {
    const r = showEffect(core, 'projectile/orb');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.id).toBe('projectile/orb');
      expect(r.cells.length).toBeGreaterThan(1);
      expect(r.authored.some((p) => p.endsWith('toon.fx.json'))).toBe(true);
    }
  });
  it('narrows with the short form', () => {
    const r = showEffect(core, 'projectile/orb:fire');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.cells.every((c) => c.element === 'fire')).toBe(true);
  });
  it('suggests for an unknown id', () => {
    const r = showEffect(core, 'projectle/orb');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.didYouMean).toContain('projectile/orb');
  });
});

describe('listEffects', () => {
  it('lists all effect ids, optionally by role', () => {
    const all = listEffects(core, {});
    const nova = listEffects(core, { role: 'nova' });
    expect(nova.effects.length).toBeGreaterThan(0);
    expect(nova.effects.length).toBeLessThan(all.effects.length);
    expect(nova.effects.every((e) => e.id.startsWith('nova/'))).toBe(true);
  });
  it('suggests for an unknown role', () => {
    const r = listEffects(core, { role: 'projectle' });
    expect(r.effects).toEqual([]);
    expect(r.didYouMean).toContain('projectile');
  });
});

// Negative control: the did-you-mean tests above must fail if suggest is gone.
describe('negative control', () => {
  it('fails without suggest', async () => {
    vi.resetModules();
    vi.doMock('@tavlei-fx/spec', async (orig) => ({ ...(await orig<object>()), suggest: () => [] }));
    const broken = await import('../src/core');
    const c = broken.loadCore();
    expect(broken.findEffects(c, 'projectle').didYouMean).not.toContain('projectile');
    const s = broken.showEffect(c, 'projectle/orb');
    expect(!s.ok && s.didYouMean.includes('projectile/orb')).toBe(false);
    vi.doUnmock('@tavlei-fx/spec');
  });
});
