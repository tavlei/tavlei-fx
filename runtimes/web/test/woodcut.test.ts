import { readFileSync } from 'node:fs';
import { it, expect, vi } from 'vitest';
import { Scene, Object3D, DefaultLoadingManager, Vector3 } from 'three';
import { FxirSchema, type Vec3 } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import { preloadMeshes } from '../src/modules/mesh';

const read = (file: string) => readFileSync(new URL('../../../' + file, import.meta.url), 'utf8');
const forks: Record<string, Vec3> = {
  apple: [-0.097, 0.56, 0],
  spruce: [-0.099, 0.42, 0],
  birch: [-0.096, 0.571, 0],
  cherry: [-0.095, 0.568, 0],
};
const paths: [Vec3, Vec3][] = [
  [
    [0, 0, 0],
    [1, 0, 0],
  ],
  [
    [-0.2, 0.76, -0.44],
    [-0.2, 1.342, -2.6],
  ],
  [
    [4, 1, 3],
    [0.13, 5, 1],
  ],
  [
    [1, 2, 3],
    [1, 2, 3],
  ],
];
function height(object: Object3D, vertices: number[], size: number) {
  const m = object.matrixWorld.elements;
  let low = Infinity;
  for (let i = 0; i < vertices.length; i += 3) {
    const dy = m[1] * vertices[i]! + m[5] * vertices[i + 1]! + m[9] * vertices[i + 2]!;
    low = Math.min(low, dy * size + m[13]);
  }
  return low;
}
for (const [name, fork] of Object.entries(forks)) {
  it(
    name + ' keeps the hinge fixed, flexes at ground contact and lands in the requested direction',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/death/' + name + '_fall/toon.fx.json')));
      expect(fx.emitters.every((e) => e.anchor === 'source' && e.aim && e.space === 'local')).toBe(true);
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      const size = solids[0]!.sizeOverLifetime![0]![1];
      const meshes = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh)) throw Error('Expected a solid');
        expect(e.size).toBe(1);
        expect(e.sizeOverLifetime).toEqual([
          [0, size],
          [1, size],
        ]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const filename = new URL(url).pathname.split('/').at(-1)!;
        if (!/^wood_[a-z_]+\.mesh\.json$/.test(filename)) throw Error('Unexpected geometry');
        return 'data:application/json;base64,' + Buffer.from(read('meshes/' + filename)).toString('base64');
      });
      try {
        await preloadMeshes(fx);
      } finally {
        resolve.mockRestore();
      }
      const ins = playFx(fx, { from: paths[0]![0], to: paths[0]![1], seed: 73 });
      const scene = new Scene();
      scene.add(ins.object);
      const systems = (ins as unknown as { systems: { emitter: Object3D; particleNum: number }[] }).systems;
      const parts = solids.map((e) => systems[fx.emitters.indexOf(e)]!);
      const root = parts[0]!.emitter,
        trunk = parts[1]!.emitter,
        limb = parts[2]!.emitter;
      const point = (part: Object3D, p: Vec3) => part.localToWorld(new Vector3(...p).multiplyScalar(size));
      try {
        for (const [i, [from, to]] of paths.entries()) {
          ins.reset(from, to);
          const origin = new Vector3(...from),
            forward = new Vector3(...to).sub(origin).setY(0);
          if (!forward.lengthSq()) forward.x = 1;
          forward.normalize();
          const pivot = origin
            .clone()
            .addScaledVector(forward, 0.12 * size)
            .add(new Vector3(0, 0.254 * size, 0));
          const lows = parts.map(() => Infinity);
          let gap = 0,
            drift = 0,
            flex = 0;
          const rate = i === 0 ? 120 : i === 1 ? 24 : 60;
          const frames = Math.round(rate * 2.5);
          for (let j = 0; j <= frames; j++) {
            ins.step(1 / rate);
            scene.updateMatrixWorld(true);
            gap = Math.max(gap, point(trunk, fork).distanceTo(point(limb, fork)));
            drift = Math.max(
              drift,
              point(trunk, [0, 0, 0]).distanceTo(pivot),
              point(root, [0, 0, 0]).distanceTo(origin),
            );
            flex = Math.max(flex, trunk.quaternion.angleTo(limb.quaternion));
            if (i === 0)
              for (const [k, part] of parts.entries())
                lows[k] = Math.min(lows[k]!, height(part.emitter, meshes[k]!, size) - origin.y);
            if (j === 0) expect(point(trunk, [0, 1, 0]).sub(pivot).normalize().y).toBeCloseTo(1, 5);
          }
          expect(drift).toBeLessThan(1e-6);
          expect(gap).toBeLessThan(0.0005);
          expect(flex).toBeGreaterThan(0.18);
          const down = point(trunk, [0, 1, 0]).sub(pivot).normalize();
          expect(down.dot(forward)).toBeGreaterThan(0.89);
          if (i === 0)
            for (const [k, h] of lows.entries()) {
              expect(h, solids[k]!.id + ' extent').toBeGreaterThanOrEqual(-0.0001);
              expect(h, solids[k]!.id + ' contact').toBeLessThan(k < 3 ? 0.001 : 0.013);
            }
          for (let j = 0; j < rate; j++) ins.step(1 / rate);
          expect(ins.done).toBe(true);
          expect(parts.every((p) => p.particleNum === 0)).toBe(true);
        }
      } finally {
        ins.dispose();
      }
    },
  );
}
