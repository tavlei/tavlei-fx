// projectile/disc, toon: a spinning blade disc thrown from `from` to `to` (damage intensity). Anticipation: the disc
// spins up at the hand: a thick ring snaps in onto it. Travel: an outlined round blade with a dark hub over a
// four-point star re-rolled at a new angle every frame (a shuriken that reads as spinning), a short banded wake behind it
// and crescent slivers shed into the air. Impact: a crescent slash under an X-turned star flash (both outlined), a hard ring and short
// sparks. Linger: a few flat puffs. One look, recoloured per element; each element also switches on its own flavour
// layer (fire embers, lightning jags, arcane and holy sparkles, ice shards, dark smoke, poison bubbles, water drops),
// zero alpha for the others.
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small glow on the disc. Numbers are art, tuned by eye on the factory renders; none is a target.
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
  const lit = el === 'lightning'; // lightning's top stops are near-white: shift its bright layers down a stop so they read on light
  return {
    glow: bandsAt([[0, p[2], 0.22]]),
    puffs: bandsAt([[0, p[2], 0.75], [0.45, p[1], 0.6], [0.8, p[1], 0.3]]),
    fl_smoke: only(el, ['fire', 'dark', 'poison'], dark
      ? bandsAt([[0, p[1], 0.85], [0.45, p[0], 0.7], [0.8, p[0], 0.35]])
      : bandsAt([[0, p[3], 0.85], [0.4, p[2], 0.75], [0.75, p[1], 0.4]])),
    wake_outline: bandsAt([[0, p[0], 1]]),
    wake: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    fl_drops: only(el, ['water', 'poison'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
    fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    sparks: lit ? bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    // Dark inverts the blade: a near-black body inside a light rim.
    blade_outline: bandsAt([[0, dark ? p[3] : p[0], 1]]),
    blade: bandsAt([[0, dark ? p[0] : p[2], 1]]),
    hub: bandsAt([[0, dark ? p[2] : p[1], 1]]),
    spin: bandsAt([[0, dark ? p[3] : p[1], 1]]),
    slivers: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    cut_outline: bandsAt([[0, p[0], 1]]),
    cut: lit ? bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    cut2_outline: bandsAt([[0, p[0], 1]]),
    cut2: lit ? bandsAt([[0, p[3], 1], [0.25, p[2], 1]]) : bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    fl_jag: only(el, ['lightning'], bandsAt([[0, p[2], 1], [0.5, p[1], 1]])),
    fl_stars: only(el, ['arcane', 'holy', 'lightning'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
    ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
    spinup_outline: bandsAt([[0, p[0], 1]]),
    spinup: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every frame; aimed, so local +X points at `to`. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

// Draw order: batches draw in the order of their first emitter: soft glow, puffs, stretched discs (wake, drops,
// shards, sparks), round discs (blade, hub), crescents (spin edges, slivers, cut), flash jags, stars, rings.
const emitters: Emitter[] = [
  {
    id: 'glow', ...head, size: 0.95,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.7 },
  },
  {
    // Linger: a few flat puffs where it hit.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.26, 0.34], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.3, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, fire / dark / poison: small puffs shed by the disc (embers, smoke, gas), rising as they shrink.
    id: 'fl_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 10,
    lifetime: [0.18, 0.26], speed: [0.1, 0.3], size: [0.14, 0.22], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Wake: a capsule behind the disc (re-spawned every frame with a slow forward drift; its stretch is its length).
    id: 'wake_outline', ...head, size: 0.36, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.75, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'wake', ...head, size: 0.26, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.7, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, water / poison: drops flicked off the disc, falling.
    id: 'fl_drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.2, 0.26], speed: [0.6, 1.2], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', gravity: 9, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: frost shards flicked off the disc, stretched by their speed.
    id: 'fl_shards', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.16, 0.22], speed: [1, 1.6], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', gravity: 3, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Short sparks thrown back off the hit, falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.2, 0.3], speed: [2, 3.4], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.4, 1.2, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The blade body: outline disc, saturated body, dark hub, drawn over the spinning star (order 1).
    id: 'blade_outline', ...head, size: 0.6,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'blade', ...head, size: 0.48,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'hub', ...head, size: 0.2,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },

  {
    // Spinning edge: a four-point star in the dark-mid band at a new angle every frame, its tips out past the body:
    // a shuriken that reads as spinning (one layer: an outline copy would roll its own angle).
    id: 'spin', ...head, size: 1.05, rotation: [0, 360],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Crescent slivers thrown off the spinning edge, hanging and shrinking in the air behind it.
    id: 'slivers', phase: 'travel', anchor: 'projectile', loop: true, rate: 26, bursts: [], maxParticles: 10,
    lifetime: [0.16, 0.22], speed: [0.5, 1], size: [0.22, 0.3], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact: a crescent slash across the target (outline under hot), popping and gone in ~3 frames.
    id: 'cut_outline', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 1, speed: 0,
    bursts: [{ time: 0, count: 1 }], lifetime: 0.14, size: 1.3, rotation: 35,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cut', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 1, speed: 0,
    bursts: [{ time: 0, count: 1 }], lifetime: 0.14, size: 1.14, rotation: 35,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // The X of the cut: a four-point star turned 45 degrees, outlined, over the slash.
    id: 'cut2_outline', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 1, speed: 0,
    bursts: [{ time: 0, count: 1 }], lifetime: 0.12, size: 1.5, rotation: 45,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cut2', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 1, speed: 0,
    bursts: [{ time: 0, count: 1 }], lifetime: 0.12, size: 1.16, rotation: 45,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, lightning: thin six-ray jags crackling round the disc, re-rolled every frame.
    id: 'fl_jag', ...head, size: 1.0, rotation: [0, 180],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, arcane / holy / lightning: four-point sparkles flicked off the disc, hanging and shrinking.
    id: 'fl_stars', phase: 'travel', anchor: 'projectile', loop: true, rate: 24, bursts: [], maxParticles: 8,
    lifetime: [0.18, 0.24], speed: [0.4, 0.9], size: [0.16, 0.24], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Hard ring with its outline, snapping out behind the cut.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.18, size: 1.3, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once(0.01),
    lifetime: 0.18, size: 1.2, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Spin-up at the hand: a thick ring snaps in onto the hand as the blade forms.
    id: 'spinup_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 1.1, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.7], [0.85, 0.6], [1, 0.75]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'spinup', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 1.02, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.7], [0.85, 0.6], [1, 0.75]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/disc',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'travel', start: 0.14, end: 0.54 },
    { name: 'impact', start: 0.54, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
