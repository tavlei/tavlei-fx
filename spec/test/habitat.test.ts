import { expect, it } from 'vitest';
import { airborne, puffs, curtain } from '../src/habitat';
import { fade, glow } from '../src/layers';
it('places an evenly spaced set of bursts across the cycle when a delay wraps', () => {
  const set = puffs('bloom', [0, 0, 0], 0.125, 2.4, 0.624, [0, 0.1, 0], 0.087, fade('#fdefda'), glow(), {
    rate: 8,
    start: 0.613,
  });
  const times = set
    .filter((e) => !e.sub)
    .map((e) => e.bursts[0]!.time)
    .sort((a, b) => a - b);
  expect(times.length).toBe(8);
  expect(times[0]).toBeCloseTo(0.013, 5);
  expect(times.at(-1)!).toBeLessThan(2.4);
  for (let i = 1; i < times.length; i++) expect(times[i]! - times[i - 1]!).toBeCloseTo(0.3, 5);
  expect(() => puffs('bad', [0, 0, 0], 1, 1, 1, [0, 1, 0], 0.2, fade('#ffffff'), glow(), { rate: 0 })).toThrow();
});
it('uses the requested number of full turns in the animation atlas', () => {
  const parts = curtain('aurora', [0, 0.2, -0.3], 2.147, 4, fade('#ddffff'), 'sky_aurora', { cycles: 2 });
  expect(parts[1]!.textureSheet?.fps).toBe(8);
  const [main, early] = airborne('petals', 25, 1.6, 1, [0, -0.6, 0], 0.137, fade('#ffffff'), glow());
  expect(main!.loop).toBe(true);
  expect(early!.loop).toBe(false);
  expect(early!.maxParticles).toBeGreaterThan(early!.bursts[0]!.count);
});
