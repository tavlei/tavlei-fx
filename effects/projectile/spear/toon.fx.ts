// projectile/spear, toon: a long thrown spear from `from` to `to` (damage intensity). Anticipation: a pale wind-up
// streak along the firing line and a ring snapping in at the hand. Travel: a long thin outlined shaft (a stretched
// capsule re-spawned every frame on the head, so its length is its stretch) with a leaf-shaped outlined spearhead whose
// angle wobbles a few degrees each frame; the head's hot centre is the brightest value. A thin straight streak ribbon
// trails it, and small flecks shake off (physical: metal sparks and dust; lightning: crackle stars and six-ray jags
// round the head). Impact: the spear punches through: a long capsule past the target, an outlined star flash, a hard
// ring, short sparks and (physical) debris chunks. Linger: a few flat puffs. One look, recoloured per element
// (physical, lightning).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small glow on the head. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the others. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const lit = el === 'lightning'; // lightning's top stops are near-white: shift its bright layers down a stop so they read on light
  return {
    glow: bandsAt([[0, p[2], 0.2]]),
    puffs: bandsAt([[0, p[2], 0.7], [0.45, p[1], 0.55], [0.8, p[1], 0.28]]),
    trail_outline: bandsAt([[0, p[0], 0.9]]),
    trail: bandsAt([[0, p[2], 0.9]]),
    shaft_outline: bandsAt([[0, p[0], 1]]),
    shaft: bandsAt([[0, p[1], 1]]),
    shaft_hot: bandsAt([[0, p[2], 1]]),
    pierce_outline: bandsAt([[0, p[0], 1]]),
    pierce: lit ? bandsAt([[0, p[3], 1], [0.3, p[2], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    fl_sparks: only(el, ['physical'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
    sparks: lit ? bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    fl_chunks: only(el, ['physical'], bandsAt([[0, p[1], 1], [0.6, p[0], 1]])),
    windup_outline: bandsAt([[0, p[0], 1]]),
    windup: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    tip_outline: bandsAt([[0, p[0], 1]]),
    tip: bandsAt([[0, p[3], 1]]),
    tip_hot: bandsAt([[0, p[4], 1]]),
    fl_jag: only(el, ['lightning'], bandsAt([[0, p[2], 1], [0.5, p[1], 1]])),
    flash_outline: bandsAt([[0, p[0], 1]]),
    flash: lit ? bandsAt([[0, p[3], 1], [0.2, p[2], 1]]) : bandsAt([[0, p[4], 1], [0.4, p[2], 1]]),
    fl_stars: only(el, ['lightning'], bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]])),
    ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
    ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
    form_ring_outline: bandsAt([[0, p[0], 1]]),
    form_ring: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const TRAVEL = 0.36;
/** Riding the head, re-spawned every frame; aimed, so local +X points at `to`. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** A capsule's slow forward drift: its stretch sets the length behind the head. */
const drift: [number, number, number] = [1, 0, 0];
/** The spearhead's wobble: a few degrees either side of point-first, re-rolled each frame. */
const WOBBLE: [number, number] = [176, 184];
/** Trail ribbon: one particle riding the head for the flight; even width, a point at the tail. */
const ribbon = { phase: 'travel' as const, anchor: 'projectile' as const, loop: false, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: TRAVEL - 0.04, speed: 0,
  shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const tail = (lifetime: number) => ({ lifetime, width: [[0, 1], [0.6, 0.7], [1, 0.05]] as [number, number][],
  colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 });

// Draw order: batches draw in the order of their first emitter: soft glow, puffs, trail ribbons, stretched discs
// (shaft, pierce, sparks), chunks, teardrops (wind-up, tip), flash bursts (jags), stars, rings.
const emitters: Emitter[] = [
  {
    id: 'glow', ...head, size: 0.6,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  {
    // Linger: a few flat puffs where it hit.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.26, 0.34], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0.4, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Trail: a thin straight ribbon behind the spear (outline under body).
    id: 'trail_outline', ...ribbon, size: 0.11, trail: tail(0.6),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'trail', ...ribbon, size: 0.06, trail: tail(0.56),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The shaft: outline capsule, body, a lighter grain line.
    id: 'shaft_outline', ...head, size: 0.15, velocity: drift,
    render: { mode: 'stretched', stretch: 1.15, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'shaft', ...head, size: 0.1, velocity: drift,
    render: { mode: 'stretched', stretch: 1.1, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'shaft_hot', ...head, size: 0.035, velocity: drift,
    render: { mode: 'stretched', stretch: 0.9, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pierce: a long capsule punched forward through the target, outline under body, gone in ~3 frames.
    id: 'pierce_outline', phase: 'impact', anchor: 'target', aim: true, ...once(),
    lifetime: 0.14, size: 0.24, velocity: [7, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.16, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pierce', phase: 'impact', anchor: 'target', aim: true, ...once(),
    lifetime: 0.14, size: 0.15, velocity: [7, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.15, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, physical: metal flecks shaken off the head, stretched by their speed, falling.
    id: 'fl_sparks', phase: 'travel', anchor: 'projectile', loop: true, rate: 20, bursts: [], maxParticles: 8,
    lifetime: [0.14, 0.2], speed: [0.8, 1.5], size: [0.05, 0.07], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Short sparks thrown forward and out of the hit, falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.18, 0.28], speed: [2, 3.2], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0.6, 1.2, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, physical: a few dark debris chunks knocked off the hit, tumbling and falling.
    id: 'fl_chunks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [1.4, 2.2], size: [0.08, 0.12], bursts: [{ time: 0.01, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-0.4, 1.8, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind-up at the hand: an outlined teardrop grows along the firing line, pops past full size, then is thrown.
    id: 'windup_outline', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: 0.16, size: 0.95, rotation: 180, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.6, 1.12], [0.8, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: 0.16, size: 0.76, rotation: 180, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.6, 1.12], [0.8, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // The spearhead: a leaf teardrop turned point-first (outline, body, hot centre), wobbling a little each frame.
    id: 'tip_outline', ...head, size: 1.0, rotation: WOBBLE,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'tip', ...head, size: 0.84, rotation: WOBBLE,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'tip_hot', ...head, size: 0.48, rotation: WOBBLE,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, lightning: thin six-ray jags crackling round the head, re-rolled every frame.
    id: 'fl_jag', ...head, size: 0.6, rotation: [0, 180],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact flash: a banded star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.4, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.08, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, lightning: crackle stars flicked off the shaft, hanging and shrinking.
    id: 'fl_stars', phase: 'travel', anchor: 'projectile', loop: true, rate: 24, bursts: [], maxParticles: 8,
    lifetime: [0.14, 0.2], speed: [0.4, 0.9], size: [0.14, 0.2], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Hard ring with its outline, snapping out behind the flash.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once(0.05),
    lifetime: 0.18, size: 1.2, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once(0.05),
    lifetime: 0.18, size: 1.1, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // A ring snapping in round the hand on the wind-up (shrinks onto it).
    id: 'form_ring_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 0.95, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.6], [1, 0.3]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'form_ring', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 0.88, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.6], [1, 0.3]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/spear',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'travel', start: 0.16, end: 0.16 + TRAVEL },
    { name: 'impact', start: 0.16 + TRAVEL, end: 0.68 },
    { name: 'linger', start: 0.68, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
