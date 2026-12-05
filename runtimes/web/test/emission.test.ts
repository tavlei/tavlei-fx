import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';
import { capParticles } from '../src/modules/max-particles';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/emission.json';
import loopMin from '../../../spec/test/fixtures/loop-min.json';
import { playFx } from '../src/effect';

const base = (effect as unknown as Fxir).emitters[0]!;
type Case = { name: string; rate: number; duration: number; looping: boolean; bursts: { time: number; count: number }[]; dt: number; spawned: number[]; lifetime?: number; maxParticles?: number };

/** Particles quarks spawns per step for one case (without a lifetime, long enough that none dies), through the
 * runtime's cap (as effect.ts wires it). */
function quarksSpawned(c: Case): number[] {
  const em: Emitter = { ...base, rate: c.rate, loop: c.looping, bursts: c.bursts, lifetime: c.lifetime ?? 1000, maxParticles: c.maxParticles ?? 1000, subEmitters: undefined };
  const params = toQuarksConfig(em, base.colorOverLifetime, getTextures());
  params.duration = c.duration;
  const sys = new ParticleSystem(params);
  capParticles(sys, em.maxParticles);
  const scene = new THREE.Scene();
  scene.add(sys.emitter);
  const out: number[] = [];
  let last = 0;
  let died = 0;
  sys.addEventListener('particleDied', () => died++);
  for (let i = 0; i < c.spawned.length; i++) {
    died = 0;
    (sys as unknown as { update(dt: number): void }).update(c.dt); // private in the typings; the renderer calls it
    out.push(sys.particleNum - last + died);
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

/** A looping mesh emitter (rate 0.5, one burst at the loop start, cap 2) in a 2 s loop phase, played for 13 s: the rate
 * particles it spawns (births not at a loop start). */
function loopRateBirths(lifetime: number): number {
  const fx = structuredClone(loopMin) as unknown as Fxir;
  fx.materials = {};
  fx.phases = [{ name: 'intro', start: 0, end: 0.5 }, { name: 'loop', start: 0.5, end: 2.5 }, { name: 'outro', start: 2.5, end: 3 }];
  fx.duration = 3;
  Object.assign(fx.emitters[0]!, {
    loop: true, rate: 0.5, lifetime, maxParticles: 2, speed: 0, size: 1, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', noise: undefined, textureSheet: undefined,
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.2, radiusTop: 0, height: 1, segments: 5 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  });
  const inst = playFx(fx, { from: [0, 0, 0], to: [0, 0, 0] });
  new THREE.Scene().add(inst.object);
  const sys = (inst as unknown as { systems: { particleNum: number; emissionState: { isBursting: boolean }; spawn(n: number, ...r: unknown[]): void }[] }).systems[0]!;
  let births = 0;
  const spawn = sys.spawn.bind(sys);
  sys.spawn = (n, ...r) => {
    const before = sys.particleNum;
    spawn(n, ...r);
    if (!sys.emissionState.isBursting) births += sys.particleNum - before;
  };
  for (let step = 1; step <= 13 * 60; step++) inst.step(1 / 60);
  return births;
}

describe('low-rate loop under its cap (b010 crystals)', () => {
  it('rate 0.5 keeps re-emitting: one rate particle per 2 s, not only the first', () => {
    expect(loopRateBirths(2.1)).toBeGreaterThanOrEqual(6);
  });
  it('negative control: with lifetime 1 the cap never fills, the count is the same', () => {
    expect(loopRateBirths(1)).toBe(loopRateBirths(2.1));
  });
});
