import { expect, it } from 'vitest';
import { swing, slip, gritKick, imprint } from '../src/momentum';
import { carried } from '../src/bands';
import { solid } from '../src/layers';
it('follows the projectile without dragging old frames of the blade across the scene', () => {
  const turns = swing(0.45, 120, 0.7, 12);
  expect(turns.every((e) => e.aim && e.anchor === 'projectile' && e.space === 'local')).toEqual(true);
  expect(turns[0]!.rotation3d![2]).toBe(235);
  expect(turns.at(-1)!.rotation3d![2]).toBe(125);
  expect(turns.at(-1)!.bursts[0]!.time).toBeLessThan(0.45);
  expect(() => swing(0.1, 40, 1, 28)).toThrow();
});
it('keeps contact particles and their carrier at the same oriented anchor', () => {
  const foot = imprint('toe', [0.24, 0.01, 0.18], 'tread', 0.52, solid('#614c33'), 0.4, { tilt: 63 });
  const kick = gritKick('kick', [0.24, 0.01, 0.18], [-1, 0.5, 0]);
  expect(foot[0]!.velocity).toEqual(kick[0]!.velocity);
  expect(foot[1]!.rotation).toBe(63);
  const [carrier, band] = slip('jet', 'travel', Math.PI * 0.5, 0.41, 0.48, solid('#111111'), {
    anchor: 'projectile',
  });
  expect(carrier!.anchor).toBe('projectile');
  expect(band!.anchor).toBe('projectile');
  expect(carried(carrier!.velocity!, 0.05)[2]).toBeCloseTo(0.41);
});
