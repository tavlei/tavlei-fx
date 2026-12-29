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

const cases: [string, number, number, number][] = [
  ['ridge_tent', 6, -21, 1.786],
  ['orchard_cart', 4, -31, 1.674],
  ['cuckoo_tower', 6, 23, 1.721],
  ['moon_stage', 15, -16, 1.738],
];
for (const [name, count, yaw, ready] of cases) {
  it(
    name + ' deploys from one contact point, keeps the joints together and resets',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/spawn/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const cue = (id: string) => fx.emitters.find((e) => e.id === id)!.bursts![0]!.time;
      expect(cue('release')).toBeGreaterThan(0);
      expect(cue('release')).toBeLessThan(cue('brace'));
      expect(cue('brace')).toBeLessThan(ready);
      expect(cue('ready')).toBe(ready);
      expect(fx.emitters.every((e) => e.anchor === 'target' && !e.aim)).toBe(true);
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh) || typeof e.size !== 'number') throw Error(e.id);
        expect(e.size).toBeGreaterThan(0);
        expect(e.sizeOverLifetime).toEqual([
          [0, 1],
          [1, 1],
        ]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^caravan_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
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
      const systems = (instance as unknown as { systems: { emitter: Object3D; particleNum: number }[] })
        .systems;
      const parts = solids.map((e) => systems[fx.emitters.indexOf(e)]!);
      const keys = solids.map((e) => e.id.slice(5));
      const find = (key: string) => parts[keys.indexOf(key)]!.emitter;
      const position = (key: string) => find(key).getWorldPosition(new Vector3());
      let first: Quaternion[] | undefined;
      try {
        for (const rate of [240, 30]) {
          instance.reset(anchor, anchor);

          const origin = new Vector3(...anchor),
            up = new Vector3(0, 1, 0);
          const world = (x: number, y: number, z: number) =>
            new Vector3(x, y, z).applyAxisAngle(up, (yaw * Math.PI) / 180).add(origin);
          const drift = new Map<string, number>();
          const joint = (label: string, p: Vector3, q: Vector3) =>
            drift.set(label, Math.max(drift.get(label) ?? 0, p.distanceTo(q)));
          const low = parts.map(() => Infinity);
          const local = (key: string) =>
            position(key)
              .sub(origin)
              .applyAxisAngle(up, (-yaw * Math.PI) / 180);
          const angle = (key: string) => find(key).getWorldQuaternion(new Quaternion());
          const point = (key: string, x: number, y: number, z: number) =>
            new Vector3(x, y, z).applyQuaternion(angle(key)).add(position(key));
          let clearance = Infinity,
            panelGap = Infinity;
          const steps = rate * 2.9;
          for (let k = 0; k < steps; k++) {
            instance.step(1 / rate);
            scene.updateMatrixWorld(true);
            if (k === 0) {
              if (!first) first = parts.map((s) => s.emitter.quaternion.clone());
              else
                parts.forEach((s, i) =>
                  expect(s.emitter.quaternion.angleTo(first![i]!)).toBeLessThan(0.000001),
                );
            }
            joint('base', position('base'), origin);
            for (const [i, p] of parts.entries()) {
              const size = solids[i]!.size as number;
              low[i] = Math.min(low[i]!, bottom(p.emitter, vertices[i]!, size) - origin.y);
            }
            if (name === 'ridge_tent') {
              const ridge = position('ridge');
              for (const side of ['west', 'east']) {
                joint('roof', position(side), ridge);
                const foot = point(side, 1.565, 0, 0.88);
                const rail = foot.clone();
                rail.y = origin.y + 0.176;
                joint('sliding rail', foot, rail);
              }
              joint('brass eye', position('lantern'), world(0, ridge.y - origin.y, 1.058));
              // The pennant tip must stay outside the right canvas panel.
              const tip = point('pennant', 0.634, 0.387, 0)
                .sub(ridge)
                .applyQuaternion(angle('east').invert());
              clearance = Math.min(clearance, tip.y - 0.031);
            } else if (name === 'orchard_cart') {
              joint('counter pivot', position('shelf'), world(0, 0.807, 0.541));
              joint('fruit sign', position('sign'), world(0, local('awning').y + 0.359, 0));
              clearance = Math.min(clearance, 1.272 - (local('awning').y - 0.817));
            } else if (name === 'cuckoo_tower') {
              const h = local('house').y;
              joint('upper tier', position('drum'), world(0, h - 0.588, 0));
              joint('minute', position('minute'), world(0, h + 0.5, 0.691));
              joint('hour', position('hour'), world(0, h + 0.5, 0.652));
              if (k / rate < 1.39) expect(local('cuckoo').z).toBeCloseTo(0.174, 4);
            } else {
              joint('lift', position('arch'), position('apron'));
              const h = local('arch').y;
              joint('crescent', point('moon', -0.105, 0, 0), world(-0.111, h + 1.218, -0.115));
              for (const [i, [x, z]] of (
                [
                  [-0.51, -0.157],
                  [0.151, -0.244],
                  [0.439, -0.119],
                ] as const
              ).entries())
                joint('star', position('star_' + i), world(x, h + 1.218, z));
              for (let i = 0; i < 4; i++) {
                const left = local('fold_0_' + i),
                  right = local('fold_1_' + i);
                joint('curtains', right, new Vector3(-left.x, h + 0.041, 0.041 + 0.133 * i));
                if (i > 0) panelGap = Math.min(panelGap, right.x - local('fold_1_' + (i - 1)).x);
              }
            }
          }
          for (const [label, dist] of drift) expect(dist, label).toBeLessThan(0.00045);
          for (const [i, y] of low.entries())
            expect(y, keys[i] + ' ground clearance').toBeGreaterThanOrEqual(-0.0001);
          expect(low[0]).toBeLessThan(0.004);
          if (name === 'ridge_tent') {
            expect(clearance).toBeGreaterThan(0.01);
            expect(local('ridge').y).toBeGreaterThan(1.46);
          } else if (name === 'orchard_cart') {
            expect(clearance).toBeGreaterThan(0.04);
            joint('counter reach', point('shelf', 0, 0.426, 0), world(0, 0.807, 0.967));
            expect(drift.get('counter reach')).toBeLessThan(0.0002);
          } else if (name === 'cuckoo_tower') {
            expect(local('cuckoo').z).toBeCloseTo(0.8, 4);
            for (const pin of ['hour', 'minute'])
              expect(up.clone().applyQuaternion(angle(pin)).distanceTo(up)).toBeLessThan(0.0001);
          } else {
            expect(panelGap).toBeGreaterThan(0.025);
            expect(local('fold_1_0').x).toBeGreaterThan(0.71);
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
