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

const cases: [string, number, number, string, number][] = [
  ['harbor_beacon', 4, -18, 'lens', 0.839],
  ['lily_spring', 14, 16, 'pearl', 0.927],
  ['clock_hall', 6, 21, 'minute', 0.881],
  ['sky_harbor', 5, -19, 'rotor', 0.783],
];
for (const [name, count, yaw, device, scale] of cases) {
  it(
    name + ' keeps its upgrade attached in an offset scene at 30 and 120 Hz',
    async () => {
      const fx = FxirSchema.parse(JSON.parse(read('effects/level_up/' + name + '/toon.fx.json')));
      const solids = fx.emitters.filter((e) => e.render.mode === 'mesh');
      expect(solids.length).toBe(count);
      const cue = (id: string) => fx.emitters.find((e) => e.id === id)!.bursts![0]!.time;
      const built = cue('built'),
        ready = cue('ready'),
        power = cue('power'),
        settled = cue('settled');
      expect(ready).toBe(1.634);
      expect(power).toBe(1.906);
      const vertices = solids.map((e) => {
        const mesh = e.render.mesh!;
        if (!('file' in mesh) || typeof e.size !== 'number') throw Error(e.id);
        expect(e.size).toBeGreaterThan(0);
        expect(e.sizeOverLifetime![0]).toEqual([0, 0]);
        return JSON.parse(read(mesh.file)).positions as number[];
      });
      const resolve = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
        const file = new URL(url).pathname.split('/').at(-1)!;
        if (!/^upgrade_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected mesh ' + file);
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

          const marker = systems[fx.emitters.findIndex((e) => e.id === 'power')]!.emitter;
          const times = [
            ...new Set([
              ...Array.from({ length: Math.round(rate * 3.7) }, (_, n) => n / rate),
              built,
              ready,
              power,
              settled,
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

            if (t < built) continue;
            joint('ground', position('foundation'), origin);
            if (t === power) {
              checks++;
              joint('device', position(device), marker.getWorldPosition(new Vector3()));
              expect(size(device)).toBeCloseTo(scale, 5);
            }
            const relative = (x: number, y: number, z: number) => world(x, y, z).sub(origin);
            if (device === 'lens') {
              joint('lantern', position('lens'), position('gallery').add(relative(0, 0.394, 0)));
              joint('column', position('gallery'), world(0, 1.093 + (1.074 * size('shaft')) / scale, 0));
            } else if (device === 'minute') {
              const k = size('tower') / scale;
              joint('hands', position('minute'), position('hour').add(relative(0, 0, 0.035 * k)));
              for (const s of [-1, 1])
                joint(
                  'bell',
                  position(s < 0 ? 'west' : 'east'),
                  position('tower').add(relative(s * 0.868 * k, 0.615 * k, 0)),
                );
            } else if (device === 'rotor') {
              joint('propeller', position('rotor'), position('station').add(relative(0, 1.206, 0.745)));
              for (const s of [-1, 1])
                joint(
                  'wing',
                  position(s < 0 ? 'left' : 'right'),
                  position('station').add(relative(s * 0.714, 1.062, 0)),
                );
            } else {
              const c = position('column').add(relative(0, (0.873 * size('column')) / scale, 0));
              for (let i = 0; i < 3; i++) {
                joint('petals', position('petal_' + i).lerp(position('petal_' + (i + 3)), 0.5), c);
              }
            }
          }
          expect(checks).toBe(1);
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
