import { expect, it } from 'vitest';
import { dew, mantle, wardTrack } from '../src/remedies';
import { fade, glow, solid } from '../src/layers';
import { carried } from '../src/bands';
it('returns the last piece of each moving ward to the start of the same orbit', () => {
  const track = wardTrack(4, 20, 2.4, 0.816, solid('#deffff'));
  for (let j = 0; j < 4; j++) {
    const first = track.find((e) => e.id === 'ward_' + j + '_0_place')!;
    const last = track.find((e) => e.id === 'ward_' + j + '_19_place')!;
    const shard = track.find((e) => e.id === 'ward_' + j + '_19')!;
    const start = carried(first.velocity!, 0.05),
      at = carried(last.velocity!, 0.05);
    for (const k of [0, 1, 2] as const) expect(at[k] + shard.velocity![k] * 0.12).toBeCloseTo(start[k], 4);
  }
  expect(() => wardTrack(3, 99, 0.32, 1, solid('#abcdef'))).toThrow();
});
it('times the bloom to its own raindrop', () => {
  const group = dew('thirty', [0, 2.4, 0], [0, 0.03, 0], 0.514, 0.216, fade('#abcdef'), fade('#359597'), true);
  for (const key of ['pools_thirty_place', 'lilies_thirty_place'])
    expect(group.find((e) => e.id === key)!.bursts[0]!.time).toBeCloseTo(0.73);
});
it('does not replay prewarmed dust at the loop seam', () => {
  const [main, initial] = mantle('frost', 21, 1.18, 0.161, 0.43, [0, 0.89, 0], fade('#ddffef'), glow());
  expect(main!.bursts).toHaveLength(0);
  expect(initial!.rate).toBe(0);
  expect(initial!.loop).toBe(false);
  expect(initial!.bursts[0]!.count).toBeGreaterThan(1);
});
