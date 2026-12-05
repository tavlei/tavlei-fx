// projectile/tracer, toon: a bullet tracer from `from` to `to` (damage intensity, physical). Anticipation: a tiny
// outlined muzzle pop. Travel: a long thin capsule of light (a stretched disc riding the head, re-spawned every frame,
// so its length is its stretch, not a trail of dots) in three bands: dark outline, warm body, near-white core, with a
// few hot metal sparks shed behind it. Impact: a small outlined star, a ricochet fan of stretched sparks, a hard ring
// and a puff of dust. Linger: two grey-brown dust puffs. Light-background read: every shape is alpha with the ramp's
// darkest stop as the outline. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  dust: bandsAt([[0, p[1], 0.8], [0.45, p[1], 0.55], [0.8, p[0], 0.3]]),
  hit_dust: bandsAt([[0, p[3], 0.85], [0.4, p[2], 0.7], [0.75, p[1], 0.45]]),
  body_outline: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[2], 1]]),
  body_hot: bandsAt([[0, p[4], 1]]),
  shed: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  glint: bandsAt([[0, p[4], 1]]),
  pop_outline: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
  ricochet: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** The tracer body: re-spawned every frame on the head with a slow forward drift; its stretch makes the length. */
const capsule = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, velocity: [1, 0, 0] as [number, number, number],
  shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

// Draw order: batches draw in the order of their first emitter: dust puffs, stretched discs (body, ricochet), stars, ring.
const emitters: Emitter[] = [
  {
    // Linger: two dust puffs drifting up where it hit.
    id: 'dust', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.24, 0.3], speed: [0.2, 0.4], size: [0.26, 0.34], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [-0.3, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // A puff of dust knocked back off the hit.
    id: 'hit_dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.14, 0.18], speed: [0.6, 1], size: [0.26, 0.34], bursts: [{ time: 0.01, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 1.1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // The tracer: outline capsule, warm body, hot core, all the same length behind the head.
    id: 'body_outline', ...capsule, size: 0.25,
    render: { mode: 'stretched', stretch: 1.25, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'body', ...capsule, size: 0.18,
    render: { mode: 'stretched', stretch: 1.15, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'body_hot', ...capsule, size: 0.09,
    render: { mode: 'stretched', stretch: 0.7, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot metal flecks shed behind the head, falling a little.
    id: 'shed', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 8,
    lifetime: [0.08, 0.12], speed: [0.3, 0.8], size: [0.03, 0.05], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // A four-point glint on the tip, so the head reads at a distance.
    id: 'glint', ...capsule, size: 0.36, velocity: [0, 0, 0], rotation: [0, 20],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },

  {
    id: 'ricochet', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.14, 0.2], speed: [3, 4.5], size: [0.06, 0.07], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [-2.2, 1.2, 0], gravity: 9,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Muzzle pop at the start point: an outlined star, two frames.
    id: 'pop_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.1, size: 0.6, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.1, size: 0.46, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact flash: a small outlined star, pops past full size, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.08, size: 1.0, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.08, size: 0.76, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // A small hard ring snapping out behind the flash.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.12, size: 0.86, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.12, size: 0.79, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/tracer',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.05 },
    { name: 'travel', start: 0.05, end: 0.22 },
    { name: 'impact', start: 0.22, end: 0.34 },
    { name: 'linger', start: 0.34, end: 0.6 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
