import { readFileSync } from 'node:fs';
import { it, expect, vi } from 'vitest';
import { Scene, Object3D, DefaultLoadingManager, Vector3 } from 'three';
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

const cases: [string, number, number, string, Vec3][] = [
  ['waffle_roost', 5, -24, 'cake', [0, 0.956, 0.728]],
  ['snow_cone', 6, 29, 'cup', [0, 0.911, 1.022]],
  ['panda_steamer', 7, -17, 'tray', [0, 1.148, 0.677]],
  ['popcorn_parade', 13, 21, 'box', [0.403, 0.956, 0.698]],
];
for (const [name, count, yaw, food, spot] of cases) {
  it(
    name + ' produces, hands off and resets in an offset scene',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/spawn/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const cue = (id: string) => fx.emitters.find((e) => e.id === id)!.bursts![0]!.time;
      const built = cue('built'),
        ready = cue('ready'),
        collect = cue('collect'),
        reset = cue('reset');
      expect(ready).toBe(2.477);
      expect(collect).toBe(3.064);
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh) || typeof e.size !== 'number') throw Error(e.id);
        expect(e.size).toBeGreaterThan(0);
        expect(e.sizeOverLifetime![0]).toEqual([0, 0]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^festival_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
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
              .multiplyScalar(0.916)
              .applyAxisAngle(up, (yaw * Math.PI) / 180)
              .add(origin);
          const drift = new Map<string, number>();
          const joint = (label: string, p: Vector3, q: Vector3) =>
            drift.set(label, Math.max(drift.get(label) ?? 0, p.distanceTo(q)));
          const low = parts.map(() => Infinity);

          const marker = systems[fx.emitters.findIndex((e) => e.id === 'collect')]!.emitter;
          const times = [
            ...new Set([
              ...Array.from({ length: Math.round(rate * 3.7) }, (_, n) => n / rate),
              built,
              ready,
              collect,
              reset,
              3.7,
            ]),
          ].sort((a, b) => a - b);
          const size = (key: string) => parts[keys.indexOf(key)]!.particles[0]!.size.x;
          let initial: number[][] = [];
          let pickups = 0;
          for (const [i, t] of times.entries()) {
            instance.step((times[i + 1] ?? 3.7 + 1 / rate) - t);
            scene.updateMatrixWorld(true);
            for (const [j, p] of parts.entries()) {
              expect(p.particleNum).toBe(1);
              low[j] = Math.min(low[j]!, bottom(p.emitter, vertices[j]!, p.particles[0]!.size.x) - origin.y);
            }
            if (t === built || t === reset || t === 3.7) {
              const rows = parts.map((p) => [...p.emitter.matrixWorld.elements, p.particles[0]!.size.x]);
              if (t === built) initial = rows;
              else
                for (const [j, row] of rows.entries()) {
                  expect(Math.max(...row.map((x, n) => Math.abs(x - initial[j]![n]!))), keys[j]).toBeLessThan(
                    0.00005,
                  );
                }
            }
            if (t === ready) {
              joint('plate', position(food), world(...spot));
              expect(size(food)).toBeCloseTo(0.916, 5);
            }
            if (t === collect) {
              pickups++;
              const order = position(food);
              joint('collect', order, marker.getWorldPosition(new Vector3()));
            }
            if (t < built) continue;
            if (food === 'cake') {
              joint('iron hinge', position('iron'), world(0, 0.976, 0.223));
              if (t >= ready && t <= collect)
                joint(
                  'butter',
                  position('butter'),
                  position('cake').add(world(0.032, 0.16, 0.025).sub(origin)),
                );
            } else if (food === 'cup') {
              const lift = position('blade');
              const spindle = world(0, 0, 0.465);
              spindle.y = lift.y;
              joint('center of shaver', spindle, lift);
              if (size('scoop') > 0.24)
                joint('ice in cup', position('scoop'), position('cup').add(world(0, 0.359, 0).sub(origin)));
            } else if (food === 'tray') {
              if (t >= ready && t <= collect) {
                joint('front bun', position('bun_2'), position(food).add(world(0, 0, 0.226).sub(origin)));
                for (const s of [-1, 1]) {
                  joint(
                    'bun',
                    position(s === 1 ? 'bun_0' : 'bun_1'),
                    position(food).add(world(0.214 * s, 0, -0.13).sub(origin)),
                  );
                }
              }
            } else {
              joint('kettle axle', position('kettle'), world(-0.446, 1.637, 0.651));
              joint('marquee', position('star'), position('roof').add(world(0, 0.567, 0.631).sub(origin)));
            }
          }
          expect(pickups).toBe(1);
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
