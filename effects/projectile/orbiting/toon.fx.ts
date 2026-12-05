// projectile/orbiting, toon: an orb with two satellites orbiting it, flying from `from` to `to` (damage intensity).
// Seen from the side the orbit is a weave: each half orbit is a local-space particle thrown off the flight line and
// pulled back onto it (one above, one below, swapping every ORBIT/2 s), so the pair crosses at the orb like a double
// helix; each satellite drags two stretched tail copies along its strand and a crescent swoosh spins round the orb,
// so the orbit reads in a single frame.
// Anticipation: an outlined orb pops at the hand with a ring snapping in. Travel: the hard-ramp orb (no ring round it),
// a capsule wake behind it and the weaving satellites with their tails (the upper one in front of the orb, the lower
// one behind it). Impact (its own: the orbit breaks, no star and no ring): the orb pops as a banded disc burst and the
// satellites scatter outward as hot comets with curved ribbon tails, falling. Linger: a few dull puffs. One look, recoloured per element; each element
// also switches on its own flavour layer (fire embers, lightning jags, arcane and holy sparkles, ice shards, dark smoke,
// poison bubbles, water drops), zero alpha for the others.
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small glow on the orb. Numbers are art, tuned by eye on the factory renders; none is a target.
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
  const sat = bandsAt([[0, dark ? p[3] : p[3], 1]]);
  const outline = bandsAt([[0, p[0], 1]]);
  return {
    glow: bandsAt([[0, p[2], 0.22]]),
    puffs: bandsAt([[0, p[1], 0.6], [0.45, p[0], 0.45], [0.8, p[0], 0.25]]),
    fl_smoke: only(el, ['fire', 'dark', 'poison'], dark
      ? bandsAt([[0, p[1], 0.85], [0.45, p[0], 0.7], [0.8, p[0], 0.35]])
      : bandsAt([[0, p[3], 0.85], [0.4, p[2], 0.75], [0.75, p[1], 0.4]])),
    wake_outline: outline,
    wake: bandsAt([[0, p[2], 1]]),
    fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    swirl: bandsAt([[0, dark ? p[2] : p[3], 0.5]]),
    lo_tail_0: bandsAt([[0, p[1], 1]]),
    lo_tail_1: bandsAt([[0, p[2], 1]]),
    lo_outline: outline,
    lo: sat,
    fl_drops: only(el, ['water', 'poison'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
    // Dark inverts the orb: a near-black body inside a light rim.
    orb_outline: bandsAt([[0, dark ? p[3] : p[0], 1]]),
    orb: bandsAt([[0, dark ? p[0] : p[2], 1]]),
    orb_hot: bandsAt([[0, dark ? p[2] : p[4], 1]]),
    hi_tail_0: bandsAt([[0, p[2], 1]]),
    hi_tail_1: bandsAt([[0, p[3], 1]]),
    hi_outline: outline,
    hi: bandsAt([[0, p[4], 1]]),
    fling: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    pop_outline: outline,
    pop: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
    pop_hot: bandsAt([[0, p[4], 1]]),
    charge_outline: outline,
    charge: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    fl_jag: only(el, ['lightning'], bandsAt([[0, p[2], 1], [0.5, p[1], 1]])),
    fl_stars: only(el, ['arcane', 'holy', 'lightning'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    snap_outline: outline,
    snap: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every frame; aimed, so local +X points at `to`. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

// The weave: travel is TRAVEL s of half orbits of HALF s; a half orbit is thrown out at G·HALF/2 and lands back on
// the flight line after HALF s, reaching G·HALF²/8 m off it.
const TRAVEL = 0.5;
const HALF = TRAVEL / 3;
const G = 160;
const V = (G * HALF) / 2;
const halves = { aim: true, loop: false, rate: 0, maxParticles: 2, lifetime: HALF, speed: 0,
  bursts: [0, 1, 2].map((i) => ({ time: i * HALF, count: 1 })), shape: { type: 'point' as const },
  space: 'local' as const, colorOverLifetime: [] };
/** One satellite half orbit, above (+1) or below (-1) the flight line; `lag` m/s slower forward for a strand copy. */
const sat = (side: 1 | -1, lag = 0) => ({ ...halves, phase: 'travel' as const, anchor: 'projectile' as const,
  velocity: [-lag, side * V, 0] as [number, number, number], gravity: side * G });
const swell: [number, number][] = [[0, 0.7], [0.5, 1.1], [1, 0.7]];
/** A ribbon behind a satellite or a comet: fat at the head, a point at the tail. */
const tail = (lifetime: number) => ({ lifetime, width: [[0, 1], [0.5, 0.6], [1, 0.05]] as [number, number][],
  colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 });

// Draw order: batches draw in the order of their first emitter: soft glow, puffs, stretched discs (wake, shards,
// sparks, satellite tails), crescent swirl, round discs (lower satellite, orb, upper satellite, comet ribbons, hot
// pop heart, charge), flash bursts (jags, pop), stars, snap rings.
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
    // Flavour, fire / dark / poison: small puffs shed by the orb (embers, smoke, gas), rising as they shrink.
    id: 'fl_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 10,
    lifetime: [0.18, 0.26], speed: [0.1, 0.3], size: [0.14, 0.22], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Wake: a capsule behind the orb (re-spawned every frame with a slow forward drift; its stretch is its length).
    id: 'wake_outline', ...head, size: 0.34, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.6, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'wake', ...head, size: 0.24, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.55, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: frost shards flicked off the orb, stretched by their speed.
    id: 'fl_shards', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.16, 0.22], speed: [1, 1.6], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', gravity: 3, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Short sparks thrown back off the hit, falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.2, 0.3], speed: [2, 3.2], size: [0.05, 0.07], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.4, 1.2, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Swirl: a crescent swoosh round the orb at a new angle every frame (the orbit's motion read in one frame).
  { id: 'swirl', ...head, size: 1.0, rotation: [0, 360],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 } },
  // Lower satellite (behind the orb): tail copies lagging along its strand (stretched along it), then the satellite.
  { id: 'lo_tail_0', ...sat(-1, 4), size: 0.13, sizeOverLifetime: swell,
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'lo_tail_1', ...sat(-1, 2), size: 0.2, sizeOverLifetime: swell,
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'lo_outline', ...sat(-1), size: 0.34, sizeOverLifetime: swell,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'lo', ...sat(-1), size: 0.25, sizeOverLifetime: swell,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  {
    // Flavour, water / poison: drops flicked off the orb, falling.
    id: 'fl_drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.2, 0.26], speed: [0.6, 1.2], size: [0.07, 0.1], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', gravity: 9, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The orb: outlined hard-ramp disc (outline, saturated body, hot spot).
    id: 'orb_outline', ...head, size: 0.6,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'orb', ...head, size: 0.47,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'orb_hot', ...head, size: 0.22,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Upper satellite (in front of the orb): tail copies lagging along its strand, then the outlined satellite.
  { id: 'hi_tail_0', ...sat(1, 4), size: 0.15, sizeOverLifetime: swell,
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'hi_tail_1', ...sat(1, 2), size: 0.24, sizeOverLifetime: swell,
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'hi_outline', ...sat(1), size: 0.4, sizeOverLifetime: swell,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'hi', ...sat(1), size: 0.3, sizeOverLifetime: swell,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },

  {
    // The orbit breaks: the satellites scatter outward as hot comets, their ribbon tails curving as they fall.
    id: 'fling', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.26, 0.32], speed: [2.6, 3.4], size: 0.11, bursts: [{ time: 0.01, count: 4 }],
    shape: { type: 'circle', radius: 0.1 }, space: 'world', velocity: [-0.6, 1.2, 0], gravity: 7, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]], trail: tail(0.5),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The orb pops: a six-ray burst (outline, body) round a hot disc heart, past full size, gone in ~3 frames.
    id: 'pop_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.13, size: 1.6, rotation: 15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.13, size: 1.3, rotation: 15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.6, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop_hot', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.11, size: 0.5, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Charge at the hand: an outlined cream disc pops past full size and collapses as the orb leaves.
    id: 'charge_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.12, size: 0.8, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 1.15], [0.75, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.12, size: 0.62, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 1.15], [0.75, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, lightning: thin six-ray jags crackling round the orb, re-rolled every frame.
    id: 'fl_jag', ...head, size: 0.95, rotation: [0, 180],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, arcane / holy / lightning: four-point sparkles flicked off the orb, hanging and shrinking.
    id: 'fl_stars', phase: 'travel', anchor: 'projectile', loop: true, rate: 24, bursts: [], maxParticles: 8,
    lifetime: [0.18, 0.24], speed: [0.4, 0.9], size: [0.16, 0.24], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // A ring snapping in round the hand as the orb forms: the orbit closing.
    id: 'snap_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.12, size: 1.1, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.75], [1, 0.6]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'snap', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.12, size: 1.02, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.75], [1, 0.6]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/orbiting',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.05,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.12 },
    { name: 'travel', start: 0.12, end: 0.12 + TRAVEL },
    { name: 'impact', start: 0.12 + TRAVEL, end: 0.78 },
    { name: 'linger', start: 0.78, end: 1.05 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
