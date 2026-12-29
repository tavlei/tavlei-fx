import { readFileSync } from 'node:fs';
import { it, expect, vi } from 'vitest';
import { Scene, Object3D, DefaultLoadingManager, Vector3, Quaternion } from 'three';
import { FxirSchema, type Vec3 } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import { preloadMeshes } from '../src/modules/mesh';

const read = (file: string) => readFileSync(new URL('../../../' + file, import.meta.url), 'utf8');
function bottom(object: Object3D, vertices: number[], scale: number) {
  const m = object.matrixWorld.elements;
  let y = Infinity;
  for (let j = 0; j < vertices.length; j += 3) {
    y = Math.min(
      y,
      scale * (m[1] * vertices[j]! + m[5] * vertices[j + 1]! + m[9] * vertices[j + 2]!) + m[13],
    );
  }
  return y;
}

type System = { emitter: Object3D; particleNum: number; particles: { size: { x: number } }[] };

const cases: [string, number, number, number][] = [
  ['forge_press', 5, -19, 0.736],
  ['iris_spikes', 15, 17, 0.863],
  ['twin_bumpers', 5, 16, 0.817],
  ['thunder_idol', 7, -12, 0.81],
];
for (const [name, count, yaw, scale] of cases) {
  it(
    name + ' makes contact at the hit without dropping a rigid part during the return',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/ground_slam/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh) || typeof e.size !== 'number') throw Error(e.id);
        expect(e.size).toBeGreaterThan(0);
        if (!e.id.endsWith('_spines')) expect(e.sizeOverLifetime![0]).toEqual([0, scale]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^device_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
        return 'data:application/json;base64,' + Buffer.from(read('meshes/' + file)).toString('base64');
      });
      try {
        await preloadMeshes(fx);
      } finally {
        resolve.mockRestore();
      }
      const anchor: Vec3 = [0.812, -1.81, 3.31];
      const scene = new Scene(),
        instance = playFx(fx, { from: anchor, to: [8, 7, 9], seed: 47 });
      scene.add(instance.object);
      const systems = (instance as unknown as { systems: System[] }).systems;
      const parts = solids.map((e) => systems[fx.emitters.indexOf(e)]!);

      const keys = solids.map((e) => e.id);
      const part = (key: string) => parts[keys.indexOf(key)]!;
      const vertex = (key: string, x: number, y: number, z: number) => {
        const obj = part(key);
        return new Vector3(x, y, z)
          .multiplyScalar(obj.particles[0]!.size.x)
          .applyQuaternion(obj.emitter.getWorldQuaternion(new Quaternion()))
          .add(obj.emitter.getWorldPosition(new Vector3()));
      };
      const at = (x: number, y: number, z: number) =>
        new Vector3(x, y, z)
          .multiplyScalar(scale)
          .applyAxisAngle(new Vector3(0, 1, 0), (yaw * Math.PI) / 180)
          .add(new Vector3(...anchor));
      const moving = keys.filter((k) => k.startsWith('part_') && k !== 'part_base').map((k) => k.slice(5));
      const positions = (p: string) => {
        if (name === 'forge_press') return [vertex(p + 'press', 0, 0, 0).distanceTo(at(0, 0.646, 0))];
        if (name === 'iris_spikes') return [vertex(p + 'spines', 0, 2.161, 0).distanceTo(at(0, 2.718, 0))];
        if (name === 'twin_bumpers')
          return ['west', 'east'].map((n) => vertex(p + n, 0.812, 1.163, 0).distanceTo(at(0, 1.664, 0)));
        return [vertex(p + 'bird', 0, 0, 0).distanceTo(at(0, 0.727, 0))];
      };
      let hits = 0;
      try {
        for (const rate of [30, 60, 120]) {
          instance.reset(anchor, [8, 7, 9]);
          hits = 0;
          instance.onHit(() => hits++);
          const eventTimes: number[] = [];
          let clip = Infinity,
            overlap = 0,
            clearance = 0;
          for (let j = 0; j < 3.7 * rate; j++) {
            const events = instance.step(1 / rate);
            scene.updateMatrixWorld(true);
            for (const e of events)
              if (e.kind === 'hit') {
                eventTimes.push((j + 1) / rate);
                expect(
                  positions('part_').every((d) => d < 0.002),
                  'contact ' + rate + ' Hz ' + positions('part_'),
                ).toBe(true);
              }
            expect(part('part_base').particleNum).toBe(1);
            for (const key of moving) {
              const a = part('part_' + key),
                b = part('return_' + key);
              expect(
                a.particleNum + b.particleNum,
                rate + ' Hz ' + key + ' step ' + j,
              ).toBeGreaterThanOrEqual(1);
              if (a.particleNum && b.particleNum) {
                overlap = Math.max(
                  overlap,
                  vertex('part_' + key, 0.3, 0.4, 0.5).distanceTo(vertex('return_' + key, 0.3, 0.4, 0.5)),
                );
              }
            }
            for (const [i, obj] of parts.entries())
              if (obj.particleNum) {
                clip = Math.min(
                  clip,
                  bottom(obj.emitter, vertices[i]!, obj.particles[0]!.size.x) - anchor[1],
                );
              }
            if (j === rate) clearance = Math.max(...positions('part_'));
            if (j === Math.ceil(1.4 * rate)) {
              expect(Math.max(...positions('return_'))).toBeLessThan(0.002);
            }
            if (name === 'thunder_idol') {
              const p = j < 1.4 * rate ? 'part_' : 'return_';
              for (const s of [-1, 1]) {
                const pivot = vertex(p + (s < 0 ? 'west' : 'east'), 0, 0, 0);
                expect(pivot.distanceTo(vertex(p + 'bird', s * 0.44, 0.682, -0.119))).toBeLessThan(0.0001);
              }
            }
          }
          expect(eventTimes).toEqual([1.4]);
          expect(hits).toBe(1);
          expect(overlap).toBeLessThan(0.0001);
          expect(clip).toBeGreaterThan(-0.0001);
          expect(clearance).toBeGreaterThan(0.39);
          for (let j = 0; j < rate; j++) instance.step(1 / rate);
          expect(instance.done).toBe(true);
          expect(parts.every((p) => p.particleNum === 0)).toBe(true);
        }
      } finally {
        instance.dispose();
      }
    },
    15000,
  );
}
