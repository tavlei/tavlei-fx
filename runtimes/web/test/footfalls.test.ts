import { readFileSync } from 'node:fs';
import { it, expect, vi } from 'vitest';
import { Scene, Object3D, DefaultLoadingManager, Vector3 } from 'three';
import { FxirSchema, type Vec3 } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import { preloadMeshes } from '../src/modules/mesh';

const read = (file: string) => readFileSync(new URL('../../../' + file, import.meta.url), 'utf8');
const paths: [Vec3, Vec3][] = [
  [
    [-1, 0, 0],
    [1, 0, 0],
  ],
  [
    [4, 1, 3],
    [4, 1, 2],
  ],
  [
    [-4, 0, -5],
    [-1, 0, -1],
  ],
  [
    [2, 0, -1],
    [2, 0, -1],
  ],
];

for (const kind of ['snow', 'mud', 'fox', 'hoof']) {
  it('lands one ' + kind + ' print at contact and follows the horizontal heading', async () => {
    const fx = FxirSchema.parse(JSON.parse(read('effects/movement/' + kind + '_print/toon.fx.json')));
    expect(fx.emitters.every((e) => e.anchor === 'target' && e.aim && e.space === 'local')).toBe(true);
    const mark = fx.emitters.findIndex((e) => e.id === 'print');
    const mesh = JSON.parse(read('meshes/step_' + kind + '.mesh.json'));
    const height = mesh.positions.filter((_: number, i: number) => i % 3 === 1);
    expect(Math.min(...height)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...height)).toBeGreaterThan(0.03);
    expect(mesh.normals.filter((_: number, i: number) => i % 3 === 1).every((n: number) => n > 0)).toBe(true);
    const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
      const name = new URL(url).pathname.split('/').at(-1)!;
      if (!/^step_[a-z]+\.mesh\.json$/.test(name)) throw Error('Unexpected geometry');
      return 'data:application/json;base64,' + Buffer.from(read('meshes/' + name)).toString('base64');
    });
    try {
      await preloadMeshes(fx);
    } finally {
      resolve.mockRestore();
    }
    const inst = playFx(fx, { from: paths[0]![0], to: paths[0]![1], seed: 11 });
    const scene = new Scene();
    scene.add(inst.object);
    const systems = (inst as unknown as { systems: { emitter: Object3D; particleNum: number }[] }).systems;
    const print = systems[mark]!;
    try {
      for (const [from, to] of paths) {
        inst.reset(from, to);
        const heading = new Vector3(...to).sub(new Vector3(...from));
        if (!heading.lengthSq()) heading.x = 1;
        heading.normalize();
        for (const dt of [1 / 60, 1 / 120, 1 / 24]) {
          inst.step(dt);
          expect(print.particleNum).toBe(1);
          const origin = print.emitter.getWorldPosition(new Vector3());
          expect(origin.distanceTo(new Vector3(...to).add(new Vector3(0, 0.004, 0)))).toBeLessThan(1e-6);
          const toe = print.emitter.localToWorld(new Vector3(1, 0, 0)).sub(origin);
          expect(toe.distanceTo(heading)).toBeLessThan(1e-6);
        }
        for (let i = 0; i < 134; i++) inst.step(1 / 60);
        expect(inst.done).toBe(true);
        expect(print.particleNum).toBe(0);
      }
    } finally {
      inst.dispose();
    }
  });
}
