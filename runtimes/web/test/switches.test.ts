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
  ['finch_lever', 7, -18, 1.457],
  ['lily_plate', 12, 21, 1.731],
  ['sun_mirror', 4, 13, 1.666],
  ['owl_door', 4, -19, 1.823],
];
for (const [name, count, yaw, ready] of cases) {
  it(
    name + ' activates once, aligns its mechanical pivots and resets',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/spawn/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const cue = (id: string) => fx.emitters.find((e) => e.id === id)!.bursts![0]!.time;
      expect(cue('touch')).toBeGreaterThan(0);
      expect(cue('touch')).toBeLessThan(cue('trigger'));
      expect(cue('trigger')).toBeLessThan(ready);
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
        if (!/^switches_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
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
            seam = Infinity,
            passage = Infinity;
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
            if (name === 'finch_lever') {
              joint('spindle', position('handle'), world(0, 0.887, 0));
              // Collar edges have to overlap at every extension, including overshoot.
              const h = ['lower', 'upper', 'flag'].map((key) => {
                const y = local(key).y;
                joint('staff', position(key), world(0, y, -0.581));
                return y;
              });
              clearance = Math.min(
                clearance,
                0.758 - (h[0]! - 0.678),
                h[0]! - (h[1]! - 0.678),
                h[1]! - (h[2]! - 0.683),
              );
              for (const [i, key] of ['left', 'right'].entries())
                joint('wing', position(key), world(i ? 0.259 : -0.259, 0.864, 0.415));
            } else if (name === 'lily_plate') {
              const y = local('pad').y;
              joint('stamens', position('stamens'), world(0, y + 0.146, 0));
              const heart = local('heart');
              for (let i = 0; i < 8; i++) {
                const key = 'leaf_' + i;
                const a = (i * Math.PI) / 4;
                joint('petal', position(key), world(0.411 * Math.cos(a), y + 0.112, -0.411 * Math.sin(a)));
                // Test the radial inward curve against the widest part of the seed.
                const v = vertices[keys.indexOf(key)]!;
                const m = find(key).matrixWorld.elements;
                for (let j = 0; j < v.length; j += 3) {
                  const x = v[j]!,
                    z = v[j + 2]!,
                    h = v[j + 1]!;
                  const dy = m[1] * x + m[5] * h + m[9] * z + m[13] - origin.y - heart.y;
                  if (Math.abs(dy) > 0.296) continue;
                  const px = m[0] * x + m[4] * h + m[8] * z + m[12] - origin.x;
                  const pz = m[2] * x + m[6] * h + m[10] * z + m[14] - origin.z;
                  clearance = Math.min(clearance, Math.hypot(px, pz) - 0.349);
                }
              }
            } else if (name === 'sun_mirror') {
              joint('glass spindle', position('glass'), world(0, 1.761, 0));
              joint('rim', position('glass'), position('rim'));
              joint('pin', position('compass'), point('glass', 0, 0, 0.287));
              clearance = Math.min(clearance, position('compass').distanceTo(position('glass')) - 0.239);
            } else {
              const latch = local('lock');
              joint('seal', position('lock'), world(0, latch.y, 0.646));
              for (const [i, key] of ['west', 'east'].entries()) {
                const side = i === 0 ? -1 : 1;
                joint('hinge', position(key), world(0.826 * side, 1.036, 0.172));
                // Resolve the full door against the centre plane, including metalwork.
                const v = vertices[keys.indexOf(key)]!,
                  m = find(key).matrixWorld.elements;
                const a = (yaw * Math.PI) / 180;
                let nearest = Infinity;
                for (let j = 0; j < v.length; j += 3) {
                  const x = v[j]!,
                    y = v[j + 1]!,
                    z = v[j + 2]!;
                  const px = m[0] * x + m[4] * y + m[8] * z + m[12] - origin.x;
                  const pz = m[2] * x + m[6] * y + m[10] * z + m[14] - origin.z;
                  nearest = Math.min(nearest, side * (px * Math.cos(a) - pz * Math.sin(a)));
                }
                seam = Math.min(seam, nearest);
                if (nearest > 0.009) clearance = Math.min(clearance, latch.y - 0.481 - (1.036 + 0.847));
                if (k > ready * rate) passage = Math.min(passage, nearest);
              }
            }
          }
          for (const [label, dist] of drift) expect(dist, label).toBeLessThan(0.00045);
          for (const [i, y] of low.entries()) expect(y, keys[i] + ' ground').toBeGreaterThanOrEqual(-0.0001);
          expect(low[0]).toBeLessThan(0.004);
          expect(Number.isFinite(clearance)).toBe(true);
          expect(clearance).toBeGreaterThan(0.011);
          if (name === 'finch_lever') {
            expect(local('flag').y).toBeCloseTo(2.499, 3);
            const tip = point('handle', 0, 1.226, 0)
              .sub(origin)
              .applyAxisAngle(up, (-yaw * Math.PI) / 180);
            expect(tip.x).toBeGreaterThan(0.81);
          } else if (name === 'lily_plate') {
            expect(local('pad').y).toBeCloseTo(0.499, 3);
            expect(local('heart').y).toBeGreaterThan(2.16);
          } else if (name === 'sun_mirror') {
            for (const key of ['rim', 'glass', 'compass'])
              expect(angle(key).angleTo(angle('base'))).toBeLessThan(0.0001);
          } else {
            expect(seam).toBeGreaterThan(0.0001);
            expect(passage).toBeGreaterThan(0.44);
            expect(Number.isFinite(passage)).toBe(true);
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
