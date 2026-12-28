// Sub emitters, ground death and shape distribution on the web runtime (b017 limits). Node only, no GL context.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { playFx, type FxInstance } from '../src/effect';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';
import orbVector from '../../../spec/test-vectors/semantics-effect.json';

const DT = 1 / 60;
const base = (orbVector as unknown as Fxir).emitters[0]!;
const em = (over: Partial<Emitter>): Emitter => ({ ...structuredClone(base), anchor: 'source', ...over }) as Emitter;
const systems = (inst: FxInstance) => (inst as unknown as { systems: ParticleSystem[] }).systems;

/** An effect with one phase `impact` over [0, phaseEnd], duration `duration`, motion none. */
function effect(emitters: Emitter[], phaseEnd: number, duration = 3): Fxir {
  const fx = structuredClone(orbVector) as unknown as Fxir;
  fx.duration = duration;
  fx.phases = [{ name: 'impact', start: 0, end: phaseEnd }];
  fx.motion = { kind: 'none' };
  fx.emitters = emitters;
  fx.elements = { fire: { gradients: {} } };
  return fx;
}

/** Plays the effect at `at` for `steps` steps; returns the most sub particles alive at once and the total spawned. */
function play(fx: Fxir, steps: number, subId: string, at: [number, number, number] = [0, 1, 0]) {
  const inst = playFx(fx, { from: at, to: at });
  new THREE.Scene().add(inst.object);
  const sub = systems(inst)[fx.emitters.findIndex((e) => e.id === subId)]!;
  let peak = 0;
  let spawned = 0;
  let prev = 0;
  for (let i = 0; i < steps; i++) {
    inst.step(DT);
    if (sub.particleNum > prev) spawned += sub.particleNum - prev;
    prev = sub.particleNum;
    peak = Math.max(peak, sub.particleNum);
  }
  return { inst, peak, spawned };
}

const pop = (over: Partial<Emitter> = {}) =>
  em({ id: 'pop', sub: true, phase: undefined, loop: false, lifetime: 0.5, rate: 0, bursts: [{ time: 0, count: 4 }], maxParticles: 50, ...over });

describe('sub emitters fire on the web', () => {
  it('death: a parent whose particles outlive its phase still fires (one-shot impact burst)', () => {
    // the usual impact: a short phase, a burst, particles that live past the phase end
    const parent = em({ id: 'spark', phase: 'impact', loop: false, lifetime: 0.4, rate: 0, bursts: [{ time: 0, count: 3 }], speed: 0, subEmitters: [{ trigger: 'death', emitter: 'pop' }] });
    const { spawned } = play(effect([parent, pop()], 0.1), 90, 'pop');
    expect(spawned).toBe(12);
  });

  it('death: every parent fires, also the last ones of a looping rate emitter after its phase ends', () => {
    const parent = em({ id: 'spark', phase: 'impact', loop: true, lifetime: 0.3, rate: 30, bursts: [], speed: 0, maxParticles: 100, subEmitters: [{ trigger: 'death', emitter: 'pop' }] });
    const inst = playFx(effect([parent, pop({ bursts: [{ time: 0, count: 1 }] })], 0.5), { from: [0, 1, 0], to: [0, 1, 0] });
    new THREE.Scene().add(inst.object);
    const [p, s] = systems(inst);
    let born = 0;
    let fired = 0;
    let pPrev = 0;
    let sPrev = 0;
    p!.addEventListener('particleDied' as never, () => {});
    for (let i = 0; i < 120; i++) {
      const before = p!.particleNum;
      inst.step(DT);
      // parent births this step: count grows minus deaths; track deaths through the sub's spawns instead
      born += Math.max(0, p!.particleNum - before);
      if (s!.particleNum > sPrev) fired += s!.particleNum - sPrev;
      sPrev = s!.particleNum;
      pPrev = p!.particleNum;
    }
    expect(pPrev).toBe(0);
    expect(fired).toBeGreaterThanOrEqual(born);
  });

  it('birth: each parent particle fires once when it is born', () => {
    const parent = em({ id: 'spark', phase: 'impact', loop: false, lifetime: 1, rate: 0, bursts: [{ time: 0, count: 5 }], speed: 0, subEmitters: [{ trigger: 'birth', emitter: 'pop' }] });
    const { spawned } = play(effect([parent, pop({ bursts: [{ time: 0, count: 2 }] })], 0.1), 30, 'pop');
    expect(spawned).toBe(10);
  });
});

describe('a sub emission stays with its own carrier (quarks recycles dead particle objects)', () => {
  // Carriers rise at 2 m/s for 0.5 s and die near y = 1, one born and one dying every step. quarks hands a dead
  // carrier's object to the next spawn; a sub emission that kept following that object moved to the new carrier (y ~ 0).
  const carrier = () =>
    em({ id: 'c', phase: 'impact', loop: true, lifetime: 0.5, rate: 60, bursts: [], speed: 0, velocity: [0, 2, 0], gravity: 0, shape: { type: 'point' }, space: 'world', maxParticles: 100, subEmitters: [{ trigger: 'death', emitter: 'pop' }] });
  const kid = (space: 'world' | 'local') =>
    pop({ lifetime: 2, bursts: [{ time: 0, count: 1 }, { time: 0.2, count: 1 }], speed: 0, velocity: [0, 0, 0], gravity: 0, shape: { type: 'point' }, space, maxParticles: 500 });
  /** World y of every sub particle alive after `steps`. */
  function subYs(space: 'world' | 'local', rate = 60, steps = 90): number[] {
    const { inst } = play(effect([{ ...carrier(), rate }, kid(space)], 1.5), steps, 'pop', [0, 0, 0]);
    const s = systems(inst)[1]!;
    return Array.from({ length: s.particleNum }, (_, k) => {
      const q = s.particles[k]! as unknown as { position: THREE.Vector3; parentMatrix?: THREE.Matrix4 };
      const v = q.position.clone();
      if (q.parentMatrix) v.applyMatrix4(q.parentMatrix);
      return v.y;
    });
  }

  for (const space of ['world', 'local'] as const)
    it(`death sub (${space} space): every particle is born where its carrier died, also the later burst`, () => {
      const ys = subYs(space);
      expect(ys.length).toBeGreaterThan(40);
      for (const y of ys) expect(y).toBeGreaterThan(0.9);
    });

  it('control: carriers 3 steps apart (no object reused at once) were already right', () => {
    const ys = subYs('world', 20);
    expect(ys.length).toBeGreaterThan(10);
    for (const y of ys) expect(y).toBeGreaterThan(0.9);
  });
});

describe('local death particles on a moving anchor', () => {
  function run(space: 'local' | 'world') {
    const carrier = em({
      id: 'carrier', phase: 'impact', loop: false, lifetime: 0.05, rate: 0,
      bursts: [{ time: 0, count: 1 }], speed: 0, velocity: [0, 3, 0], gravity: 0,
      shape: { type: 'point' }, space: 'local', maxParticles: 2,
      subEmitters: [{ trigger: 'death', emitter: 'pop' }],
    });
    const child = pop({
      space, speed: 0, velocity: [0, 0, 0], gravity: 0, lifetime: 2,
      bursts: [{ time: 0, count: 1 }, { time: .23, count: 1 }], shape: { type: 'point' },
    });
    const socket = new THREE.Object3D();
    socket.position.set(2, 4, -3);
    const inst = playFx(effect([carrier, child], 1), { from: socket, to: socket });
    const scene = new THREE.Scene();
    scene.add(inst.object, socket);
    const childSystem = systems(inst)[1]!;
    const positions = () => Array.from({ length: childSystem.particleNum }, (_, k) => {
      const particle = childSystem.particles[k]!;
      const out = new THREE.Vector3(particle.position.x, particle.position.y, particle.position.z);
      if (particle.parentMatrix) out.applyMatrix4(new THREE.Matrix4().fromArray(particle.parentMatrix.elements));
      return out;
    });
    return { inst, socket, positions };
  }

  for (const space of ['local', 'world'] as const) {
    it(`keeps ${space} particles and delayed bursts in their own space after a carrier dies`, () => {
      const { inst, socket, positions } = run(space);
      for (let i = 0; i < 8; ++i) inst.step(DT);
      const [origin] = positions();
      expect(origin!.y).toBeGreaterThan(4);
      const offset = new THREE.Vector3(1.5, 2, -1.25);
      socket.position.add(offset);
      const goal = space === 'local' ? origin!.clone().add(offset) : origin!;
      for (let i = 0; i < 23; ++i) {
        inst.step(DT);
        for (const point of positions()) expect(point.distanceTo(goal)).toBeLessThan(1e-6);
      }
      expect(positions()).toHaveLength(2);
      inst.dispose();
    });
  }

  it('discards pending bursts before a pooled instance is reused at another location', () => {
    const { inst, socket, positions } = run('local');
    for (let i = 0; i < 8; ++i) inst.step(DT);
    const first = positions()[0]!;
    socket.position.y += 5;
    inst.reset(socket, socket);
    for (let i = 0; i < 27; ++i) inst.step(DT);
    expect(positions()).toHaveLength(2);
    for (const point of positions()) expect(point.y - first.y).toBeCloseTo(5);
    inst.dispose();
  });
});

describe('ground death fires death sub emitters', () => {
  const sub = () => pop({ bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, speed: 0, space: 'world' });
  const faller = (collision: NonNullable<Emitter['collision']>) =>
    em({ id: 'drop', phase: 'impact', loop: false, lifetime: 2, rate: 0, bursts: [{ time: 0, count: 3 }], speed: 0, shape: { type: 'point' }, space: 'world', velocity: [0, -3, 0], collision, subEmitters: [{ trigger: 'death', emitter: 'pop' }] });

  it('a particle killed by the ground (lifetimeLoss 1) fires its death sub emitter where it landed', () => {
    const { inst, spawned } = play(effect([faller({ plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }), sub()], 0.1), 40, 'pop');
    expect(spawned).toBe(3);
    const s = systems(inst)[1]!;
    for (let i = 0; i < s.particleNum; i++) expect(Math.abs(s.particles[i]!.position.y)).toBeLessThan(0.06);
  });

  it('a particle born under the ground and killed there fires too', () => {
    const { spawned } = play(effect([faller({ plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }), sub()], 0.1), 10, 'pop', [0, -0.5, 0]);
    expect(spawned).toBe(3);
  });

  it('a partial lifetime loss does not kill early (control: no sub before the particle dies)', () => {
    const { spawned } = play(effect([faller({ plane: 'ground', bounce: 0.5, dampen: 0, lifetimeLoss: 0.1 }), sub()], 0.1), 40, 'pop');
    expect(spawned).toBe(0);
  });
});

describe('emitter shapes fill their volume or area (FXIR shape; Unity shape module)', () => {
  type P = { position: THREE.Vector3; velocity: THREE.Vector3; startSpeed: number; rotation?: unknown };
  /** Spawn radii (distance from the shape centre, in units of the shape radius) of `n` particles. */
  function radii(shape: Emitter['shape'], n = 20000): number[] {
    const e = em({ id: 'e', phase: 'impact', shape, speed: 1 });
    const s = toQuarksConfig(e, e.colorOverLifetime, getTextures()).shape!;
    const R = 'radius' in shape ? shape.radius : 1;
    const out: number[] = [];
    for (let i = 0; i < n; i++) {
      const p: P = { position: new THREE.Vector3(), velocity: new THREE.Vector3(), startSpeed: 1 };
      s.initialize(p as never, { time: 0, isBursting: false } as never);
      out.push(Math.hypot(p.position.x, p.position.y, p.position.z) / R);
    }
    return out;
  }
  const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
  /** Share of spawns inside the inner half of the radius: volume 1/8, area 1/4, radius-linear 1/2. */
  const inner = (a: number[]) => a.filter((r) => r < 0.5).length / a.length;

  it('sphere: uniform in volume (mean radius 3/4 R, 1/8 inside R/2)', () => {
    const r = radii({ type: 'sphere', radius: 2 });
    expect(mean(r)).toBeCloseTo(0.75, 1);
    expect(inner(r)).toBeCloseTo(0.125, 1);
    expect(Math.max(...r)).toBeLessThanOrEqual(1 + 1e-9);
  });

  it('circle: uniform in area (mean radius 2/3 R, 1/4 inside R/2)', () => {
    const r = radii({ type: 'circle', radius: 0.5 });
    expect(mean(r)).toBeCloseTo(2 / 3, 1);
    expect(inner(r)).toBeCloseTo(0.25, 1);
  });

  it('cone base: uniform in area (unchanged)', () => {
    const r = radii({ type: 'cone', radius: 1, angle: 30 });
    expect(mean(r)).toBeCloseTo(2 / 3, 1);
    expect(inner(r)).toBeCloseTo(0.25, 1);
  });

  it('the velocity direction stays radial from the centre (sphere, circle)', () => {
    for (const shape of [{ type: 'sphere', radius: 1 }, { type: 'circle', radius: 1 }] as const) {
      const e = em({ id: 'e', phase: 'impact', shape, speed: 2 });
      const s = toQuarksConfig(e, e.colorOverLifetime, getTextures()).shape!;
      const p = { position: new THREE.Vector3(), velocity: new THREE.Vector3(), startSpeed: 2 };
      s.initialize(p as never, { time: 0, isBursting: false } as never);
      expect(p.velocity.length()).toBeCloseTo(2, 6);
      expect(p.velocity.clone().normalize().dot(p.position.clone().normalize())).toBeCloseTo(1, 6);
    }
  });
});

describe('a death-spawned sub particle is drawn with its ramp from its first frame (no white frame)', () => {
  // The sub ramp is a constant dark red at alpha 0.5; quarks' start colour is white (intensity) at alpha 1. A sub
  // particle that reaches the batch buffers before its colour/size behaviours ran draws as a full white sprite.
  const red = [{ t: 0, color: '#800000', a: 0.5 }, { t: 1, color: '#800000', a: 0.5 }];
  const parent = () =>
    em({ id: 'spark', phase: 'impact', loop: true, lifetime: 0.25, rate: 20, bursts: [], speed: 0, maxParticles: 100, subEmitters: [{ trigger: 'death', emitter: 'pop' }] });
  const kid = () => pop({ colorOverLifetime: red, size: 0.2, sizeOverLifetime: [[0, 0.5], [1, 0.5]], bursts: [{ time: 0, count: 2 }] });

  /** Every sub particle state that would be drawn after a step (what `flush` copies into the batch). */
  function drawn(order: 'parent-first' | 'sub-first') {
    const ems = order === 'parent-first' ? [parent(), kid()] : [kid(), parent()];
    const fx = effect(ems, 1);
    const inst = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0] });
    new THREE.Scene().add(inst.object);
    const s = systems(inst)[fx.emitters.findIndex((e) => e.id === 'pop')]!;
    const out: { r: number; g: number; a: number; size: number }[] = [];
    for (let i = 0; i < 60; i++) {
      inst.step(DT);
      for (let k = 0; k < s.particleNum; k++) {
        const p = s.particles[k]!;
        out.push({ r: p.color.x, g: p.color.y, a: p.color.w, size: p.size.x });
      }
    }
    return out;
  }

  for (const order of ['parent-first', 'sub-first'] as const)
    it(`${order}: colour, alpha and size follow the sub ramp on every drawn frame`, () => {
      const d = drawn(order);
      expect(d.length).toBeGreaterThan(20);
      for (const p of d) {
        expect(p.g).toBeLessThan(0.01); // white has green
        expect(p.a).toBeCloseTo(0.5, 5);
        expect(p.size).toBeCloseTo(0.1, 5);
      }
    });
});
