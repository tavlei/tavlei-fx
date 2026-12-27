import { it, expect } from 'vitest';
import { contrail, shot } from '../src/artillery';
it('emits a single local body every three ticks without holding at the target', () => {
  for (const t of [0.45, 0.75, 1.2, 1.55]) {
    const list = shot('gavel', t, 0.61, (u) => [0, -12, 720 * u]);
    expect(list).toHaveLength(t * 20);
    for (let i = 0; i < list.length; i++) {
      const key = list[i]!;
      expect([key.phase, key.anchor, key.space, key.aim]).toEqual(['travel', 'projectile', 'local', true]);
      expect(key.render.mesh).toEqual({ file: 'meshes/shot_gavel.mesh.json' });
      expect(key.bursts[0]!.time).toBeCloseTo(0.001 + i * 0.05);
      expect(key.rotation3d![2]).toBeCloseTo((720 * (i + 0.5)) / list.length, 4);
      expect(key.lifetime).toBeCloseTo(0.05, 4);
    }
    const [rim, core] = contrail(t, '#9988ff', '#fffbcc', 0.21, 0.37);
    for (const trail of [rim!, core!])
      expect((trail.lifetime as number) * (1 - trail.trail!.lifetime)).toBeCloseTo(t, 5);
  }
  for (const t of [-2, NaN, 0.465, 2.77]) expect(() => shot('wheel', t, 0.5, () => [0, 0, 0])).toThrow();
});
