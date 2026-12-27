import { it, expect } from 'vitest';
import { relicBeam } from '../src/treasury';
const model = (duration: number) =>
  relicBeam('dawn_sword', 'astral', duration, 11, 36, 0.172, 0.072, '#ee2288', '#ffcb5f');
it('aligns every relic pose to a three-tick interval', () => {
  const rows = model(2.95);
  expect(rows.filter((e) => e.id.startsWith('relic_') && e.render.mesh)).toHaveLength(59);
  expect(new Set(rows.map((x) => x.id)).size).toBe(rows.length);
  expect(rows.every((e) => e.anchor === 'source')).toBe(true);
});
it('rejects unaligned or excessive durations', () => {
  for (let n of [0, 1.9, 2.823, 4.7]) expect(() => model(n)).toThrow();
});
