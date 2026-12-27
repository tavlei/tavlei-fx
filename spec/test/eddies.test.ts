import { it, expect } from 'vitest';
import { driftRing, eddy } from '../src/eddies';
it('samples one revolution and hands off the same pose to the entrance and exit', () => {
  const e = eddy('torus_knot', 2, '#dea725', '#fed6d4', -8, 13, -1, 0.926, 0.088, 0.031);
  const poses = e.filter((p) => p.render.mesh);
  expect(poses).toHaveLength(62);
  expect(poses[0]?.rotation3d).toEqual([-8, 0, 13]);
  expect(poses[1]?.rotation3d).toEqual(poses[0]?.rotation3d);
  expect(poses[61]?.rotation3d).toEqual(poses[0]?.rotation3d);
  expect(poses[31]?.rotation3d?.[1]).toBe(-180);
});
it('rejects periods off the fixed tick grid and paths with no angular progress', () => {
  expect(() => eddy('jellyfish', 0.819, '#11ccff', '#801177', 6, 2, 1, 0.96, 0.08, 0.11)).toThrow();
  expect(() => driftRing(2, 12, 0.865, -0.22, 0.726, 0.225, '#95ccab', '#ef92ae', 0)).toThrow();
});
