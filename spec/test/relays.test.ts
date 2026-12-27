import { it, expect } from 'vitest';
import { relay, contacts } from '../src/relays';
const ink = ['#ffffff', '#ffe4af', '#ad372c'] as const;
it('spaces gate arrivals in proportion to all three coordinates', () => {
  const paths = relay(
    'bank',
    [
      [0.5, 0, 0],
      [0.5, 0, 2],
    ],
    ink,
    1,
    { delay: 0.1 },
  );
  const timing = (id: string) => paths.find((e) => e.id === id + '_place')!.bursts[0]!.time;
  expect(timing('bank_0_ray')).toBe(0.1);
  expect(timing('bank_1_ray')).toBeCloseTo(0.2);
  expect(timing('bank_2_ray')).toBeCloseTo(0.6);
  expect(timing('bank_1_pin')).toBeCloseTo(0.555);
  expect(paths.every((e) => e.aim && e.anchor === 'source')).toBe(true);
  expect(new Set(paths.map((e) => e.id)).size).toBe(paths.length);
});
it('rejects duplicate gates and keeps the final burst on the target', () => {
  expect(() => relay('bad', [[2, 0]], ink, 0.9)).toThrow('Broken circuit');
  expect(contacts(ink, 1, 20, 0.1).every((e) => e.anchor === (e.phase === 'impact' ? 'target' : 'source'))).toBe(
    true,
  );
});
