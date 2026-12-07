// status/wet, realistic (water): a soaked unit. Loop: water runs down the body in thin tapered rivulets (stretched,
// mid-blue, with pale glints catching the light), and now and then a heavy drop beads on the body's front (a disc the
// size of the unit: shoulders, arms, hem), lets go, stretches as it speeds up and lands with a tiny splash: a soft
// ripple, a short rebound and a few flecks. Under the feet a wet puddle spreads and holds: a dark blue edge, a lighter
// wet sheen inside and a small, dim highlight off to one side. Proc (wet starts): a mass of water is dumped onto the
// unit and sheets down over it: long, thick, noise-eroded sheets pour down the body's front and break up as they fall,
// shedding drops below. (The generated splash clips were tried here: upside down their flat base reads as a lid.) Outro: a last few drops shake off sideways and the puddle dries away. Every loop layer emits at a steady
// rate and is prewarmed at t = 0, so the loop shows no seam. Basic tier: small, low saturation. Numbers are art, tuned
// by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const C = { deep: '#163452', body: '#3a6f9e', mid: '#5f97c4', light: '#a9d2ee', glint: '#f0faff', patch: '#1e4a74', sheen: '#5b93c6', spec: '#d8eefc' };

const LOOP_END = 3.6;
const END = 4.4;
const G = 9.8;
/** Ground under the unit, relative to the body centre (source). */
const GROUND = -1;
/** A drop falls from body height to the ground; it shows only once it is below the body. */
const FALL = Math.sqrt((2 * -GROUND) / G);
const CARRY = 0.02;
/** Wet patch beat: a copy every PATCH seconds, living two. */
const PATCH = 1.2;

const GRADIENTS: Record<string, Gradient> = {
  patch_carrier: g([[0, C.body, 0], [1, C.body, 0]]),
  // Each puddle copy fades in and out over two beats (triangle), so overlapping copies hold a steady level.
  patch: g([[0, C.patch, 0], [0.5, C.patch, 0.6], [1, C.patch, 0]]),
  patch_sheen: g([[0, C.sheen, 0], [0.5, C.sheen, 0.45], [1, C.sheen, 0]]),
  spec_carrier: g([[0, C.body, 0], [1, C.body, 0]]),
  // A dim highlight, never brighter than the falling drops.
  patch_spec: g([[0, C.light, 0], [0.5, C.light, 0.4], [1, C.light, 0]]),
  runs: g([[0, C.light, 0], [0.15, C.mid, 0.9], [0.8, C.body, 0.8], [1, C.body, 0]]),
  glints: g([[0, C.glint, 0], [0.2, C.glint, 0.9], [0.8, C.light, 0.7], [1, C.light, 0]]),
  drips: g([[0, C.mid, 0], [0.08, C.mid, 0.9], [1, C.body, 0.95]]),
  patter: g([[0, C.mid, 0.6], [0.4, C.sheen, 0.35], [1, C.sheen, 0]]),
  patter_jet: g([[0, C.light, 0.9], [0.5, C.mid, 0.9], [1, C.body, 0]]),
  patter_flecks: g([[0, C.light, 1], [0.6, C.mid, 0.9], [1, C.mid, 0]]),
  proc_dump: g([[0, C.mid, 0.6], [0.12, C.body, 0.95], [0.6, C.body, 0.9], [1, C.deep, 0]]),
  proc_spray: g([[0, C.body, 1], [0.3, C.deep, 1], [1, C.deep, 0]]),
  shake: g([[0, C.light, 1], [0.4, C.mid, 0.95], [1, C.body, 0]]),
};

const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const hidden = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };
const once = { anchor: 'source' as const, loop: false, rate: 0 };
const sub = { sub: true, phase: undefined, anchor: 'source' as const, loop: false, rate: 0 };

// Draw order: the puddle under everything (-3..-1, edge, sheen, highlight); glints over the runs (1).
/** One layer of the wet puddle, a copy per beat living two beats. */
const puddle = (id: string, size: [number, number], blend: 'alpha' | 'additive', material: string | undefined, order: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id, ...sub, maxParticles: 3, speed: 0, lifetime: 2 * PATCH, size, rotation: [0, 360],
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  render: { mode: 'horizontal', texture: 'soft_circle', blend, intensity: 1, ...(material ? { material } : {}), order },
});

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Wet patch: copies carried to the ground on a beat, each living two beats with a triangle fade, so the patch spreads
    // as the wet starts, holds steady through the loop (no seam) and dries away in the outro.
    id: 'patch_carrier', phase: 'loop', anchor: 'source', loop: true, rate: 1 / PATCH, maxParticles: 3, speed: 0, lifetime: CARRY,
    size: 0.01, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, (GROUND + 0.01) / CARRY, 0],
    subEmitters: deathOf('patch', 'patch_sheen'), render: hidden,
  },
  puddle('patch', [1.4, 1.6], 'alpha', 'patch', -3),
  puddle('patch_sheen', [0.95, 1.1], 'alpha', 'patch', -2),
  {
    // The puddle's highlight: carried to the ground off to one side on the same beat (no seam).
    id: 'spec_carrier', phase: 'loop', anchor: 'source', loop: true, rate: 1 / PATCH, maxParticles: 3, speed: 0, lifetime: CARRY,
    size: 0.01, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    velocity: [-0.22 / CARRY, (GROUND + 0.012) / CARRY, 0.18 / CARRY], subEmitters: deathOf('patch_spec'), render: hidden,
  },
  puddle('patch_spec', [0.14, 0.18], 'alpha', undefined, -1),
  {
    // Rivulets: thin runs of water sliding down the body, speeding up as they go.
    id: 'runs', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, speed: 0, lifetime: [0.6, 0.95],
    size: [0.04, 0.06], rate: 16, bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
    velocity: [0, -0.3, 0], gravity: 0.9,
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Glints: a pale highlight catching the light on some of the runs.
    id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, speed: 0, lifetime: [0.4, 0.7],
    size: [0.02, 0.03], rate: 8, bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.41 }, space: 'world',
    velocity: [0, -0.35, 0], gravity: 0.9,
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  },
  {
    // Drips: a few heavy drops let go from under the body (hidden while still on it), stretch as they speed up and
    // land on the ground.
    id: 'drips', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, speed: 0, lifetime: FALL + 0.3,
    size: [0.065, 0.085], rate: 2, bursts: [{ time: 0, count: 1 }, { time: 0.3, count: 1 }],
    shape: { type: 'circle', radius: 0.42 }, space: 'world', gravity: G,
    sizeOverLifetime: [[0, 0.4], [0.15, 1], [1, 1]],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }, subEmitters: deathOf('patter', 'patter_jet', 'patter_flecks'),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Patter: a small wet mark spreading where a drip lands.
    id: 'patter', ...sub, maxParticles: 6, speed: 0, lifetime: 0.45, size: [0.26, 0.32], rotation: [0, 360],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.15], [1, 1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ripple' },
  },
  {
    // A short rebound popping up off the landing.
    id: 'patter_jet', ...sub, maxParticles: 6, speed: 0, lifetime: 0.22, size: 0.035,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 1.1, 0], gravity: G,
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'patter_flecks', ...sub, maxParticles: 24, speed: [0.6, 1.2], lifetime: [0.25, 0.4], size: [0.018, 0.03],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'cone', angle: 40, radius: 0.02 }, space: 'world', gravity: G,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Proc: a mass of water dumped onto the unit, pouring down the body in long sheets that break up as they fall.
    id: 'proc_dump', phase: 'proc', ...once, maxParticles: 18, speed: [0.1, 0.4], lifetime: [0.45, 0.6], size: [0.12, 0.2],
    bursts: [{ time: 0, count: 10 }, { time: 0.08, count: 6 }], shape: { type: 'circle', radius: 0.4 }, space: 'world',
    velocity: [0, -1.2, 0], gravity: G * 0.5,
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    render: { mode: 'stretched', stretch: 0.22, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dump' },
  },
  {
    // Proc: drops shed off the falling water, raining down past the body and skipping on the ground.
    id: 'proc_spray', phase: 'proc', ...once, maxParticles: 30, speed: [0.3, 0.9], lifetime: [0.7, 1.0], size: [0.035, 0.065],
    bursts: [{ time: 0.06, count: 26 }], shape: { type: 'circle', radius: 0.45 }, space: 'world', velocity: [0, -0.8, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: the last drops shake off sideways.
    id: 'shake', phase: 'outro', ...once, maxParticles: 16, speed: [1.2, 2], lifetime: [0.5, 0.75], size: [0.03, 0.045],
    bursts: [{ time: 0, count: 12 }], shape: { type: 'circle', radius: 0.4 }, space: 'world', velocity: [0, 0.8, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.15, dampen: 0.6, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'status/wet',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: GRADIENTS } },
  materials: {
    // The dumped water: warped sheets whose edges are eaten away as they fall apart.
    dump: { nodes: [
      { node: 'distortion', strength: 0.15, scale: 1.2, scroll: [0, 0] },
      { node: 'noise', scale: 0.7, scroll: [0, 0], octaves: 1, seed: 23 },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.2, edgeColor: C.deep },
    ] },
    // Ripple: a soft ring warped by noise, a disturbed surface rather than a clean ring.
    ripple: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.6, scroll: [0, 0] },
      { node: 'soft', distance: 0.15 },
    ] },
    // Wet puddle: soft layers with a noise-broken, irregular edge.
    patch: { nodes: [
      { node: 'distortion', strength: 0.25, scale: 1.5, scroll: [0, 0] },
      { node: 'noise', scale: 1.1, scroll: [0, 0], octaves: 3, seed: 17 },
      { node: 'dissolve', from: 0.12, to: 0.3, edge: 0.15, edgeColor: C.deep },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADIENTS[e.id]! }) as Emitter),
});
