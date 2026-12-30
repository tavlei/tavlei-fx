import { it, expect } from 'vitest';
import { honors } from '../src/summoning';
import { awardPose, distinction } from '../src/honors';
const opt = { start: 1, turn: 360, flip: false, sway: 0.15, spin: 13, sparks: 13, reach: 1.573 };
it('keeps medal geometry in front of the rays and out of the floor', () => {
  expect(Object.keys(honors)).toHaveLength(29);
  for (let i = 0; i < 32; i++) {
    const { pos, scale } = awardPose((i + 0.5) / 32, opt);
    expect(pos[1]).toBeGreaterThan(0.14);
    expect(scale).toBeGreaterThan(0);
  }
  expect(awardPose(1, opt).scale).toBeCloseTo(0.036);
});
it('schedules every pose inside the same award phase', () => {
  const rows = distinction('first_mate', '#f48036', '#ffffa3', opt);
  expect(rows.filter((e) => e.render.mesh)).toHaveLength(32);
  expect(rows.filter((e) => e.phase === 'impact').every((e) => e.bursts.every((b) => b.time < 1.59))).toBe(true);
  expect(rows.every((e) => e.anchor === 'target')).toBe(true);
});
