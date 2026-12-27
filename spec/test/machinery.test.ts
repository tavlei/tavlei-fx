import { expect, it } from 'vitest';
import { clockwork, plot, flue, weld, lamplight } from '../src/machinery';
import { solid } from '../src/layers';
import { carried } from '../src/bands';

it('joins the final translation to the first point in the same coordinate system', () => {
  const parts = clockwork(
    'test',
    'star_tube',
    2,
    24,
    (u, a) => ({ p: [Math.cos(a), 0.24, Math.sin(a)], spin: [0, 360 * u, 0] }),
    { smooth: true },
  );
  expect(parts).toHaveLength(48);
  const init = parts[46]!,
    last = parts[47]!;
  const start = parts[0]!.bursts[0]!.time;
  expect(start).toBeGreaterThan(0);
  expect(start).toBeLessThan(1 / 60);
  expect(init.bursts[0]!.time - start).toBeCloseTo(2 - 2 / 24, 6);
  expect(last.rotation3d).toEqual([0, 345, 0]);
  expect(last.sub).toBe(true);
  expect(init.loop).toBe(true);
  const p = carried(init.velocity!, 0.05);
  expect(p[0] + last.velocity![0] / 12).toBeCloseTo(1, 5);
  expect(p[2] + last.velocity![2] / 12).toBeCloseTo(0, 5);
  expect(() => clockwork('bug', 'peal', 2, 99, () => ({ p: [0, 0, 0] }))).toThrow();
});
it('anchors timed lights at their fixture without repeated emitter names', () => {
  const all = [
    ...plot('forge_shop', 3),
    ...flue('flue', [1, 0, 0], 3),
    ...weld('blow', [0, 1, 0], 1),
    ...lamplight('arc', [0, 1, 0], 3, 0.421, solid('#ffffff')),
  ];
  expect(all.every((e) => e.anchor === 'source')).toBe(true);
  expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
});
