import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { expect, it, vi } from 'vitest';
import { FxirSchema } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import { preloadMeshes } from '../src/modules/mesh';

const seekers = [
  'clockwork_swift',
  'mender_seed',
  'tide_ray',
  'signal_lantern',
  'frost_pinwheel',
  'gravity_dial',
];
const rates = [24, 30, 40, 48, 50, 60, 72, 90, 120, 144];
const from: [number, number, number] = [-1, 1, 0];

it.each(seekers)('%s stays assembled until it hits a moving target exactly once', async (name) => {
  const path = new URL(`../../../effects/projectile/${name}/toon.fx.json`, import.meta.url);
  const fx = FxirSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
  const travel = fx.phases.find((p) => p.name === 'travel')!;
  const parts = fx.emitters.flatMap((e, i) => (e.phase === 'travel' && e.render.mode === 'mesh' ? [i] : []));
  expect(parts.length).toBeGreaterThan(0);

  // Load the real checked-in meshes without a server or external requests.
  const resolve = vi.spyOn(THREE.DefaultLoadingManager, 'resolveURL').mockImplementation((url) => {
    const file = new URL(url).pathname.split('/').pop()!;
    if (!/^seek_[a-z_]+\.mesh\.json$/.test(file)) throw Error('Unexpected asset ' + file);
    const mesh = readFileSync(new URL('../../../meshes/' + file, import.meta.url));
    return 'data:application/json;base64,' + mesh.toString('base64');
  });
  try {
    await preloadMeshes(fx);
  } finally {
    resolve.mockRestore();
  }

  const scene = new THREE.Scene();
  const target = new THREE.Object3D();
  target.position.set(1, 1, 0);
  scene.add(target);
  const inst = playFx(fx, { from, to: target, element: fx.defaultElement, seed: fx.seed });
  scene.add(inst.object);
  const systems = (inst as unknown as { systems: { particleNum: number }[] }).systems;
  try {
    for (const hz of rates) {
      inst.reset(from, target);
      let hits = 0,
        frames = 0;
      inst.onHit(() => {
        hits++;
        const at = inst.object.getObjectByName('anchor:target')!.getWorldPosition(new THREE.Vector3());
        expect(at.distanceTo(target.position)).toBeLessThan(1e-6);
      });
      for (let i = 0; i < (fx.duration + 0.1) * hz && !inst.done; i++) {
        const now = i / hz;
        target.position.y = 1.2 + Math.sin(now * 4) * 0.3;
        inst.step(1 / hz);
        if (now >= travel.start - 1e-9 && now < travel.end - 1e-9) {
          frames++;
          for (const part of parts)
            expect(
              systems[part]!.particleNum,
              `${name} / ${fx.emitters[part]!.id} at ${hz}Hz, frame ${i}`,
            ).toBe(1);
        }
      }
      expect(frames).toBeGreaterThan(hz * 0.8);
      expect(hits).toBe(1);
      expect(inst.done).toBe(true);
    }
  } finally {
    inst.dispose();
  }
});
