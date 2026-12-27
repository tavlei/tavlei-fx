import { expect, it } from 'vitest';
import { beats, piston, hazard } from '../src/dungeon';
import { fade } from '../src/layers';
it('keeps the teeth down outside a stroke and returns to rest', () => {
  const lift = (u: number) => piston(u, 0.15, 0.3, 0.54, 0.74);
  expect([0, 0.3, 0.46, 0.74, 0.84, 1].map(lift)).toEqual([0, 1, 1, 0, 0, 0]);
  expect(lift(0.64)).toBeCloseTo(0.5, 6);
  expect(() => piston(0.1, 0.3, 0.2, 0.4, 0.6)).toThrow();
});
it('repeats lights within one period even with a start delay', () => {
  const lamps = beats('lamp', [1, 0, 0], 3, 4, fade('#fbcf77'), 0.732, 1.5);
  expect(lamps.filter((p) => !p.sub).map((p) => p.bursts[0]!.time)).toEqual([1.5, 2.25, 0, 0.75]);
  expect(hazard(3, '#ff7632').every((p) => p.anchor === 'source')).toBe(true);
  expect(() => beats('bad', [0, 0, 0], 2, 0.5, fade('#ffe4ec'))).toThrow();
});
