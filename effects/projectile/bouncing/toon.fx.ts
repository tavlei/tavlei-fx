// projectile/bouncing, toon: a hard-ramp ball that skips from `from` to `to` in three equal hops (damage intensity).
// Anticipation: the ball pops at the hand. Travel: the ball rides the flight line in parabolic hops (a local-space
// particle per hop thrown up and pulled back by gravity); each landing pops a small star and kicks two flat
// puffs, and a fan of shrinking lagging copies trails the ball. Impact: an outlined star flash, a hard ring, short sparks.
// Linger: a few flat puffs. One look, recoloured per element from its taxonomy ramp; each element also switches on its
// own flavour layer (fire embers, lightning jags, arcane and holy sparkles, ice shards, dark smoke, poison bubbles,
// water drops): the other elements keep that layer at zero alpha.
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small glow on the ball. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const dark = el === 'dark';
  return {
    glow: bandsAt([[0, p[2], 0.22]]),
    puffs: bandsAt([[0, p[2], 0.75], [0.45, p[1], 0.6], [0.8, p[1], 0.3]]),
    land_puffs: bandsAt([[0, p[3], 0.8], [0.5, p[2], 0.55]]),
    fl_smoke: only(el, ['fire', 'dark', 'poison'], dark
      ? bandsAt([[0, p[1], 0.85], [0.45, p[0], 0.7], [0.8, p[0], 0.35]])
      : bandsAt([[0, p[3], 0.85], [0.4, p[2], 0.75], [0.75, p[1], 0.4]])),
    tail_0: bandsAt([[0, p[1], 0.9]]),
    tail_1: bandsAt([[0, p[1], 1]]),
    tail_2: bandsAt([[0, dark ? p[1] : p[2], 1]]),
    tail_3: bandsAt([[0, dark ? p[2] : p[3], 1]]),
    fl_drops: only(el, ['water', 'poison'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
    // Dark inverts the ball: a near-black body inside a light rim.
    ball_outline: bandsAt([[0, dark ? p[3] : p[0], 1]]),
    ball: bandsAt([[0, dark ? p[0] : p[2], 1]]),
    ball_hot: bandsAt([[0, dark ? p[2] : p[4], 1]]),
    land_outline: bandsAt([[0, p[0], 1]]),
    land: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    fl_jag: only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
    fl_stars: only(el, ['arcane', 'holy', 'lightning'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    charge_outline: bandsAt([[0, p[0], 1]]),
    charge: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    flash_outline: bandsAt([[0, p[0], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.4, p[2], 1]]),
    ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
    ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
    sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

// Hops: travel is three equal hops of HOP seconds; a hop particle is thrown up at G·HOP/2 and lands back on the flight
// line after HOP seconds.
const HOP = 0.16;
const G = 160;
const hops = { loop: false, rate: 0, maxParticles: 2, bursts: [0, HOP, 2 * HOP].map((time) => ({ time, count: 1 })) };
const hop = { lifetime: HOP, speed: 0, velocity: [0, (G * HOP) / 2, 0] as [number, number, number], gravity: G };
const landings = [HOP, 2 * HOP].map((time) => ({ time, count: 1 }));
/** Squash on the hop: small at take-off and landing, full at the apex. */
/** Tail copies: [backward speed m/s, size], back to front. */
const GHOSTS: [number, number][] = [[4.2, 0.2], [3.2, 0.3], [2.2, 0.4], [1.2, 0.5]];
const squash: [number, number][] = [[0, 0.82], [0.2, 1.05], [0.5, 1], [0.8, 1.05], [1, 0.82]];

// Draw order: batches draw in the order of their first emitter: soft glow, puffs, tail discs, crescents, flash
// bursts, stars, ring, sparks.
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'travel', anchor: 'projectile', ...hops, ...hop, size: 0.95, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.7 },
  },
  {
    // Linger: a few flat puffs where it hit.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.28, 0.38], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.4, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Two small puffs kicked back and out at each landing.
    id: 'land_puffs', phase: 'travel', anchor: 'projectile', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.18, 0.24], speed: [0.6, 1], size: [0.16, 0.22], bursts: landings.map((b) => ({ ...b, count: 2 })),
    rotation: [0, 360], shape: { type: 'circle', radius: 0.08 }, space: 'world', velocity: [-1, 0.5, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, fire / dark / poison: small puffs shed by the ball (embers, smoke, gas), rising as they shrink.
    id: 'fl_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 28, bursts: [], maxParticles: 10,
    lifetime: [0.2, 0.28], speed: [0.1, 0.3], size: [0.16, 0.24], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  ...GHOSTS.map(([u, size], i): Emitter => ({
    // Tail: lagging copies of the ball thrown on the same hop but slower forward (local -X), so they trail it along
    // its arc and shrink and darken towards the back (outline copy first, then the banded one).
    id: `tail_${i}`, phase: 'travel', anchor: 'projectile', aim: true, ...hops, ...hop,
    velocity: [-u, (G * HOP) / 2, 0], size, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: squash,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  {
    // Flavour, water / poison: drops flicked off the ball, falling.
    id: 'fl_drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.2, 0.26], speed: [0.6, 1.2], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', gravity: 9, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The ball: outlined hard-ramp disc (outline, saturated body, hot spot) riding each hop.
    id: 'ball_outline', phase: 'travel', anchor: 'projectile', ...hops, ...hop, size: 0.62, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: squash,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ball', phase: 'travel', anchor: 'projectile', ...hops, ...hop, size: 0.48, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: squash,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ball_hot', phase: 'travel', anchor: 'projectile', ...hops, ...hop, size: 0.22, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: squash,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Charge at the hand: an outlined cream disc pops past full size and collapses as the ball leaves.
    id: 'charge_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.12, size: 0.8, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 1.15], [0.75, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.12, size: 0.62, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 1.15], [0.75, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Landing stamp: a small outlined four-point star pops where the ball touches down, two frames.
    id: 'land_outline', phase: 'travel', anchor: 'projectile', loop: false, rate: 0, maxParticles: 2, speed: 0,
    bursts: landings, lifetime: 0.1, size: 0.62, rotation: 45, shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'land', phase: 'travel', anchor: 'projectile', loop: false, rate: 0, maxParticles: 2, speed: 0,
    bursts: landings, lifetime: 0.1, size: 0.46, rotation: 45, shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, lightning: thin six-ray jags crackling round the ball, re-rolled every frame.
    id: 'fl_jag', phase: 'travel', anchor: 'projectile', ...hops, ...hop, maxParticles: 3, size: 0.95,
    rotation: [0, 180], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.1], [0.5, 0.8], [0.75, 1.1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact flash: a banded star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.6, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.24, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, arcane / holy / lightning: four-point sparkles flicked off the ball, hanging and shrinking.
    id: 'fl_stars', phase: 'travel', anchor: 'projectile', loop: true, rate: 24, bursts: [], maxParticles: 8,
    lifetime: [0.18, 0.24], speed: [0.4, 0.9], size: [0.16, 0.24], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Hard ring with its outline, snapping out behind the flash.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.18, size: 1.36, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.18, size: 1.26, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: frost shards flicked off the ball, stretched by their speed.
    id: 'fl_shards', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.16, 0.22], speed: [1, 1.6], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', gravity: 3, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Short sparks thrown back off the hit, falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.2, 0.32], speed: [2, 3.4], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.6, 1.2, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/bouncing',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.12 },
    { name: 'travel', start: 0.12, end: 0.12 + 3 * HOP },
    { name: 'impact', start: 0.12 + 3 * HOP, end: 0.75 },
    { name: 'linger', start: 0.75, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
