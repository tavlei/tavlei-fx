import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/death.json';

const base = (effect as unknown as Fxir).emitters[0]!;
type Case = { name: string; life: number; dt: number; steps: number };

/** Steps after which quarks still holds the one particle of a burst at 0 with a fixed lifetime. */
function quarksStepsAlive(c: Case): number {
  const em: Emitter = { ...base, rate: 0, loop: false, bursts: [{ time: 0, count: 1 }], lifetime: c.life, subEmitters: undefined };
  const params = toQuarksConfig(em, base.colorOverLifetime, getTextures());
  params.duration = 10;
  const sys = new ParticleSystem(params);
  const scene = new THREE.Scene();
  scene.add(sys.emitter);
  for (let n = 0; n < 10000; n++) {
    (sys as unknown as { update(dt: number): void }).update(c.dt); // private in the typings; the renderer calls it
    if (sys.particleNum === 0) return n;
  }
  throw new Error('particle never died');
}

describe('death vector (spec/test-vectors/death.json)', () => {
  for (const c of (vector as { cases: Case[] }).cases)
    it(c.name, () => {
      expect(quarksStepsAlive(c)).toBe(c.steps);
    });
});
