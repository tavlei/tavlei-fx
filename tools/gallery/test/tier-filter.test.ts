import { describe, expect, it } from 'vitest';
import { DEFAULT_TIERS, TIER_NAMES, applyTierFilter, parseTierFilter, tierParam, type TierName } from '../src/tier-filter';

const L: { id: string; tier?: TierName }[] = [
  { id: 'a', tier: 'S' },
  { id: 'b', tier: 'A' },
  { id: 'c', tier: 'B' },
  { id: 'd', tier: 'C' },
  { id: 'e' },
];
const ids = (want: TierName[]) => applyTierFilter(L, want, (e) => e.tier).map((e) => e.id);

describe('tier filter', () => {
  it('hides C by default', () => {
    expect(parseTierFilter('')).toEqual(DEFAULT_TIERS);
    expect(ids(parseTierFilter(''))).toEqual(['a', 'b', 'c', 'e']);
  });
  it('reads a list and "all"; drops unknown names', () => {
    expect(ids(parseTierFilter('?tier=S,A'))).toEqual(['a', 'b']);
    expect(ids(parseTierFilter('?tier=C'))).toEqual(['d']);
    expect(ids(parseTierFilter('?tier=all'))).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(parseTierFilter('?tier=X,../y')).toEqual(DEFAULT_TIERS);
  });
  it('round-trips through the URL value', () => {
    expect(tierParam(DEFAULT_TIERS)).toBe('');
    expect(tierParam([...TIER_NAMES])).toBe('all');
    expect(parseTierFilter(`?tier=${tierParam(['B'])}`)).toEqual(['B']);
  });
});
