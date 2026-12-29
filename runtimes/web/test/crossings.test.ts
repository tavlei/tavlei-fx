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

const cases: [string, number, number, string, number, Vec3][] = [
  ['maple_drawbridge', 5, -22, 'west', 0.754, [1.356, 0.074, 0]],
  ['sun_turntable', 7, 21, 'track', 0.887, [0, 0.151, 0]],
  ['pine_tram', 4, -12, 'cabin', 0.728, [0, -1.123, 0]],
  ['quarry_lift', 4, 19, 'car', 0.811, [0, 0, 0]],
];
for (const [name, count, yaw, device, scale, socket] of cases) {
  it(
    name + ' aligns its landing marker with the moving part at 30 and 120 Hz',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/spawn/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const cue = (id: string) => fx.emitters.find((e) => e.id === id)!.bursts![0]!.time;
      const signal = cue('signal'),
        depart = cue('depart'),
        arrive = cue('arrive'),
        ready = cue('ready');
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh) || typeof e.size !== 'number') throw Error(e.id);
        expect(e.size).toBeGreaterThan(0);
        expect(e.sizeOverLifetime![0]).toEqual([0, scale]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^crossing_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
        return 'data:application/json;base64,' + Buffer.from(read('meshes/' + file)).toString('base64');
      });
      try {
        await preloadMeshes(fx);
      } finally {
        resolve.mockRestore();
      }
      const anchor: Vec3 = [0.812, -1.81, 3.31];
      const scene = new Scene(),
        instance = playFx(fx, { from: anchor, to: anchor, seed: 47 });
      scene.add(instance.object);
      const systems = (instance as unknown as { systems: System[] }).systems;
      const parts = solids.map((e) => systems[fx.emitters.indexOf(e)]!);
      const keys = solids.map((e) => e.id.slice(5));
      const find = (key: string) => parts[keys.indexOf(key)]!.emitter;
      const position = (key: string) => find(key).getWorldPosition(new Vector3());

      try {
        for (const rate of [120, 30]) {
          instance.reset(anchor, anchor);

          const origin = new Vector3(...anchor),
            up = new Vector3(0, 1, 0);
          const world = (x: number, y: number, z: number) =>
            new Vector3(x, y, z)
              .multiplyScalar(scale)
              .applyAxisAngle(up, (yaw * Math.PI) / 180)
              .add(origin);
          const drift = new Map<string, number>();
          const joint = (label: string, p: Vector3, q: Vector3) =>
            drift.set(label, Math.max(drift.get(label) ?? 0, p.distanceTo(q)));
          const low = parts.map(() => Infinity);

          const times = [
            ...new Set([
              ...Array.from({ length: Math.round(rate * 3.7) }, (_, n) => n / rate),
              signal,
              depart,
              arrive,
              ready,
              3.7,
            ]),
          ].sort((a, b) => a - b);
          const size = (key: string) => parts[keys.indexOf(key)]!.particles[0]!.size.x;
          let checks = 0;
          for (const [i, t] of times.entries()) {
            instance.step((times[i + 1] ?? 3.7 + 1 / rate) - t);
            scene.updateMatrixWorld(true);
            for (const [j, p] of parts.entries()) {
              expect(p.particleNum).toBe(1);
              low[j] = Math.min(low[j]!, bottom(p.emitter, vertices[j]!, p.particles[0]!.size.x) - origin.y);
            }

            joint('base', position('base'), origin);
            if (t === arrive || t === depart || t === ready) {
              checks++;
              const q = find(device).getWorldQuaternion(new Quaternion());
              const attached = new Vector3(...socket)
                .multiplyScalar(size(device))
                .applyQuaternion(q)
                .add(position(device));
              const id = t === arrive ? 'arrive' : t === ready ? 'ready' : 'depart';
              const marker = systems[fx.emitters.findIndex((e) => e.id === id)]!.emitter.getWorldPosition(
                new Vector3(),
              );
              if (id !== 'arrive') marker.y -= 0.031 * scale;
              joint(id, attached, marker);
              expect(size(device)).toBeCloseTo(scale, 5);
            }
            if (t >= arrive && device === 'west') {
              const end = world(0, 0.839, 0);
              for (const key of ['west', 'east']) {
                const q = find(key).getWorldQuaternion(new Quaternion());
                joint(
                  'seam',
                  new Vector3(...socket).multiplyScalar(scale).applyQuaternion(q).add(position(key)),
                  end,
                );
              }
            }
            if (device === 'cabin') {
              const x =
                position('wheel')
                  .sub(origin)
                  .applyAxisAngle(up, (-yaw * Math.PI) / 180).x / scale;
              const cabin = position('cabin');
              joint('pivot', cabin, position('wheel').add(new Vector3(0, -0.247 * scale, 0)));
              if (Math.abs(x) > 0.8) {
                const h =
                  2.34 +
                  Math.sign(x) * 0.193 * 1.415 -
                  0.275 * (1 - (1.415 / 2.005) ** 2) -
                  (x > 0 ? 1.892 : 1.602);
                const index = keys.indexOf('cabin');
                expect(bottom(find('cabin'), vertices[index]!, size('cabin')) - origin.y).toBeGreaterThan(
                  h * scale,
                );
              }
            }
          }
          expect(checks).toBe(3);
          for (const [label, dist] of drift) expect(dist, label).toBeLessThan(0.0014);
          for (const [i, y] of low.entries()) {
            expect(Number.isFinite(y), keys[i]).toBe(true);
            expect(y, keys[i] + ' floor').toBeGreaterThanOrEqual(-0.0001);
          }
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
