import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { hitTime, type Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import vector from '../../../spec/test-vectors/semantics-effect.json';

const fx = structuredClone(vector) as unknown as Fxir;
fx.elements.ice = { gradients: { core: [{ t: 0, color: '#88ccff', a: 1 }, { t: 1, color: '#ffffff', a: 0 }] } };
const from: [number, number, number] = [-2, 1, 0];
const to: [number, number, number] = [2, 1, 0];
const DT = 1 / 60;

describe('playFx', () => {
  it('onHit fires exactly once at t=1.1 when stepping 1/60', () => {
    const inst = playFx(fx, { from, to });
    let hits = 0;
    inst.onHit(() => hits++);
    for (let i = 0; i < 65; i++) inst.step(DT);
    expect(hits).toBe(0);
    inst.step(DT);
    expect(inst.time).toBeCloseTo(hitTime(fx)!, 6);
    expect(hits).toBe(1);
    for (let i = 0; i < 120; i++) inst.step(DT);
    expect(inst.time).toBeGreaterThan(2);
    expect(hits).toBe(1);
  });

  it('zero distance: no NaN in anchor positions, hit fires once', () => {
    const p: [number, number, number] = [1, 1, 1];
    const inst = playFx(fx, { from: p, to: p });
    let hits = 0;
    inst.onHit(() => hits++);
    for (let i = 0; i < 130; i++) {
      inst.step(DT);
      inst.object.updateMatrixWorld(true);
      inst.object.traverse((o) => {
        for (const v of o.position.toArray()) expect(Number.isNaN(v)).toBe(false);
      });
    }
    expect(hits).toBe(1);
  });

  it('unknown element throws with a suggestion (v1: notFound over taxonomy elements)', () => {
    expect(() => playFx(fx, { from, to, element: 'fyre' })).toThrow('unknown element "fyre". Did you mean "fire"?');
  });

  it('done after duration', () => {
    const inst = playFx(fx, { from, to });
    for (let i = 0; i < 119; i++) inst.step(DT);
    expect(inst.done).toBe(false);
    for (let i = 0; i < 2; i++) inst.step(DT);
    expect(inst.done).toBe(true);
  });

  it('moves the projectile anchor along the path before advancing time', () => {
    const inst = playFx(fx, { from, to });
    const proj = inst.object.getObjectByName('anchor:projectile')!;
    expect(proj.position.toArray()).toEqual(from);
    for (let i = 0; i < 48; i++) inst.step(DT); // t = 0.8 at the last step's end, 0.7833 at its start
    const s = (0.8 - 0.3 - DT) / 0.8;
    expect(proj.position.x).toBeCloseTo(-2 + 4 * s, 5);
  });

  it('applies the element gradient to the emitter', () => {
    const fire = playFx(fx, { from, to, element: 'fire' });
    const ice = playFx(fx, { from, to, element: 'ice' });
    expect(fire.object).not.toBe(ice.object);
    expect(() => fire.step(DT)).not.toThrow();
  });

  it('advances particles when the instance is in a scene (travel emitter spawns)', () => {
    const scene = new THREE.Scene();
    const inst = playFx(fx, { from, to });
    scene.add(inst.object);
    for (let i = 0; i < 60; i++) inst.step(DT); // t = 1.0, travel phase
    const sys = (inst as unknown as { systems: { particleNum: number }[] }).systems;
    expect(sys[0]!.particleNum).toBeGreaterThan(0);
    // charge phase (t < 0.3) emits nothing for a travel emitter
    const early = playFx(fx, { from, to });
    scene.add(early.object);
    for (let i = 0; i < 10; i++) early.step(DT);
    expect((early as unknown as { systems: { particleNum: number }[] }).systems[0]!.particleNum).toBe(0);
  });
});
