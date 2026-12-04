import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/emission.json';

const base = (effect as unknown as Fxir).emitters[0]!;
type Case = { name: string; rate: number; duration: number; looping: boolean; bursts: { time: number; count: number }[]; dt: number; spawned: number[] };

/** Particles quarks spawns per step for one case (lifetime long enough that none dies). */
function quarksSpawned(c: Case): number[] {
  const em: Emitter = { ...base, rate: c.rate, loop: c.looping, bursts: c.bursts, lifetime: 1000, maxParticles: 1000, subEmitters: undefined };
  const params = toQuarksConfig(em, base.colorOverLifetime, getTextures());
  params.duration = c.duration;
  const sys = new ParticleSystem(params);
  const scene = new THREE.Scene();
  scene.add(sys.emitter);
  const out: number[] = [];
  let last = 0;
  for (let i = 0; i < c.spawned.length; i++) {
    (sys as unknown as { update(dt: number): void }).update(c.dt); // private in the typings; the renderer calls it
    out.push(sys.particleNum - last);
    last = sys.particleNum;
  }
  return out;
}

describe('emission vector (spec/test-vectors/emission.json)', () => {
  for (const c of (vector as { cases: Case[] }).cases)
    it(c.name, () => {
      expect(quarksSpawned(c)).toEqual(c.spawned);
    });
});
