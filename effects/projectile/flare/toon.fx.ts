// projectile/flare, toon: a magnesium signal flare lobbed from `from` on a high arc that pops open over `to` and hangs
// there as a light (damage intensity). Anticipation: the flare is struck: a white star pops at the hand and a fountain
// of sparks spits up. Travel: a white-hot magnesium star (an outlined pink star round a white star and a white heart,
// the inner star flickering in size every frame), sputtering sparks out all round it that arc down, burning drips
// falling off it and a pale smoke trail rising off the arc. Impact (its own: it bursts open, no fireball): an outlined white six-ray flash and a ring of
// sparks. Hold: the flare hangs over the target as a big pulsing star, sinking slowly, still sputtering and dripping,
// smoke rising off it and a hard two-band pool of light on the ground below. Linger: the light gutters out, a few embers fall and
// the smoke drifts up. Light-background read: every shape is alpha with the ramp's darkest stop as outline; the
// only additive layer is the low ground pool. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
/** Magnesium star: a hot pink band and a near-white heart (the flare's accent over the element ramp). */
const STAR = ['#ff7fa6', '#fff8f4'] as const;
/** Flare smoke: pale, pink-lit when fresh, dark to light. */
const SMOKE = ['#8a807c', '#b8aea8', '#e6d8d4'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  // Ground pool: hidden while the carrier drops to the ground (first 45 % of its life), then a flat band.
  pool: bandsAt([[0, p[3], 0], [0.45, p[3], 0.012]]),
  pool_hot: bandsAt([[0, p[4], 0], [0.45, p[4], 0.028]]),
  smoke: bandsAt([[0, SMOKE[2], 0.9], [0.3, SMOKE[1], 0.8], [0.7, SMOKE[0], 0.45]]),
  hang_smoke: bandsAt([[0, SMOKE[2], 0.85], [0.35, SMOKE[1], 0.7], [0.75, SMOKE[0], 0.35]]),
  drips: bandsAt([[0, STAR[1], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  hang_drips: bandsAt([[0, STAR[1], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  sputter: bandsAt([[0, STAR[1], 1], [0.45, STAR[0], 1], [0.8, p[3], 1]]),
  hang_sputter: bandsAt([[0, STAR[1], 1], [0.45, STAR[0], 1], [0.8, p[3], 1]]),
  strike_sparks: bandsAt([[0, STAR[1], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  ring_sparks: bandsAt([[0, STAR[1], 1], [0.35, STAR[0], 1], [0.7, p[3], 1]]),
  embers: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
  strike_outline: bandsAt([[0, p[0], 1]]),
  strike: bandsAt([[0, STAR[1], 1], [0.5, STAR[0], 1]]),
  head_outline: bandsAt([[0, p[0], 1]]),
  head: bandsAt([[0, STAR[0], 1]]),
  head_white: bandsAt([[0, STAR[1], 1]]),
  head_heart: bandsAt([[0, STAR[1], 1]]),
  pop_outline: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, STAR[1], 1], [0.55, STAR[0], 1]]),
  hang_outline: bandsAt([[0, p[0], 1]]),
  hang: bandsAt([[0, STAR[0], 1]]),
  hang_white: bandsAt([[0, STAR[1], 1]]),
  hang_heart: bandsAt([[0, STAR[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
/** Emitters that share a look: `pool@hold` takes `pool`. */
const key = (id: string) => id.split('@')[0]!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every frame. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const HEAD = 0.62;
const star = (order: number): Emitter['render'] => ({ mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order });
const disc = (order: number): Emitter['render'] => ({ mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order });

/**
 * The pool of light on the ground (y = 0) under the hanging flare: flat discs dropped straight down from the target,
 * stopped dead by the ground; hidden while they fall (the gradient's first band), so only the pool shows. The drop is
 * one simulation step (59 m/s x 1/60 s from the target's 1 m), so every disc stops at the same height, just above the
 * ground (a carrier stops one step early: a faster drop from a moving flare would stack discs at random heights).
 */
const pool = (id: string, size: number): Emitter => ({
  id, phase: 'hold', anchor: 'target', loop: true, rate: 30, bursts: [], maxParticles: 6, lifetime: 0.1, speed: 0, size,
  shape: { type: 'point' }, space: 'world', velocity: [0, -59, 0], colorOverLifetime: [],
  collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
  render: { mode: 'horizontal', texture: 'disc', blend: 'additive', intensity: 1, order: -1 },
});

// The hanging light: one particle per band, born together, sinking together, the same pulse, then guttering out.
const HANG_LIFE = 0.86;
const SINK: [number, number, number] = [0, -0.18, 0];
const PULSE: [number, number][] = [[0, 0.4], [0.07, 1.15], [0.16, 1], [0.3, 1.07], [0.44, 0.97], [0.58, 1.05], [0.68, 0.96], [0.8, 0.75], [1, 0]];
const hang = (id: string, size: number, rotation: number, render: Emitter['render']): Emitter => ({
  id, phase: 'hold', anchor: 'target', ...once(), lifetime: HANG_LIFE, size, rotation, shape: { type: 'point' },
  space: 'world', velocity: SINK, colorOverLifetime: [], sizeOverLifetime: PULSE, render,
});
/** Sputter, drips and smoke off the light: the same in flight and while it hangs. */
const sputter = (id: string, phase: 'travel' | 'hold', anchor: 'projectile' | 'target', rate: number): Emitter => ({
  id, phase, anchor, loop: true, rate, bursts: [], maxParticles: 16, lifetime: [0.1, 0.16], speed: [2.6, 3.8],
  size: [0.05, 0.065], shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 6, colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 0.6]],
  render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
});
const drips = (id: string, phase: 'travel' | 'hold', anchor: 'projectile' | 'target', rate: number): Emitter => ({
  id, phase, anchor, loop: true, rate, bursts: [], maxParticles: 14, lifetime: [0.32, 0.45], speed: [0.2, 0.5],
  size: [0.065, 0.085], shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 7, colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
  render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
});

// Draw order: -1 the ground pool; 0 smoke, drips, embers; 1 the sputter; 2 the flare star (travel and hanging);
// 3 the strike and the burst-open flash.
const emitters: Emitter[] = [
  pool('pool', 1.3),
  pool('pool_hot', 0.65),
  {
    // Smoke trail: pale puffs left on the arc, rising and swelling, thin at the head.
    id: 'smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 36,
    lifetime: [0.75, 0.95], speed: [0.05, 0.15], size: [0.2, 0.27], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.45, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.15, 0.9], [0.6, 1.4], [1, 1.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke rising off the hanging light: a column of pale puffs above it.
    id: 'hang_smoke', phase: 'hold', anchor: 'target', loop: true, rate: 14, bursts: [], maxParticles: 16,
    lifetime: [0.6, 0.8], speed: [0.05, 0.15], size: [0.22, 0.3], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0.1, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  drips('drips', 'travel', 'projectile', 18),
  drips('hang_drips', 'hold', 'target', 14),
  {
    // Strike sparks: a fountain spat up off the hand.
    id: 'strike_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.12, 0.18], speed: [3, 4.5], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'cone', angle: 40, radius: 0.04 }, space: 'world', gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Burst open: a ring of sparks flung out (no outline: sparks), sagging.
    id: 'ring_sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    lifetime: [0.18, 0.26], speed: [3.6, 4.8], size: [0.06, 0.08], bursts: [{ time: 0, count: 16 }],
    shape: { type: 'circle', radius: 0.08 }, space: 'world', gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: a few embers falling as the light gutters.
    id: 'embers', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.24, 0.3], speed: [0.2, 0.5], size: [0.06, 0.08], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, -0.3, 0], gravity: 4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  sputter('sputter', 'travel', 'projectile', 80),
  sputter('hang_sputter', 'hold', 'target', 60),
  // The flare in flight: an outlined pink star, a white star at 45 degrees flickering in size, a white heart.
  { id: 'head_outline', ...head, size: HEAD, render: star(2) },
  { id: 'head', ...head, size: HEAD * 0.82, render: star(2) },
  { id: 'head_white', ...head, size: [HEAD * 0.5, HEAD * 0.66], rotation: 45, render: star(2) },
  { id: 'head_heart', ...head, size: HEAD * 0.3, render: disc(2) },
  // The hanging light: the same star, bigger, pulsing and sinking, then guttering out.
  hang('hang_outline', 1.0, 0, star(2)),
  hang('hang', 0.82, 0, star(2)),
  hang('hang_white', 0.56, 45, star(2)),
  hang('hang_heart', 0.3, 0, disc(2)),
  {
    // Strike: a small outlined white star popping at the hand.
    id: 'strike_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 0.5, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.4, 1.2], [0.7, 1], [1, 0.5]], render: star(3),
  },
  {
    id: 'strike', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 0.4, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.4, 1.2], [0.7, 1], [1, 0.5]], render: star(3),
  },
  {
    // Burst open: an outlined white six-ray flash popping past full size, ~2 frames, then the light hangs.
    id: 'pop_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.14, size: 2.1, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.2], [0.55, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'pop', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.14, size: 1.78, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.2], [0.55, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/flare',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'travel', start: 0.14, end: 0.8 },
    { name: 'impact', start: 0.8, end: 0.92 },
    { name: 'hold', start: 0.92, end: 1.5 },
    { name: 'linger', start: 1.5, end: 1.8 },
  ],
  motion: { kind: 'arc', height: 1.3 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[key(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[key(e.id)]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
