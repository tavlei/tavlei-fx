import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import type { ParticleSystem } from 'three.quarks';
import { expect, it } from 'vitest';
import type { Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';

for (const style of ['toon', 'realistic']) {
  it(`${style} feathers ride a moving socket while shed particles keep their own path`, () => {
    const url = new URL(`../../../effects/aura/wings/${style}.fx.json`, import.meta.url);
    const fx = JSON.parse(readFileSync(url, 'utf8')) as Fxir;
    const socket = new THREE.Object3D(), player = new THREE.Group();
    player.position.set(-1, 0, 2);
    socket.position.y = .74;
    player.add(socket);
    const inst = playFx(fx, { from: socket, to: socket, element: 'fire' });
    new THREE.Scene().add(inst.object, player);
    const systems = (inst as unknown as { systems: ParticleSystem[] }).systems;
    for (let i = 0; i < 35; i++) inst.step(1 / 60);

    const fixed = new Map<number[], THREE.Vector3>();
    const loose: number[] = [];
    fx.emitters.forEach((em, i) => {
      if (!em.sub) return;
      const sys = systems[i]!;
      if (/^(motes|soot|ember)_/.test(em.id)) {
        expect(sys.worldSpace).toBe(true);
        if (sys.particleNum) loose.push(i);
        return;
      }
      expect(sys.worldSpace).toBe(false);
      for (let k = 0; k < sys.particleNum; ++k) {
        const frame = sys.particles[k]!.parentMatrix!.elements;
        fixed.set(frame, new THREE.Vector3().fromArray(frame, 12));
      }
    });
    expect(fixed.size).toBeGreaterThan(10);
    expect(loose.length).toBeGreaterThan(0);
    const delta = new THREE.Vector3(.3, 1.25, -.55);
    player.position.add(delta);
    inst.step(1 / 60);
    let samples = 0;
    for (const sys of systems) {
      for (let k = 0; k < sys.particleNum; ++k) {
        const frame = sys.particles[k]!.parentMatrix?.elements;
        const start = frame && fixed.get(frame);
        if (!frame || !start) continue;
        const movement = new THREE.Vector3().fromArray(frame, 12).sub(start);
        expect(movement.distanceTo(delta)).toBeLessThan(1e-6);
        samples++;
      }
    }
    expect(samples).toBeGreaterThan(10);
    inst.dispose();
  });
}
