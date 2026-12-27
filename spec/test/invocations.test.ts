import { it, expect } from 'vitest';
import { traceSpell } from '../src/invocations';
const curve = (a: number): [number, number, number] => [Math.sin(2 * a), Math.cos(a), Math.sin(a)];
const cast = (n: number) => traceSpell(n, 0.959, 1.286, '#6844ee', '#ffe085', curve);
it('uses a synchronized body and inlay for each segment', () => {
  const fx = cast(32);
  const bands = fx.filter((m) => m.id.startsWith('band_') && m.id.endsWith('_place'));
  const threads = fx.filter((m) => m.id.startsWith('thread_') && m.id.endsWith('_place'));
  expect(bands).toHaveLength(32);
  expect(threads.map((m) => m.bursts)).toEqual(bands.map((m) => m.bursts));
  expect(fx.filter((m) => m.trail)).toHaveLength(6);
  expect(fx.every((m) => m.anchor === 'source')).toBe(true);
  expect(new Set(fx.map((m) => m.id)).size).toBe(fx.length);
});
it('checks the path and rejects an unsafe sample count', () => {
  for (let k of [-1, 0, 3.1, 17, 57, Infinity]) expect(() => cast(k)).toThrow();
  expect(() => traceSpell(23, 0.78, 1, '#080616', '#12fada', () => [NaN, 3, 4])).toThrow();
  expect(() => traceSpell(23, 0.78, 1, '#080616', '#12fada', () => [0, 0, 0])).toThrow();
});
