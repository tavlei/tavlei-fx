import { expect, it } from 'vitest';
import { solid } from '../src/layers';
import { carried } from '../src/bands';
import { sparkPath, chrysanthemum, fuse } from '../src/fireworks';

it('puts both ribbon and tip on a known three-dimensional end point', () => {
  const pair = sparkPath('test', [0, 0, 0], [1.23, -0.376, 0.731], 0.873, solid('#fff0de'), {
    rise: 0.63,
    time: 0.19,
  });
  expect(pair).toHaveLength(4);
  expect(pair[0]!.bursts[0]!.time).toEqual(pair[2]!.bursts[0]!.time);
  expect(pair[1]!.trail).toBeDefined();
  expect(pair[1]!.velocity).toEqual(pair[3]!.velocity);
  const end = carried(pair[1]!.velocity!, 0.873, pair[1]!.gravity);
  [1.23, -0.376, 0.731].forEach((v, i) => expect(end[i]).toBeCloseTo(v, 5));
});
it('keeps shell and launch in one space and rejects undersampled bursts', () => {
  const s = { n: 12, reach: 1.32, life: 0.899, tint: solid('#ffffaa') };
  const set = [...fuse('rise', [0, 0, 0], [0, 1, 0], 0.41), ...chrysanthemum('drop', [0, 1, 0], s)];
  expect(set.every((e) => e.anchor === 'source')).toBe(true);
  expect(set.filter((e) => e.trail)).toHaveLength(13);
  expect(new Set(set.map((e) => e.id)).size).toBe(set.length);
  expect(() => chrysanthemum('small', [0, 0, 0], { ...s, n: 3 })).toThrow();
});
