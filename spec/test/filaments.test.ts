import { it, expect } from 'vitest';
import { filament } from '../src/filaments';
const make = (n: number) =>
  filament('#9822ee', '#ffc8ff', n, 0.464, 1, (t, a, s) => [2 * t, 0.4 * Math.sin(a) * s, 0]);
it('pairs each sheath with an aimed inlay and a timed pulse', () => {
  const fx = make(24);
  const links = fx.filter((e) => e.id.startsWith('sheath_') && e.id.endsWith('_place'));
  expect(links.length).toBe(48);
  expect(links.every((e) => e.aim)).toBe(true);
  expect(new Set(fx.map((x) => x.id)).size).toBe(fx.length);
  expect(fx.find((e) => e.id === 'hit_1')?.anchor).toBe('target');
});
it('rejects zero subdivisions', () => expect(() => make(0)).toThrow());
