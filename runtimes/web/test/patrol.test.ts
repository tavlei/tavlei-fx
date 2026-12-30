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

const cases: [string, number, number, number, string, Vec3][] = [
  ['clack_crab', 9, -19, 0.217, 'body', [0, 0.018, 0.8075]],
  ['puffer_blimp', 12, 34, 0.301, 'body', [0, -0.007, 1.0265]],
  ['spring_ram', 10, -31, 0.443, 'head', [0, -0.222, 0.8605]],
  ['copper_snail', 5, 39, 0.526, 'face', [0, -0.079, 0.5535]],
];
for (const [name, count, yaw, accent, face, offset] of cases) {
  it(
    name + ' aligns the marked target, clears the floor and recovers at game speed',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/impact/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const cue = (id: string) => fx.emitters.find((e) => e.id === id)!.bursts![0]!.time;

      expect(cue('recovered')).toBe(1.7);
      expect(cue('accent')).toBe(accent);
      expect(fx.emitters.every((e) => e.anchor === 'target' && !e.aim)).toBe(true);
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh) || typeof e.size !== 'number') throw Error(e.id);
        expect(e.size).toBeGreaterThan(0);
        expect(e.sizeOverLifetime![0]).toEqual([0, 1]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^patrol_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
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
            new Vector3(x, y, z).applyAxisAngle(up, (yaw * Math.PI) / 180).add(origin);
          const drift = new Map<string, number>();
          const joint = (label: string, p: Vector3, q: Vector3) =>
            drift.set(label, Math.max(drift.get(label) ?? 0, p.distanceTo(q)));
          const low = parts.map(() => Infinity);

          const angle = (key: string) => find(key).getWorldQuaternion(new Quaternion());
          const point = (key: string, x: number, y: number, z: number) =>
            new Vector3(x, y, z).applyQuaternion(angle(key)).add(position(key));

          const marker = systems[fx.emitters.findIndex((e) => e.id === 'contact')]!.emitter;
          const times = [
            ...new Set([
              ...Array.from({ length: Math.round(rate * 2.9) }, (_, n) => n / rate),
              1.7,
              accent,
              2.9,
            ]),
          ].sort((a, b) => a - b);
          let initial: number[][] = [];
          let peak = 0,
            small = Infinity,
            leftBlink = 0,
            rightBlink = 0;
          const size = (name: string) => parts[keys.indexOf(name)]!.particles[0]!.size.x;
          const local = (name: string) =>
            position(name)
              .sub(origin)
              .applyAxisAngle(up, (-yaw * Math.PI) / 180);
          for (const [i, t] of times.entries()) {
            instance.step((times[i + 1] ?? 2.9 + 1 / rate) - t);
            scene.updateMatrixWorld(true);
            for (const [j, p] of parts.entries()) {
              expect(p.particleNum).toBe(1);
              const k = p.particles[0]!.size.x;
              low[j] = Math.min(low[j]!, bottom(p.emitter, vertices[j]!, k) - origin.y);
            }
            if (t === 0 || t === 1.7 || t === 2.9) {
              const rows = parts.map((p) => [...p.emitter.matrixWorld.elements, p.particles[0]!.size.x]);
              if (!t) initial = rows;
              else
                for (const [j, row] of rows.entries()) {
                  expect(Math.max(...row.map((x, n) => Math.abs(x - initial[j]![n]!))), keys[j]).toBeLessThan(
                    0.00004,
                  );
                }
              joint('target', point(face, ...offset), marker.getWorldPosition(new Vector3()));
            }
            if (name === 'clack_crab') {
              for (const [j, s] of [-1, 1].entries())
                joint('pincer', position('claw_' + j), point('body', s * 0.727, 0.052, 0.775));
            } else if (name === 'puffer_blimp') {
              const k = size('body');
              peak = Math.max(peak, k);
              joint('basket', position('basket'), point('body', 0, -0.501 * k, 0));
              joint('propeller', position('fan'), point('body', 0, 0, -1.214 * k));
            } else if (name === 'spring_ram') {
              const cart = local('cart'),
                head = local('head');
              const extension = head.z - cart.z;
              small = Math.min(small, extension);
              peak = Math.max(peak, extension);
              for (let j = 0; j < 4; j++) {
                const s = j % 2 ? 1 : -1;
                joint(
                  'wheel',
                  position('wheel_' + j),
                  world(s * 0.721, 0.388, cart.z + (j < 2 ? -1 : 1) * 0.506),
                );
                joint(
                  'rod',
                  position('spring_' + j),
                  world(0, 1.231, cart.z - 0.148 + ((extension + 0.01) * (j + 1)) / 4),
                );
                const distance = cart.z + (Math.max(0, t - 1.7) * 2 * Math.PI * 0.387) / 1.2;
                expect(s * find('wheel_' + j).rotation.z * 0.387).toBeCloseTo(distance, 4);
              }
            } else {
              small = Math.min(small, size('face'));
              if (t > 0.6 && size('eye_0') > 0.55 && !leftBlink) leftBlink = t;
              if (t > 0.6 && size('eye_1') > 0.55 && !rightBlink) rightBlink = t;
            }
          }
          if (name === 'spring_ram') {
            expect(peak).toBeGreaterThan(0.79);
            expect(small).toBeLessThan(0.2);
          }
          if (name === 'puffer_blimp') expect(peak).toBeGreaterThan(1.24);
          if (name === 'copper_snail') {
            expect(small).toBeLessThan(0.31);
            expect(rightBlink - leftBlink).toBeGreaterThan(0.13);
          }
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
