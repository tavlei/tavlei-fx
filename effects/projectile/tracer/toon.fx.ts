// projectile/tracer, toon: a bullet tracer from `from` to `to` (damage intensity, physical). Anticipation: a tiny
// outlined muzzle pop. Travel: a hard tapered ribbon (three stacked trails: dark rim, amber body, near-white core, fat
// at the head and thin at the tail, no soft halo) with a glint on the tip and a few hot metal flecks shed behind it.
// Impact (a ricochet, not the shared star-ring-puff): a narrow spiky hit star, three long bright ricochet sparks
// glancing back up off the surface, a spray of small chips falling, and a dull grey dust puff knocked back. Linger:
// two grey dust puffs. Light-background read: every shape is alpha with the ramp's
// darkest stop as the outline. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};

/** Dust: a low-saturation warm grey, dark to light, so the outro sits below the amber tracer. */
const GREY = ['#3c3834', '#6a645e', '#9a928a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  dust: bandsAt([[0, GREY[1], 0.7], [0.45, GREY[1], 0.5], [0.8, GREY[0], 0.28]]),
  hit_dust: bandsAt([[0, GREY[2], 0.85], [0.35, GREY[1], 0.7], [0.75, GREY[0], 0.45]]),
  body_outline: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[3], 1]]),
  body_hot: bandsAt([[0, p[4], 1]]),
  shed: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  glint: bandsAt([[0, p[4], 1]]),
  pop_outline: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  ricochet: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  chips: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const TRAVEL = 0.17;
/** The tracer body: one particle riding the head for the whole flight, drawn as a ribbon of its last positions. */
const ribbon = { phase: 'travel' as const, anchor: 'projectile' as const, loop: false, rate: 0, // dies just before the hit
  bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: TRAVEL - 0.03, speed: 0,
  shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** Ribbon length as a share of the flight; fat at the head, thin at the tail. */
const tail = (lifetime: number) => ({ lifetime, width: [[0, 1], [0.5, 0.7], [1, 0.15]] as [number, number][],
  colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 });
/** The tip glint: re-spawned every frame on the head. */
const capsule = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const,
  colorOverLifetime: [] };

// Draw order: batches draw in the order of their first emitter: dust puffs, ribbons, stretched discs, stars.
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
    // The tracer: three stacked ribbons (rim, body, core), each a little shorter and thinner than the one under it.
    id: 'body_outline', ...ribbon, size: 0.3, trail: tail(0.8),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'body', ...ribbon, size: 0.22, trail: tail(0.74),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'body_hot', ...ribbon, size: 0.1, trail: tail(0.5),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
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
    // Ricochet: three long bright sparks glancing back up off the surface, slowing as they rise (no outline: sparks).
    id: 'ricochet', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: 0.17, speed: [1, 1.6], size: 0.07, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [-4, 3.4, 0], gravity: 6,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Chips: small flecks knocked out of the surface, falling.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.2, 0.28], speed: [1.6, 2.6], size: [0.04, 0.06], bursts: [{ time: 0.01, count: 7 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [-1.2, 1.4, 0], gravity: 12,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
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
    // Impact flash: a narrow six-ray hit star, outlined, pops past full size, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.08, size: 1.05, rotation: 30, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.08, size: 0.84, rotation: 30, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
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
    { name: 'travel', start: 0.05, end: 0.05 + TRAVEL },
    { name: 'impact', start: 0.05 + TRAVEL, end: 0.34 },
    { name: 'linger', start: 0.34, end: 0.6 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
