import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { type Fxir } from '@tavlei-fx/spec';
import source from '../../../spec/test/fixtures/mesh-min.json';
import { playFx } from '../src/effect';
import { ClockDriver } from '../src/clock-driver';

const D = Math.PI / 180;
function sample(aim: boolean) {
  const fx = structuredClone(source) as unknown as Fxir;
  const em = fx.emitters[0]!;
  delete em.trail;
  delete em.rotation3d;
  em.rotation3dOverPhase = [
    [
      [0, -15],
      [1, 35],
    ],
    [[0, 22]],
    [
      [0, 0],
      [1, 540],
    ],
  ];
  em.aim = aim;
  const inst = playFx(fx, { element: 'fire', from: [0, 0, 0], to: [0, 0, 2], seed: 9 });
  const scene = new THREE.Scene();
  scene.add(inst.object);
  const sys = (inst as unknown as { systems: { particleNum: number; emitter: THREE.Object3D }[] })
    .systems[0]!;
  return { inst, sys };
}

describe('mesh rotation tracks', () => {
  it.each([24, 30, 40, 48, 50, 60, 72, 90, 120, 144])('keeps one mesh through the phase at %i Hz', (hz) => {
    const { inst, sys } = sample(true);
    const heading = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
    let active = 0;
    for (let i = 0; i < hz * 0.46; i++) {
      const u = Math.max(0, Math.min(1, (inst.time - 0.1) / 0.2));
      const local = new THREE.Quaternion().setFromEuler(
        new THREE.Euler((-15 + u * 50) * D, 22 * D, 540 * u * D),
      );
      const expected = heading.clone().multiply(local);
      inst.step(1 / hz);
      expect(Math.abs(sys.emitter.quaternion.dot(expected))).toBeCloseTo(1, 6);
      if (i / hz >= 0.11 && i / hz < 0.3) {
        expect(sys.particleNum).toBe(1);
        active++;
      }
    }
    expect(active).toBeGreaterThan(2);
    inst.reset([0, 0, 0], [1, 0, 0]);
    const initial = new THREE.Quaternion().setFromEuler(new THREE.Euler(-15 * D, 22 * D, 0));
    expect(Math.abs(sys.emitter.quaternion.dot(initial))).toBeCloseTo(1, 6);
    inst.dispose();
  });

  it('wraps with a loop, holds the last proc angle and resets on retrigger', () => {
    const fx = structuredClone(source) as unknown as Fxir;
    fx.taxonomy.lifecycle = 'compound';
    fx.phases = [
      { name: 'loop', start: 0, end: 0.6 },
      { name: 'proc', start: 0, end: 0.2 },
    ];
    const clock = new ClockDriver(fx);
    clock.advance(0.1);
    expect(clock.poseTime('proc')).toBeCloseTo(0.5);
    clock.advance(0.55);
    expect(clock.poseTime('proc')).toBe(1);
    expect(clock.poseTime('loop')).toBeCloseTo(0.05 / 0.6);
    clock.proc();
    expect(clock.poseTime('proc')).toBe(0);
    clock.advance(0.05);
    expect(clock.poseTime('proc')).toBeCloseTo(0.25);
    expect(clock.poseTime('loop')).toBeCloseTo(0.1 / 0.6);
  });

  it('applies the local angles without a heading and reuses the same mesh', () => {
    const { inst, sys } = sample(false);
    for (let i = 0; i < 13; i++) inst.step(1 / 60);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(10 * D, 22 * D, 270 * D));
    expect(Math.abs(sys.emitter.quaternion.dot(q))).toBeCloseTo(1, 6);
    inst.dispose();
  });
});
