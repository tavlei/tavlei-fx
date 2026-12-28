import { readFileSync } from 'node:fs';
import { Euler, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { FxirSchema, type Emitter, type Vec3 } from '@tavlei-fx/spec';
import { evalCurve } from '../src/modules/values';

const fixtures: [string, number, Vec3, Vec3][] = [
  ['swallow_flush', 3, [0.059, 0.022, 0.049], [0.296, 0, 0.008]],
  ['crane_pair', 2, [0.079, 0.038, 0.024], [0.418, 0.006, 0.011]],
  ['roost_bats', 4, [0.066, 0.021, 0.039], [0.229, 0, 0.023]],
  ['meadow_wake', 4, [0.028, 0.013, 0.044], [0.032, -0.002, -0.074]],
];

function pose(e: Emitter, u: number, seconds: number) {
  const xyz = (curves: NonNullable<Emitter['offsetOverPhase']>) => curves.map((c) => evalCurve(c, u)) as Vec3;
  const rotation = new Euler(...(xyz(e.rotation3dOverPhase!).map((n) => (n * Math.PI) / 180) as Vec3), 'XYZ');
  const point = new Vector3(...xyz(e.offsetOverPhase!));
  const size = evalCurve(e.sizeOverLifetime!, (seconds * u) / (e.lifetime as number));
  return {
    point,
    size,
    hinge: ([x, y, z]: Vec3, sign: number) =>
      new Vector3(sign * x, y, z).multiplyScalar(size).applyEuler(rotation).add(point),
  };
}

for (const [id, count, shoulder, wrist] of fixtures) {
  it('keeps the joints attached between samples during ' + id, () => {
    const path = new URL('../../../effects/spawn/' + id + '/toon.fx.json', import.meta.url);
    const fx = FxirSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
    const seconds = fx.phases[0]!.end;
    const parts = fx.emitters.filter((e) => e.render.mode === 'mesh');
    const insect = id === 'meadow_wake';
    expect(parts.length).toBe(count * 5);
    expect(new Set(parts.map((e) => JSON.stringify(e.render.mesh))).size).toBe(5);
    expect(parts.every((e) => e.maxParticles === 1 && e.space === 'local' && e.render.blend === 'opaque')).toBe(
      true,
    );
    const map = new Map(parts.map((e) => [e.id, e]));
    let worst = 0;
    for (let i = 0; i < count; i++) {
      const part = (name: string) => map.get('flier_' + i + '_' + name)!;
      const body = part('body');
      expect(pose(body, 0, seconds).size).toBeCloseTo(0, 5);
      expect(pose(body, 1, seconds).size).toBeCloseTo(0, 5);
      for (const side of ['left', 'right']) {
        const inner = part(side + (insect ? '_fore' : '_arm'));
        const outer = part(side + (insect ? '_hind' : '_hand'));
        const sign = side === 'left' ? -1 : 1;
        expect(inner.sizeOverLifetime).toEqual(body.sizeOverLifetime);
        expect(outer.sizeOverLifetime).toEqual(body.sizeOverLifetime);
        // 481 samples include the midpoints between all 241 authoring poses.
        // Use Three's XYZ rotation, independently of the authoring transforms.
        for (let k = 0; k <= 480; k++) {
          const trunk = pose(body, k / 480, seconds),
            arm = pose(inner, k / 480, seconds),
            tip = pose(outer, k / 480, seconds);
          worst = Math.max(
            worst,
            trunk.hinge(shoulder, sign).distanceTo(arm.point),
            (insect ? trunk : arm).hinge(wrist, sign).distanceTo(tip.point),
          );
        }
      }
    }
    expect(worst).toBeLessThan(0.006);
  });
}
