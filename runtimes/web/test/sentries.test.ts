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
const cases: [string, number, number, number, number][] = [
  ['koi_spout', 4, -26, 1.451, 0.944],
  ['acorn_sling', 5, 32, 1.533, 0.829],
  ['prism_spire', 5, -14, 1.724, 0.79],
  ['storm_belfry', 5, 21, 1.646, 0.879],
];
for (const [name, count, yaw, fire, unit] of cases) {
  it(
    name + ' keeps its launch point and physical joints on slow and fast frames',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/summon/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const cue = (id: string) => fx.emitters.find((e) => e.id === id)!.bursts![0]!.time;

      expect(cue('armed')).toBe(0.81);
      expect(cue('release')).toBe(fire);
      expect(fx.emitters.every((e) => e.anchor === 'target' && !e.aim)).toBe(true);
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh) || typeof e.size !== 'number') throw Error(e.id);
        expect(e.size).toBeGreaterThan(0);
        expect(e.sizeOverLifetime![0]).toEqual([0, 0]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^sentries_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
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
              .multiplyScalar(unit)
              .applyAxisAngle(up, (yaw * Math.PI) / 180)
              .add(origin);
          const drift = new Map<string, number>();
          const joint = (label: string, p: Vector3, q: Vector3) =>
            drift.set(label, Math.max(drift.get(label) ?? 0, p.distanceTo(q)));
          const low = parts.map(() => Infinity);

          const angle = (key: string) => find(key).getWorldQuaternion(new Quaternion());
          const point = (key: string, x: number, y: number, z: number) =>
            new Vector3(x, y, z).multiplyScalar(unit).applyQuaternion(angle(key)).add(position(key));
          const muzzle = systems[fx.emitters.findIndex((e) => e.id === 'release')]!.emitter;
          // The real engine samples the pose at the beginning of a step. Include
          // the cue even between frames, and step the remaining fraction as well.
          const times = [
            ...new Set([
              ...Array.from({ length: Math.round(rate * 2.9) }, (_, n) => n / rate),
              0.81,
              fire,
              2.86,
            ]),
          ].sort((a, b) => a - b);
          let armed: number[][] = [];
          let launches = 0;
          for (const [n, t] of times.entries()) {
            instance.step((times[n + 1] ?? 2.9) - t);
            scene.updateMatrixWorld(true);
            joint('base', position('base'), origin);
            for (const [i, p] of parts.entries()) {
              if (!p.particleNum) continue;
              const size = p.particles[0]!.size.x;
              if (size > 0.004) low[i] = Math.min(low[i]!, bottom(p.emitter, vertices[i]!, size) - origin.y);
            }
            if (t < 0.81) continue;
            if (t === 0.81 || t === 2.86) {
              const current = parts.map((p) => [...p.emitter.matrixWorld.elements, p.particles[0]!.size.x]);
              if (t === 0.81) armed = current;
              else
                for (const [i, p] of current.entries())
                  expect(Math.max(...p.map((x, j) => Math.abs(x - armed[i]![j]!))), keys[i]).toBeLessThan(
                    0.00002,
                  );
            }
            let port: Vector3;
            if (name === 'koi_spout') {
              for (const [i, s] of [-1, 1].entries())
                joint('fin', position('fin_' + i), point('head', s * 0.542, -0.089, 0.16));
              port = point('head', 0, 0, 1.117);
            } else if (name === 'acorn_sling') {
              joint('spindle', position('arm'), world(0, 1.542, 0));
              port = point('arm', 0, 1.167, 0);
              if (t <= fire || t >= 2.29) joint('cup', position('acorn'), port);
              if (t > fire + 0.28 && t < fire + 0.37)
                expect(position('acorn').distanceTo(port)).toBeGreaterThan(0.65);
            } else if (name === 'prism_spire') {
              port = point('gem', 0, 0.637, 0);
              const centre = position('gem');
              const sum = position('lens_0')
                .add(position('lens_1'))
                .add(position('lens_2'))
                .multiplyScalar(1 / 3);
              sum.y = centre.y;
              joint('axis', centre, sum);
              for (let i = 0; i < 3; i++) {
                const lens = position('lens_' + i);
                lens.y = centre.y;
                expect(lens.distanceTo(centre) / unit).toBeGreaterThan(0.47);
              }
            } else {
              joint('axle', position('chime'), world(0, 2.231, 0));
              joint('hinge', position('striker'), point('chime', 0, -0.25, 0));
              port = point('chime', 0, -1.062, 0.642);
              const dist = port.distanceTo(point('striker', 0, -1.018, 0)) / unit;
              expect(dist).toBeGreaterThan(0.1395);
              if (t === fire) expect(dist).toBeCloseTo(0.14, 4);
            }
            if (t === fire) {
              launches++;
              expect(muzzle.getWorldPosition(new Vector3()).distanceTo(port)).toBeLessThan(0.000006);
            }
          }
          expect(launches).toBe(1);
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
