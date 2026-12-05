// projectile/lance, toon: a long spear of energy thrown from `from` to `to` (damage intensity). Anticipation: the
// lance forms at the hand: a banded teardrop grows along the firing line while a ring snaps in. Travel: a long
// outlined spear (a stretched capsule re-spawned every frame on the head, so its length is its stretch) with a pointed
// teardrop tip and a hot core. Impact: the lance pierces: a long teardrop punches through past
// the target, an outlined star flash, a hard ring and short sparks. Linger: a few flat puffs. One look, recoloured
// per element; each element also switches on its own flavour layer (fire embers, lightning jags, arcane and holy
// sparkles, ice shards, dark smoke, poison bubbles, water drops), zero alpha for the others.
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small glow on the tip. Numbers are art, tuned by eye on the factory renders; none is a target.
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
    // Dark inverts the shaft: a near-black body inside a light rim.
    shaft_outline: bandsAt([[0, dark ? p[3] : p[0], 1]]),
    shaft: bandsAt([[0, dark ? p[0] : p[2], 1]]),
    shaft_hot: bandsAt([[0, dark ? p[2] : p[4], 1]]),
    pierce_outline: bandsAt([[0, p[0], 1]]),
    pierce: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    fl_drops: only(el, ['water', 'poison'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
    fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    sparks: lit ? bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    form_outline: bandsAt([[0, p[0], 1]]),
    form: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    tip_outline: bandsAt([[0, dark ? p[3] : p[0], 1]]),
    tip: bandsAt([[0, dark ? p[1] : p[3], 1]]),
    fl_jag: only(el, ['lightning'], bandsAt([[0, p[2], 1], [0.5, p[1], 1]])),
    flash_outline: bandsAt([[0, p[0], 1]]),
    flash: lit ? bandsAt([[0, p[3], 1], [0.2, p[2], 1]]) : bandsAt([[0, p[4], 1], [0.4, p[2], 1]]),
    fl_stars: only(el, ['arcane', 'holy', 'lightning'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
    ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
    form_ring_outline: bandsAt([[0, p[0], 1]]),
    form_ring: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every frame; aimed, so local +X points at `to`. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** A capsule's slow forward drift: its stretch sets the length behind the head. */
const drift: [number, number, number] = [1, 0, 0];

// Draw order: batches draw in the order of their first emitter: soft glow, puffs, stretched discs (shaft,
// pierce, drops, shards, sparks), teardrops, flash bursts, stars, rings.
const emitters: Emitter[] = [
  {
    id: 'glow', ...head, size: 0.8,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.7 },
  },
  {
    // Linger: a few flat puffs where it hit.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.26, 0.34], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0.4, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, fire / dark / poison: small puffs shed by the shaft (embers, smoke, gas), rising as they shrink.
    id: 'fl_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 10,
    lifetime: [0.18, 0.26], speed: [0.1, 0.3], size: [0.14, 0.22], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // The shaft: outline capsule, saturated body, hot core.
    id: 'shaft_outline', ...head, size: 0.24, velocity: drift,
    render: { mode: 'stretched', stretch: 0.95, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'shaft', ...head, size: 0.16, velocity: drift,
    render: { mode: 'stretched', stretch: 0.9, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'shaft_hot', ...head, size: 0.07, velocity: drift,
    render: { mode: 'stretched', stretch: 0.62, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pierce: a long capsule punched forward through the target, outline under body, gone in ~3 frames.
    id: 'pierce_outline', phase: 'impact', anchor: 'target', aim: true, ...once(),
    lifetime: 0.14, size: 0.3, velocity: [7, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.16, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pierce', phase: 'impact', anchor: 'target', aim: true, ...once(),
    lifetime: 0.14, size: 0.2, velocity: [7, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.15, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, water / poison: drops flicked off the shaft, falling.
    id: 'fl_drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.2, 0.26], speed: [0.6, 1.2], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', gravity: 9, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: frost shards flicked off the shaft, stretched by their speed.
    id: 'fl_shards', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.16, 0.22], speed: [1, 1.6], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', gravity: 3, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1 },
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
    // Forming at the hand: an outlined teardrop grows along the firing line, pops past full size, then is thrown.
    id: 'form_outline', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: 0.16, size: 1.25, rotation: 180, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.6, 1.12], [0.8, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'form', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: 0.16, size: 1.0, rotation: 180, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.6, 1.12], [0.8, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // The tip: an outlined teardrop turned point-first (the streak mask's point leads), a spearhead on the shaft.
    id: 'tip_outline', ...head, size: 0.95, rotation: 180,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'tip', ...head, size: 0.76, rotation: 180,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, lightning: thin six-ray jags crackling round the tip, re-rolled every frame.
    id: 'fl_jag', ...head, size: 0.8, rotation: [0, 180],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact flash: a banded star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.5, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.16, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, arcane / holy / lightning: four-point sparkles flicked off the shaft, hanging and shrinking.
    id: 'fl_stars', phase: 'travel', anchor: 'projectile', loop: true, rate: 24, bursts: [], maxParticles: 8,
    lifetime: [0.18, 0.24], speed: [0.4, 0.9], size: [0.16, 0.24], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Hard ring with its outline, snapping out behind the flash.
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
    // A ring snapping in round the hand as the lance forms (shrinks onto it).
    id: 'form_ring_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 1.05, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.6], [1, 0.3]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'form_ring', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 0.98, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.6], [1, 0.3]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/lance',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'travel', start: 0.16, end: 0.5 },
    { name: 'impact', start: 0.5, end: 0.66 },
    { name: 'linger', start: 0.66, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
