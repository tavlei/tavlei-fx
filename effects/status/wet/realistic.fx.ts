// status/wet, realistic (water): a soaked unit. Loop: beads of water cling to the body and creep down, water runs down
// it in thin rivulets (stretched, mid-blue, with pale glints catching the light), and drops let go from under the body, fall and patter
// on the ground in tiny splashes with a few flecks; a dark wet patch spreads under the feet and holds. Proc (wet
// starts): a splash bursts off the body (generated clip, textures/flipbooks/k6lite/water_splash_r6_s802.png, kept
// white, its brightness mapped onto a muted water ramp) and a spray of droplets is thrown off, arcs down and skips.
// Outro: a last few drops shake off sideways and the patch dries away. Every loop layer emits at a steady rate and is
// prewarmed at t = 0, so the loop shows no seam. Basic tier: small,
// low saturation. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const SPLASH = { file: 'textures/flipbooks/k6lite/water_splash_r6_s802.png' } as const;
/** Splash brightness -> a muted water ramp (dark edges, a blue body, pale highlights). */
const WATER_RAMP: Gradient = [
  { t: 0, color: '#0e2236', a: 1 },
  { t: 0.3, color: '#2a5880', a: 1 },
  { t: 0.7, color: '#6e9fc6', a: 1 },
  { t: 1, color: '#c8def0', a: 1 },
];
const C = { deep: '#163452', body: '#3a6f9e', mid: '#5f97c4', light: '#a9d2ee', glint: '#f0faff', patch: '#2c5578' };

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
/** Patter splash: life, size and the rise that keeps its base on the ground. */
const PAT_LIFE = 0.42;
const PAT_SIZE = 0.3;
const PAT_RISE = 0.24 * PAT_SIZE;

const GRADIENTS: Record<string, Gradient> = {
  patch_carrier: g([[0, C.body, 0], [1, C.body, 0]]),
  patch: g([[0, C.patch, 0], [0.5, C.patch, 0.5], [1, C.patch, 0]]),
  beads: g([[0, C.light, 0], [0.2, C.mid, 0.95], [0.8, C.body, 0.9], [1, C.body, 0]]),
  runs: g([[0, C.light, 0], [0.15, C.mid, 0.9], [0.8, C.body, 0.8], [1, C.body, 0]]),
  glints: g([[0, C.glint, 0], [0.2, C.glint, 0.9], [0.8, C.light, 0.7], [1, C.light, 0]]),
  drips: g([[0, C.body, 0], [0.3, C.body, 0], [0.38, C.body, 0.95], [1, C.deep, 0.95]]),
  patter: g([[0, '#ffffff', 0.95], [0.7, '#ffffff', 0.85], [1, '#ffffff', 0]]),
  patter_flecks: g([[0, C.light, 1], [0.6, C.mid, 0.9], [1, C.mid, 0]]),
  proc_splash: g([[0, '#ffffff', 1], [0.75, '#ffffff', 0.95], [1, '#ffffff', 0]]),
  proc_spray: g([[0, C.mid, 1], [0.3, C.body, 1], [1, C.deep, 0]]),
  shake: g([[0, C.light, 1], [0.4, C.mid, 0.95], [1, C.body, 0]]),
};

const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const hidden = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };
const once = { anchor: 'source' as const, loop: false, rate: 0 };
const sub = { sub: true, phase: undefined, anchor: 'source' as const, loop: false, rate: 0 };

// Draw order: the wet patch under everything (-1); glints over the beads and runs (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Wet patch: copies carried to the ground on a beat, each living two beats with a triangle fade, so the patch spreads
    // as the wet starts, holds steady through the loop (no seam) and dries away in the outro.
    id: 'patch_carrier', phase: 'loop', anchor: 'source', loop: true, rate: 1 / PATCH, maxParticles: 3, speed: 0, lifetime: CARRY,
    size: 0.01, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, (GROUND + 0.01) / CARRY, 0],
    subEmitters: deathOf('patch'), render: hidden,
  },
  {
    id: 'patch', ...sub, maxParticles: 3, speed: 0, lifetime: 2 * PATCH, size: [1.4, 1.6], rotation: [0, 360],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'patch', order: -1 },
  },
  {
    // Beads: small drops clinging to the body, swelling and creeping down before they run (no restart shows: a steady
    // rate, prewarmed at t = 0).
    id: 'beads', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, speed: 0, lifetime: [0.9, 1.4],
    size: [0.05, 0.08], rate: 12, bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.42 }, space: 'world',
    velocity: [0, -0.08, 0], sizeOverLifetime: [[0, 0.3], [0.5, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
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
    // Drips: drops let go from under the body (hidden while still on it), fall and patter on the ground.
    id: 'drips', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, speed: 0, lifetime: FALL + 0.3,
    size: [0.05, 0.07], rate: 3.6, bursts: [{ time: 0, count: 1 }, { time: 0.2, count: 1 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: G,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }, subEmitters: deathOf('patter', 'patter_flecks'),
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Patter: a tiny splash where a drip lands (the generated clip, small and quick).
    id: 'patter', ...sub, maxParticles: 6, speed: 0, lifetime: PAT_LIFE, size: [PAT_SIZE * 0.85, PAT_SIZE * 1.15], rotation: [-10, 10],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    velocity: [0, (2 * PAT_RISE) / PAT_LIFE, 0], gravity: (2 * PAT_RISE) / PAT_LIFE / PAT_LIFE,
    sizeOverLifetime: [[0, 0.5], [0.3, 0.95], [1, 1.05]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 0.85, material: 'splash' },
  },
  {
    id: 'patter_flecks', ...sub, maxParticles: 24, speed: [0.6, 1.2], lifetime: [0.25, 0.4], size: [0.018, 0.03],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'cone', angle: 40, radius: 0.02 }, space: 'world', gravity: G,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Proc: a splash bursts off the body as it gets soaked.
    id: 'proc_splash', phase: 'proc', ...once, maxParticles: 1, speed: 0, lifetime: 0.75, size: 1.7, rotation: [-6, 6],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 0.3, 0],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.1]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 1, material: 'splash' },
  },
  {
    // Proc: droplets thrown off the body, arcing down and skipping on the ground.
    id: 'proc_spray', phase: 'proc', ...once, maxParticles: 30, speed: [1.4, 2.8], lifetime: [0.7, 1.0], size: [0.035, 0.065],
    bursts: [{ time: 0.02, count: 26 }], shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 1.6, 0], gravity: G,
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
    // The splash clip: its brightness picks the muted water ramp.
    splash: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: WATER_RAMP }, { node: 'soft', distance: 0.2 }] },
    // Wet patch: a soft patch with a noise-broken, irregular edge.
    patch: { nodes: [
      { node: 'distortion', strength: 0.25, scale: 1.5, scroll: [0, 0] },
      { node: 'noise', scale: 1.1, scroll: [0, 0], octaves: 3, seed: 17 },
      { node: 'dissolve', from: 0.12, to: 0.3, edge: 0.15, edgeColor: C.deep },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADIENTS[e.id]! }) as Emitter),
});
