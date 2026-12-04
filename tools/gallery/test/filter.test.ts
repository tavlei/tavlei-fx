import { describe, expect, it } from 'vitest';
import { applyFilter, hasFilter, parseFilter } from '../src/filter';

const L = [
  { id: 'pickup/coin', pending: false },
  { id: 'pickup/gem', pending: true },
  { id: 'shield/dome', pending: false },
  { id: 'beam/ray', pending: true },
];

describe('parseFilter', () => {
  it('reads role, id and embed', () => {
    expect(parseFilter('?role=pickup&embed=1')).toEqual({ roles: ['pickup'], id: null, embed: true });
    expect(parseFilter('?id=shield/dome')).toEqual({ roles: [], id: 'shield/dome', embed: false });
    expect(parseFilter('?role=pickup,shield')).toMatchObject({ roles: ['pickup', 'shield'] });
  });
  it('drops malformed values', () => {
    const f = parseFilter('?role=../x,Bad,ok_1&id=a/b/c&embed=yes');
    expect(f).toEqual({ roles: ['ok_1'], id: null, embed: false });
    expect(hasFilter(parseFilter(''))).toBe(false);
  });
});

describe('applyFilter', () => {
  it('shows everything without a filter', () => {
    expect(applyFilter(L, parseFilter(''))).toHaveLength(4);
  });
  it('filters by role, main and pending together', () => {
    expect(applyFilter(L, parseFilter('?role=pickup')).map((e) => e.id)).toEqual(['pickup/coin', 'pickup/gem']);
  });
  it('filters by several roles', () => {
    expect(applyFilter(L, parseFilter('?role=shield,beam')).map((e) => e.id)).toEqual(['shield/dome', 'beam/ray']);
  });
  it('id wins over role and matches exactly', () => {
    expect(applyFilter(L, parseFilter('?role=pickup&id=beam/ray')).map((e) => e.id)).toEqual(['beam/ray']);
    expect(applyFilter(L, parseFilter('?role=nothing'))).toEqual([]); // negative control: unknown role shows nothing
  });
});
