import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { type Fxir } from '@tavlei-fx/spec';
import source from '../../../spec/test/fixtures/mesh-min.json';
import { playFx } from '../src/effect';

function tracked(aim = true, rotate = true, world = false) {
  const fx = structuredClone(source) as unknown as Fxir;
  const em = fx.emitters[0]!;
  delete em.trail;
  delete em.rotation3d;
  em.aim = aim;
  em.anchor = aim ? 'source' : 'target';
  em.space = world ? 'world' : 'local';
  em.offsetOverPhase = [
    [
      [0, -2],
      [1, 2],
    ],
    [
      [0, 0],
      [0.5, 3],
      [1, 1],
    ],
    [[0, 0.5]],
  ];
  if (rotate)
    em.rotation3dOverPhase = [
      [[0, 0]],
      [[0, 0]],
      [
        [0, 0],
        [1, 720],
      ],
    ];
  const from = new THREE.Object3D(),
    to = new THREE.Object3D();
  from.position.set(10, 1, -3);
  to.position.set(10, 1, 2);
  const scene = new THREE.Scene();
  scene.add(from, to);
  const inst = playFx(fx, { element: 'fire', from, to, seed: 9 });
  scene.add(inst.object);
  const emitter = inst.object.getObjectByName('anchor:' + em.anchor)!.children[0]!;
  return { inst, emitter, from, to };
}
function position(emitter: THREE.Object3D, ...expected: number[]) {
  const v = emitter.getWorldPosition(new THREE.Vector3());
  for (const [i, n] of expected.entries()) expect(v.getComponent(i)).toBeCloseTo(n, 6);
}
describe('emitter origin over a phase', () => {
  it.each([24, 30, 40, 48, 50, 60, 72, 90, 120, 144])('uses the start-of-step pose at %i Hz', (hz) => {
    const { inst, emitter } = tracked();
    // Aim towards +Z. The offset follows yaw, untouched by the local 720-degree spin.
    for (let i = 0; i < hz * 0.46; i++) {
      const u = Math.max(0, Math.min(1, (i / hz - 0.1) / 0.2));
      inst.step(1 / hz);
      position(emitter, 9.5, 1 + (u <= 0.5 ? 6 * u : 5 - 4 * u), -3 - 2 + 4 * u);
    }
    inst.reset([0, 0, 0], [1, 0, 0]);
    position(emitter, -2, 0, 0.5);
    inst.dispose();
  });
  it('follows a moving parent with no aim or rotation and no accumulated drift', () => {
    const { inst, to, emitter } = tracked(false, false);
    inst.step(0.1);
    to.position.set(5, 4, -1);
    inst.step(0.1);
    position(emitter, 3, 4, -0.5);
    inst.step(0.05);
    position(emitter, 5, 7, -0.5);
    expect(emitter.quaternion.angleTo(new THREE.Quaternion())).toBeCloseTo(0);
    inst.dispose();
  });
  it.each([true, false])('only local particles follow an offset after launch (world=%s)', (world) => {
    const { inst, emitter } = tracked(true, false, world);
    const sys = (
      inst as unknown as { systems: { particleNum: number; particles: { position: THREE.Vector3 }[] }[] }
    ).systems[0]!;
    for (let i = 0; i < 9; i++) inst.step(1 / 60);
    expect(sys.particleNum).toBe(1);
    const point = () => {
      const p = sys.particles[0]!.position;
      const result = new THREE.Vector3(p.x, p.y, p.z);
      return world ? result : emitter.localToWorld(result);
    };
    const initial = point();
    for (let i = 0; i < 6; i++) inst.step(1 / 60);
    expect(sys.particleNum).toBe(1);
    const change = point().distanceTo(initial);
    if (world) expect(change).toBeCloseTo(0, 6);
    else expect(change).toBeGreaterThan(1);
    inst.dispose();
  });
  it('samples a new bearing for world-space spawns and resets on a vertical aim', () => {
    const { inst, emitter, to } = tracked(true, false, true);
    inst.step(0.1);
    to.position.set(9, 1, -3);
    inst.step(0.1);
    position(emitter, 12, 1, -3.5);
    to.position.set(10, 5, -3);
    inst.step(0.01);
    position(emitter, 10, 4, -2.5);
    inst.dispose();
  });
});
