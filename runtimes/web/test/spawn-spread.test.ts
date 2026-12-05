import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { Fxir } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import vector from '../../../spec/test-vectors/semantics-effect.json';

/** A weapon-tip trail: the projectile anchor crosses 8 m in the 0.8 s travel phase (10 m/s, 1/6 m per step) and drops
 * four point particles per step (rate 240) in world space. */
function tip(space: 'world' | 'local', motion: 'straight' | 'none'): Fxir {
  const fx = structuredClone(vector) as unknown as Fxir;
  fx.motion = { kind: motion };
  const e = fx.emitters[0]!;
  Object.assign(e, { rate: 240, lifetime: 1, maxParticles: 1000, shape: { type: 'point' }, space, size: 0.2 });
  return fx;
}

/** x of the particles each step spawned, for steps 30..33 (inside travel). */
function stepSpawns(fx: Fxir): number[][] {
  const inst = playFx(fx, { from: [-4, 1, 0], to: [4, 1, 0] });
  new THREE.Scene().add(inst.object);
  const sys = (inst as unknown as { systems: { particleNum: number; particles: { position: THREE.Vector3 }[] }[] }).systems[0]!;
  const out: number[][] = [];
  for (let step = 1; step <= 33; step++) {
    const before = sys.particleNum;
    inst.step(1 / 60);
    if (step >= 30) {
      const xs = sys.particles.slice(before, sys.particleNum).map((p) => p.position.x);
      out.push(xs);
    }
  }
  return out;
}

describe('rate spawns of one step spread along the emitter path', () => {
  it('a fast world-space emitter lays one step\'s four particles along its path, evenly, not on one point', () => {
    const per = 8 / 0.8 / 60; // metres the anchor moves per step
    for (const xs of stepSpawns(tip('world', 'straight'))) {
      expect(xs.length).toBe(4);
      const gaps = xs.slice(1).map((x, i) => x - xs[i]!); // spawned oldest (furthest back) first
      for (const g of gaps) expect(g).toBeCloseTo(per / 4, 6);
    }
  });

  it('negative control: a still emitter spawns its step at one point, as before', () => {
    for (const xs of stepSpawns(tip('world', 'none'))) {
      expect(xs.length).toBe(4);
      expect(new Set(xs).size).toBe(1);
    }
  });

  it('negative control: a local-space emitter (particles ride the anchor) is not spread', () => {
    for (const xs of stepSpawns(tip('local', 'straight'))) {
      expect(xs.length).toBe(4);
      expect(new Set(xs).size).toBe(1);
    }
  });
});
