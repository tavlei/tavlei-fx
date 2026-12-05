// projectile/missile, toon: a rocket fired from `from` that curves up and dives onto `to` (damage intensity). Anticipation:
// a launch puff and a small outlined star at the hand. Travel: an outlined capsule body with a coloured nose (a
// stretched disc re-spawned every frame, so its length is its stretch), a flickering exhaust flame of short-lived
// puffs left just behind it (drawn under the body), and a thick trail of flat banded smoke puffs hanging on the path.
// Impact: an outlined star flash, a lobed fireball of banded puffs, a hard ring and debris flecks. Linger: dark smoke
// puffs rising. One look, recoloured per element (fire: orange flame, dark red smoke; physical: warm metal, grey-brown
// smoke). Light-background read: every shape is alpha with the ramp's darkest stop as the outline; the only additive
// layer is a small glow at the exhaust. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** The exhaust and fireball stay fire-coloured on every element (a rocket burns); smoke and body take the ramp. */
const FLAME: Palette = RAMPS.fire!;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const f = el === 'fire' ? p : FLAME;
  return {
    glow: bandsAt([[0, f[2], 0.25]]),
    smoke: el === 'fire'
      ? bandsAt([[0, p[2], 0.9], [0.15, p[1], 0.85], [0.5, p[0], 0.7], [0.8, p[0], 0.4]])
      : bandsAt([[0, p[3], 0.9], [0.15, p[2], 0.85], [0.5, p[1], 0.7], [0.8, p[1], 0.4]]),
    linger: bandsAt([[0, p[1], 0.8], [0.4, p[0], 0.65], [0.75, p[0], 0.35]]),
    launch: bandsAt([[0, p[3], 0.9], [0.4, p[2], 0.75], [0.75, p[1], 0.5]]),
    exhaust: bandsAt([[0, f[4], 1], [0.35, f[3], 1], [0.7, f[2], 1]]),
    fireball: bandsAt([[0, f[4], 1], [0.2, f[3], 1], [0.45, f[2], 1], [0.75, f[1], 1]]),
    body_outline: bandsAt([[0, p[0], 1]]),
    body: bandsAt([[0, el === 'fire' ? p[3] : p[3], 1]]),
    nose: bandsAt([[0, el === 'fire' ? p[1] : p[1], 1]]),
    debris: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    pop_outline: bandsAt([[0, p[0], 1]]),
    pop: bandsAt([[0, f[4], 1], [0.5, f[3], 1]]),
    flash_outline: bandsAt([[0, p[0], 1]]),
    flash: bandsAt([[0, f[4], 1], [0.4, f[3], 1]]),
    ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
    ring: bandsAt([[0, f[3], 1], [0.45, f[2], 0.9]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every frame; aimed, so local +X points at `to`. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

// Draw order: batches draw in the order of their first emitter: soft glow, puffs (smoke, linger, launch, exhaust,
// fireball), stretched discs (debris), then order 1 (the body, over its exhaust), stars, ring.
const emitters: Emitter[] = [
  {
    id: 'glow', ...head, size: 0.7,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.7 },
  },
  {
    // Smoke trail: flat banded puffs left hanging on the path, swelling and then shrinking away.
    id: 'smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 50, bursts: [], maxParticles: 30,
    lifetime: [0.4, 0.5], speed: [0.05, 0.2], size: [0.24, 0.32], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.2, 1], [0.6, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: dark smoke puffs rising off the blast, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.34, 0.42], speed: [0.2, 0.4], size: [0.36, 0.46], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Launch: a puff of smoke kicked back off the hand.
    id: 'launch', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.22, 0.3], speed: [0.3, 0.6], size: [0.3, 0.38], bursts: [{ time: 0.04, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'local', velocity: [-1.2, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Exhaust: short-lived flame puffs blown back off the head (the body covers their front), flickering.
    id: 'exhaust', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 8,
    aim: true, lifetime: 0.1, speed: 0, size: [0.26, 0.32], rotation: [0, 360], shape: { type: 'point' }, space: 'local',
    velocity: [-6, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },

  {
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.24, 0.3], speed: [1, 1.5], size: [0.56, 0.62], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Debris flecks thrown out of the blast, falling.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.3, 0.42], speed: [2.4, 3.6], size: [0.06, 0.09], bursts: [{ time: 0.01, count: 10 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.2, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The rocket: outline capsule and light body behind the head, a dark nose cap on the front (all over the exhaust).
    id: 'body_outline', ...head, size: 0.24, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.24, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'body', ...head, size: 0.16, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.2, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'nose', ...head, size: 0.16, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.02, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Launch pop: a small outlined star at the hand.
    id: 'pop_outline', phase: 'anticipation', anchor: 'source', ...once(0.04),
    lifetime: 0.1, size: 0.7, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'anticipation', anchor: 'source', ...once(0.04),
    lifetime: 0.1, size: 0.54, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact flash: a banded star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.6, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.24, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Hard ring with its outline, snapping out behind the flash.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.2, size: 1.6, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.2, size: 1.5, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/missile',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.25,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'travel', start: 0.14, end: 0.64 },
    { name: 'impact', start: 0.64, end: 0.84 },
    { name: 'linger', start: 0.84, end: 1.25 },
  ],
  motion: { kind: 'homing', height: 0.6 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.05 }, shake: [{ phase: 'impact', amplitude: 0.04, frequency: 25, seconds: 0.15 }] },
});
