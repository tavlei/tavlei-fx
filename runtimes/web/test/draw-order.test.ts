import { writeFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';
import effect from '../../../spec/test-vectors/semantics-effect.json';
import vector from '../../../spec/test-vectors/draw-order.json';

const base = (effect as unknown as Fxir).emitters[0]!;
type Step = { born: number; died: number[]; order: number[] };
type Particle = { age: number; life: number; tfxId?: number };
type Quarks = {
  update(dt: number): void;
  spawn(count: number, ...rest: unknown[]): void;
  particles: Particle[];
  particleNum: number;
};

/** Seeded Math.random (mulberry32), so quarks draws the same lifetimes every run. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * One quarks system (burst + rate, random lifetimes) stepped `steps` times. Every spawned particle gets an id (1, 2, ...
 * in spawn order); after each step: how many were born, which ids died, and the ids in buffer order (the order the
 * batch draws them in).
 */
function quarksOrder(c: typeof vector.case): Step[] {
  vi.spyOn(Math, 'random').mockImplementation(seeded(c.seed));
  const em: Emitter = {
    ...base,
    loop: false,
    rate: c.rate,
    bursts: [{ time: 0, count: c.burst }],
    lifetime: c.lifetime as [number, number],
    maxParticles: 100,
    subEmitters: undefined,
  };
  const params = toQuarksConfig(em, em.colorOverLifetime!, getTextures());
  params.duration = 10;
  const sys = new ParticleSystem(params) as unknown as Quarks;
  const scene = new THREE.Scene();
  scene.add((sys as unknown as ParticleSystem).emitter);
  let next = 1;
  const spawn = sys.spawn.bind(sys);
  sys.spawn = (count, ...rest) => {
    const from = sys.particleNum;
    spawn(count, ...rest);
    for (let i = from; i < sys.particleNum; i++) sys.particles[i]!.tfxId = next++;
  };
  const out: Step[] = [];
  let live = new Set<number>();
  for (let s = 0; s < c.steps; s++) {
    const before = next;
    sys.update(c.dt);
    const order = sys.particles.slice(0, sys.particleNum).map((p) => p.tfxId!);
    const now = new Set(order);
    const born = next - before;
    const died = [...live, ...Array.from({ length: born }, (_, k) => before + k)].filter((id) => !now.has(id));
    out.push({ born, died, order });
    live = now;
  }
  return out;
}

afterEach(() => vi.restoreAllMocks());

describe('draw order vector (spec/test-vectors/draw-order.json)', () => {
  it('quarks keeps its particles in this order', () => {
    const got = quarksOrder(vector.case);
    if (process.env.WRITE_DRAW_ORDER) {
      writeFileSync(process.env.WRITE_DRAW_ORDER, JSON.stringify({ ...vector, steps: got }, null, 1) + '\n');
      return;
    }
    expect(got).toEqual(vector.steps);
  });

  it('the case kills particles out of buffer order (it tests the swap)', () => {
    const swapped = vector.steps.some((s, i) => {
      const prev = i ? vector.steps[i - 1]!.order : [];
      const kept = [...prev, ...Array.from({ length: s.born }, () => -1)].filter((id) => !s.died.includes(id));
      return kept.some((id, k) => id !== -1 && s.order[k] !== id);
    });
    expect(swapped).toBe(true);
  });
});
