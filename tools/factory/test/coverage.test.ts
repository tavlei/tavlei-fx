import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { STALE_CLAIM_HOURS, coverageByStyle, formatStale, fxExistsIn, staleClaims, summaryLine } from '../src/coverage';
import { claim, readClaims, type CatalogCell, type Claims } from '../src/queue';

const cell = (id: string, style: string, element: string): CatalogCell => ({ key: `${id}:${element}:${style}:basic`, id, element, style, intensity: 'basic' });
// Fixture catalog: toon has 3 distinct ids (impact/spark twice: two elements), realistic has 2.
const cells = [
  cell('impact/spark', 'toon', 'physical'), cell('impact/spark', 'toon', 'fire'), cell('impact/magic', 'toon', 'arcane'), cell('heal/burst', 'toon', 'arcane'),
  cell('impact/spark', 'realistic', 'physical'), cell('heal/burst', 'realistic', 'arcane'),
];
const onMain = new Set(['impact/spark/toon', 'impact/spark/realistic']);
const fxExists = (id: string, style: string) => onMain.has(`${id}/${style}`);

const now = new Date('2026-12-06T12:00:00Z');
const ago = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
const claims = (b: Record<string, { branch: string; keys: string[]; at?: string }>): Claims => ({ v: 1, batches: b });

describe('coverageByStyle', () => {
  it('counts distinct role/variant per style against effects present', () => {
    expect(coverageByStyle(cells, fxExists)).toEqual([
      { style: 'realistic', catalog: 2, landed: 1 },
      { style: 'toon', catalog: 3, landed: 1 },
    ]);
  });
  it('is empty for an empty catalog', () => expect(coverageByStyle([], fxExists)).toEqual([]));
});

describe('staleClaims', () => {
  const old = { branch: 'fx/b1-toon', keys: ['impact/magic/toon', 'heal/burst/toon'], at: ago(STALE_CLAIM_HOURS + 20) };
  it('lists an old claim whose cells are not in main, with age and counts', () => {
    const [s] = staleClaims(claims({ 'b1-toon': old }), { now, fxExists });
    expect(s).toMatchObject({ batch: 'b1-toon', branch: 'fx/b1-toon', cells: 2, landed: 0 });
    expect(s!.ageHours).toBeCloseTo(STALE_CLAIM_HOURS + 20);
  });
  it('negative control: a claim younger than the threshold is not listed', () => {
    const young = { ...old, at: ago(STALE_CLAIM_HOURS - 1) };
    expect(staleClaims(claims({ 'b1-toon': young }), { now, fxExists })).toEqual([]);
  });
  it('does not list an old claim whose cells all landed', () => {
    const landed = { branch: 'fx/b0', keys: ['impact/spark/toon'], at: ago(48) };
    expect(staleClaims(claims({ b0: landed }), { now, fxExists })).toEqual([]);
  });
  it('keeps a partly landed old claim, counting what landed', () => {
    const part = { branch: 'fx/b2', keys: ['impact/spark/toon', 'impact/magic/toon'], at: ago(30) };
    expect(staleClaims(claims({ b2: part }), { now, fxExists })[0]).toMatchObject({ cells: 2, landed: 1, missing: ['impact/magic/toon'] });
  });
  it('uses the fallback time for a claim without one, and lists an unknown age', () => {
    const noAt = { branch: 'fx/b3', keys: ['heal/burst/toon'] };
    expect(staleClaims(claims({ b3: noAt }), { now, fxExists, claimedAt: () => ago(1) })).toEqual([]);
    expect(staleClaims(claims({ b3: noAt }), { now, fxExists, claimedAt: () => ago(9) })).toHaveLength(1);
    expect(staleClaims(claims({ b3: noAt }), { now, fxExists })[0]!.ageHours).toBeNull();
  });
  it('sorts the oldest first and honours a custom threshold', () => {
    const c = claims({ a: { ...old, at: ago(10) }, b: { ...old, at: ago(50) } });
    expect(staleClaims(c, { now, fxExists }).map((s) => s.batch)).toEqual(['b', 'a']);
    expect(staleClaims(c, { now, fxExists, thresholdHours: 20 }).map((s) => s.batch)).toEqual(['b']);
  });
});

describe('output lines', () => {
  it('summary and stale line', () => {
    const stale = staleClaims(claims({ b1: { branch: 'fx/b1', keys: ['heal/burst/toon'], at: ago(30) } }), { now, fxExists });
    expect(summaryLine(coverageByStyle(cells, fxExists), stale)).toBe(`coverage: realistic 1/2, toon 1/3; stale claims (>${STALE_CLAIM_HOURS}h, not in main): 1`);
    expect(formatStale(stale[0]!, [{ number: 160, state: 'OPEN' }])).toBe('b1 branch fx/b1 age 30.0h cells 1 (0 in main) PR #160 OPEN');
    expect(formatStale(stale[0]!, [])).toContain('PR none');
    expect(formatStale(stale[0]!)).not.toContain('PR');
  });
});

describe('claim time and file check', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'factory-coverage-'));
  afterAll(() => rmSync(tmp, { recursive: true, force: true }));
  it('claim() stamps the first claim time and keeps it on later claims', () => {
    claim('b9', [{ id: 'a/b', style: 'toon' }], { repo: tmp, branch: 'fx/b9', now });
    claim('b9', [{ id: 'c/d', style: 'toon' }], { repo: tmp, branch: 'fx/b9', now: new Date(now.getTime() + 5000) });
    expect(readClaims(tmp).batches.b9).toMatchObject({ at: now.toISOString(), keys: ['a/b/toon', 'c/d/toon'] });
  });
  it('fxExistsIn looks at effects/<id>/<style>.fx.json', () => {
    mkdirSync(dirname(join(tmp, 'effects/x/y/toon.fx.json')), { recursive: true });
    writeFileSync(join(tmp, 'effects/x/y/toon.fx.json'), '{}');
    expect(fxExistsIn(tmp)('x/y', 'toon')).toBe(true);
    expect(fxExistsIn(tmp)('x/y', 'realistic')).toBe(false);
  });
});
