import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/over-life.json';

const base = (effect as unknown as Fxir).emitters[0]!;
type Case = { name: string; life: number; dt: number; steps: { age: number; fraction: number }[] };
type Particle = { age: number; color: { w: number }; size: { x: number } };

/**
 * One particle (burst at 0, fixed lifetime) stepped by quarks. Alpha over life and size over life both run 0 -> 1
 * linearly, so after each step they read back the life fraction quarks evaluated them at.
 */
function quarksSteps(c: Case): { age: number; alpha: number; size: number }[] {
  const em: Emitter = {
    ...base,
    rate: 0,
    loop: false,
    bursts: [{ time: 0, count: 1 }],
    lifetime: c.life,
    size: 1,
    sizeOverLifetime: [
      [0, 0],
      [1, 1],
    ],
    subEmitters: undefined,
  };
  const gradient = [
    { t: 0, color: '#ffffff', a: 0 },
    { t: 1, color: '#ffffff', a: 1 },
  ];
  const params = toQuarksConfig(em, gradient, getTextures());
  params.duration = 10;
  const sys = new ParticleSystem(params);
  const scene = new THREE.Scene();
  scene.add(sys.emitter);
  const out: { age: number; alpha: number; size: number }[] = [];
  for (;;) {
    (sys as unknown as { update(dt: number): void }).update(c.dt); // private in the typings; the renderer calls it
    if (sys.particleNum === 0) return out;
    const p = (sys as unknown as { particles: Particle[] }).particles[0]!;
    out.push({ age: p.age, alpha: p.color.w, size: p.size.x });
  }
}

describe('over-life vector (spec/test-vectors/over-life.json)', () => {
  for (const c of (vector as { cases: Case[] }).cases)
    it(c.name, () => {
      const got = quarksSteps(c);
      expect(got.length).toBe(c.steps.length);
      got.forEach((g, i) => {
        const s = c.steps[i]!;
        expect(g.age).toBeCloseTo(s.age, 9);
        expect(g.alpha).toBeCloseTo(s.fraction, 6);
        expect(g.size).toBeCloseTo(s.fraction, 6);
      });
    });
});
