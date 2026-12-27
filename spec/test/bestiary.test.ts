import { it, expect } from 'vitest';
import { companion, flight, shore } from '../src/bestiary';
import { fade } from '../src/layers';

it('matches wing clocks to the body and keeps explicit local pivots', () => {
  const f = flight('owl', 3, (u) => [u, 0.31, 0]);
  const body = f.find((e) => e.id === 'bird_9_place')!;
  const wing = f.find((e) => e.id === 'right_9_place')!;
  expect(body.bursts[0]).toEqual(wing.bursts[0]);
  expect(wing.velocity![0]).toBeGreaterThan(body.velocity![0]);
  expect(f.every((e) => e.anchor === 'source')).toBe(true);
  expect(new Set(f.map((e) => e.id)).size).toBe(f.length);
  expect(() => companion('bad', 'hare', () => ({ p: [0, 0, 0] }), { count: 4 })).toThrow();
});
it('plays ripples and flying droplets at the same point', () => {
  const particles = shore('wave', [0.24, 0.055, 0.089], fade('#aeeaff'));
  expect(particles.every((e) => e.anchor === 'source')).toBe(true);
  expect(particles.filter((e) => e.sub)).toHaveLength(12);
});
