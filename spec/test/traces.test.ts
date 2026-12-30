import { it, expect } from 'vitest';
import { echoRun } from '../src/traces';
import { traces } from '../src/summoning';
it('leaves snapshots along the arc in world coordinates', () => {
  const rows = echoRun(['rush', 'dive', 'plant'], 0.674, '#44bfff', '#feffdd', 'wake');
  const poses = rows.filter((e) => e.render.mesh);
  expect(poses.length).toBe(3);
  expect(poses.every((e) => e.space === 'world' && e.anchor === 'projectile' && e.aim)).toBe(true);
  expect(poses[2]!.bursts[0]!.time).toBeCloseTo(0.633);
  expect(rows.find((e) => e.trail)?.space).toBe('local');
  expect(Object.keys(traces)).toHaveLength(32);
});
it('requires enough time to read the poses', () => {
  expect(() => echoRun(['rush', 'dive', 'land'], 0.13, '#dc1234', '#dd4174', 'tread')).toThrow('Bad echo');
});
