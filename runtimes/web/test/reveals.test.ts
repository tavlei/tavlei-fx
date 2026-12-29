import { readFileSync } from 'node:fs';
import { it, expect, vi } from 'vitest';
import { Scene, Object3D, DefaultLoadingManager, Vector3, Quaternion } from 'three';
import { FxirSchema, type Vec3 } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import { preloadMeshes } from '../src/modules/mesh';

const read = (file: string) => readFileSync(new URL('../../../' + file, import.meta.url), 'utf8');
function bottom(object: Object3D, vertices: number[]) {
  const m = object.matrixWorld.elements;
  let y = Infinity;
  for (let j = 0; j < vertices.length; j += 3) {
    y = Math.min(y, m[1] * vertices[j]! + m[5] * vertices[j + 1]! + m[9] * vertices[j + 2]! + m[13]);
  }
  return y;
}
const cases: [string, string[], number][] = [
  ['coin_coffer', ['base', 'lid'], 8],
  ['mimic_snap', ['base', 'jaw'], 4],
  ['lotus_geode', ['base', ...Array.from({ length: 6 }, (_, i) => 'petal_' + i)], 8],
  ['sun_shrine', ['base', 'left', 'right'], 6],
];
for (const [name, fixed, count] of cases) {
  it(
    name + ' keeps its hinges, clears the floor and resets after playback',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/spawn/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      expect(fx.emitters.every((e) => e.anchor === 'target' && !e.aim)).toBe(true);
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh)) throw Error(e.id);
        expect(e.size).toBe(1);
        expect(e.sizeOverLifetime).toEqual([
          [0, 1],
          [1, 1],
        ]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^reveal_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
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
          const min = solids.map(() => Infinity),
            last = solids.map(() => Infinity);
          const base = new Vector3(...anchor);
          const hinges = new Map<string, Vector3>();
          const peaks = solids.map(() => 0);
          let maxDrift = 0,
            separation = 0,
            open = 0;
          const steps = rate * 2.6;
          for (let k = 0; k <= steps; k++) {
            instance.step(1 / rate);
            scene.updateMatrixWorld(true);
            if (k === 0) {
              for (const name of fixed) hinges.set(name, position(name));
              if (!first) first = parts.map((s) => s.emitter.quaternion.clone());
              else
                parts.forEach((s, i) => expect(s.emitter.quaternion.angleTo(first![i]!)).toBeLessThan(1e-6));
            }
            for (const name of fixed)
              maxDrift = Math.max(maxDrift, position(name).distanceTo(hinges.get(name)!));
            maxDrift = Math.max(maxDrift, position('base').distanceTo(base));
            for (const [i, p] of parts.entries()) {
              last[i] = bottom(p.emitter, vertices[i]!) - anchor[1];
              min[i] = Math.min(min[i]!, last[i]!);
              peaks[i] = Math.max(peaks[i]!, p.emitter.getWorldPosition(new Vector3()).y - anchor[1]);
            }
            if (name === 'sun_shrine')
              for (const side of ['left', 'right']) {
                const expected = position('sun').add(
                  new Vector3(side === 'left' ? -0.244 : 0.244, 0, -0.087),
                );
                separation = Math.max(separation, expected.distanceTo(position('fan_' + side)));
              }
            if (name === 'mimic_snap') {
              const angle = first![1]!.angleTo(find('jaw').quaternion);
              if (k / rate < 0.8) open = Math.max(open, angle);
              if (Math.abs(k / rate - 0.949) < 1 / (2 * rate)) expect(angle).toBeLessThan(0.26);
            }
          }
          expect(maxDrift).toBeLessThan(0.00001);
          expect(separation).toBeLessThan(0.000001);
          for (const [i, low] of min.entries())
            expect(low, keys[i] + ' ground clearance').toBeGreaterThanOrEqual(-0.0001);
          expect(last[0]).toBeLessThan(0.004);
          if (name === 'coin_coffer')
            for (let i = 2; i < count; i++) {
              expect(peaks[i]).toBeGreaterThan(1.56);
              expect(last[i]).toBeLessThan(0.004);
            }
          if (name === 'mimic_snap') expect(open).toBeGreaterThan(1);
          if (name === 'lotus_geode') expect(peaks[7]).toBeGreaterThan(1.79);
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
