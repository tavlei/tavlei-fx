// projectile/disc, toon: a spinning saw disc thrown flat from `from` to `to` (damage intensity). Anticipation: the
// disc spins up at the hand: a thick ring snaps in onto it. Travel: a flat saw blade tilted toward the camera (so it
// reads as a disc, an ellipse, not a ball): a notched rim of saw teeth re-rolled at a new angle every frame (spin),
// an outlined body with sweep marks, the hot value in the centre and dark only on the rim; a short tapered two-band
// ribbon wake behind it and crescent slivers shed into the air. Impact (its own: a cut, no ring): a crescent slash
// under an X-turned star flash (both outlined), a fan of spinning blade chips flung back and short sparks. Linger: a
// few flat puffs. One look, recoloured per element; each element also switches on its own flavour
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
    puffs: bandsAt([[0, p[1], 0.6], [0.45, p[0], 0.45], [0.8, p[0], 0.25]]),
    fl_smoke: only(el, ['fire', 'dark', 'poison'], dark
      ? bandsAt([[0, p[1], 0.85], [0.45, p[0], 0.7], [0.8, p[0], 0.35]])
      : bandsAt([[0, p[3], 0.85], [0.4, p[2], 0.75], [0.75, p[1], 0.4]])),
    wake_outline: bandsAt([[0, p[0], 1]]),
    wake: bandsAt([[0, p[2], 1]]),
    fl_drops: only(el, ['water', 'poison'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
    fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    sparks: lit ? bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    // Dark inverts the blade: a near-black body inside light teeth and rim.
    teeth: bandsAt([[0, dark ? p[3] : p[2], 1]]),
    blade_outline: bandsAt([[0, dark ? p[3] : p[0], 1]]),
    blade: bandsAt([[0, dark ? p[0] : p[2], 1]]),
    sweep: bandsAt([[0, dark ? p[1] : p[3], 1]]),
    hub: bandsAt([[0, dark ? p[2] : p[4], 1]]),
    chips: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    slivers: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    cut_outline: bandsAt([[0, p[0], 1]]),
    cut: lit ? bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    cut2_outline: bandsAt([[0, p[0], 1]]),
    cut2: lit ? bandsAt([[0, p[3], 1], [0.25, p[2], 1]]) : bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    fl_jag: only(el, ['lightning'], bandsAt([[0, p[2], 1], [0.5, p[1], 1]])),
    fl_stars: only(el, ['arcane', 'holy', 'lightning'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    spinup_outline: bandsAt([[0, p[0], 1]]),
    spinup: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const TRAVEL = 0.4;
/** The blade lies flat and is tilted 60 degrees toward the camera: a quad mesh turned about X (an ellipse half as tall
 * as wide), spun to a new angle about its own normal every frame (Euler XYZ applies Z first). */
const flat = (spin: boolean) => ({ rotation3d: [-60, 0, spin ? [0, 360] : 0] as [number | [number, number], number, number | [number, number]] });
/** Wake ribbon: one particle riding the head for the flight; fat at the disc, a point at the tail. */
const ribbon = { phase: 'travel' as const, anchor: 'projectile' as const, loop: false, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: TRAVEL - 0.05, speed: 0,
  shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const tail = (lifetime: number) => ({ lifetime, width: [[0, 1], [0.4, 0.65], [1, 0.05]] as [number, number][],
  colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 });
/** Riding the head, re-spawned every frame; aimed, so local +X points at `to`. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

// Draw order: batches draw in the order of their first emitter: soft glow, puffs, wake ribbons, stretched discs (drops,
// shards, sparks), crescents (slivers, cut, chips), flash jags, stars, spin-up rings; then the flat blade meshes by
// order 1-5 (teeth, rim, body, sweep, hub) over all of them.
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
    // Wake: a short tapered ribbon (outline under body) behind the disc.
    id: 'wake_outline', ...ribbon, size: 0.34, trail: tail(0.8),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'wake', ...ribbon, size: 0.24, trail: tail(0.74),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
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
    // The saw: notched teeth (a six-ray mask) spun to a new angle every frame, out past the rim.
    id: 'teeth', ...head, size: 1.0, ...flat(true),
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'flash', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  },
  {
    // The body over the teeth: outline rim, saturated body, sweep marks spun with the blade, hot centre.
    id: 'blade_outline', ...head, size: 0.66, ...flat(false),
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 2 },
  },
  {
    id: 'blade', ...head, size: 0.54, ...flat(false),
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 3 },
  },
  {
    id: 'sweep', ...head, size: 0.44, ...flat(true),
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'crescent', blend: 'alpha', intensity: 1, cull: 'none', order: 4 },
  },
  {
    id: 'hub', ...head, size: 0.2, ...flat(false),
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 5 },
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
    // Blade chips: small crescents flung back and up off the cut, spinning (a new angle each), falling.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.24, 0.32], speed: [1.6, 2.6], size: [0.2, 0.28], bursts: [{ time: 0.01, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.2, 1.6, 0], gravity: 8, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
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
    { name: 'travel', start: 0.14, end: 0.14 + TRAVEL },
    { name: 'impact', start: 0.14 + TRAVEL, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
