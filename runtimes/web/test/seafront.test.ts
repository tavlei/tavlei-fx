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

// Exercise the real three.quarks instances. The idle handoff must also hold
// when a game places the building away from its origin and reuses the clip.
type System = { emitter: Object3D; particleNum: number; particles: { size: { x: number } }[] };
const setups: [string, string, number, number][] = [
  ['shell_opera', 'fall', 11, -14],
  ['crab_cannery', 'burst', 9, 16],
  ['whale_dock', 'breach', 10, -19],
  ['tide_clock', 'shatter', 9, 13],
];
for (const [key, ending, count, yaw] of setups) {
  it(
    key + ' assembles and breaks without changing its rest transforms',
    async () => {
      const files = ['spawn/raise_' + key, 'explosion/' + key + '_' + ending];
      const anchor: Vec3 = [0.781, -1.236, 3.002],
        origin = new Vector3(...anchor),
        axis = new Vector3(0, 1, 0);
      const rest = new Map<string, number[]>();
      for (const [index, id] of files.entries()) {
        const build = index === 0;
        const fx = FxirSchema.parse(JSON.parse(read('effects/' + id + '/toon.fx.json')));
        const solids = fx.emitters.filter((e) => e.id.startsWith('part_'));
        expect(solids.length).toBe(count);
        const vertices = solids.map((e) => {
          const file = e.render.mesh!;
          if (!('file' in file)) throw Error(e.id);
          return JSON.parse(read(file.file)).positions as number[];
        });
        const loader = vi.spyOn(DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
          const name = new URL(url).pathname.split('/').at(-1)!;
          if (!/^seafront_[a-z_]+\.mesh\.json$/.test(name)) throw Error('Unexpected mesh ' + name);
          return 'data:application/json;base64,' + Buffer.from(read('meshes/' + name)).toString('base64');
        });
        try {
          await preloadMeshes(fx);
        } finally {
          loader.mockRestore();
        }
        const scene = new Scene(),
          instance = playFx(fx, { from: anchor, to: anchor, seed: 134 });
        scene.add(instance.object);
        const systems = (instance as unknown as { systems: System[] }).systems;
        const parts = solids.map((s) => systems[fx.emitters.indexOf(s)]!);
        const names = solids.map((s) => s.id.slice(5));
        try {
          for (const hz of [120, 30]) {
            instance.reset(anchor, anchor);
            const end = Math.ceil((build ? 2.577 : 2.09) * hz);
            let deepest = Infinity,
              slide = -Infinity,
              lateral = 0,
              slot = Infinity;
            for (let i = 0; i < end; i++) {
              instance.step(1 / hz);
              scene.updateMatrixWorld(true);
              for (const [j, p] of parts.entries()) {
                const part = names[j]!;
                if (!p.particleNum) continue;
                const size = p.particles[0]!.size.x;
                const at = build ? i === end - 1 : i === 1;
                if (at) {
                  const pose = [...p.emitter.matrixWorld.elements, size];
                  if (!rest.has(part)) {
                    expect(build).toBe(true);
                    rest.set(part, pose);
                  } else
                    expect(
                      Math.max(...pose.map((v, n) => Math.abs(v - rest.get(part)![n]!))),
                      part,
                    ).toBeLessThan(0.000003);
                }
                if (size < 0.003) continue;
                const ground = bottom(p.emitter, vertices[j]!, size) - origin.y;
                deepest = Math.min(deepest, ground);
                if (part === 'dinghy' && size > 0.55) {
                  const local = p.emitter
                    .getWorldPosition(new Vector3())
                    .sub(origin)
                    .applyAxisAngle(axis, (-yaw * Math.PI) / 180);
                  slide = Math.max(slide, local.z);
                  lateral = Math.max(lateral, Math.abs(local.x));
                  if (local.z < 0.841) slot = Math.min(slot, ground);
                }
              }
            }
            expect(rest.size).toBe(count);
            expect(deepest).toBeGreaterThan(-0.002);
            if (key === 'whale_dock') {
              expect(slide).toBeGreaterThan(build ? 0.49 : 1.391);
              expect(lateral).toBeLessThan(0.081);
              expect(slot).toBeGreaterThan(0.37);
            }
            for (let i = 0; i < hz; i++) instance.step(1 / hz);
            expect(instance.done).toBe(true);
            expect(parts.every((p) => p.particleNum === 0)).toBe(true);
          }
        } finally {
          instance.dispose();
        }
      }
      expect(rest.size).toBe(count);
    },
    15000,
  );
}
