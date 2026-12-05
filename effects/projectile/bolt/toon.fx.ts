// projectile/bolt, toon: a fast energy bolt from `from` to `to` (damage intensity). Anticipation: a banded charge pops at
// the hand with a few crackle stars. Travel: a comet head that tapers into a stepped tail of shrinking discs in
// two flat bands (a dark outline stream under a light-to-saturated stream), with crackle stars flicking off it. Impact: a banded star flash with an outline, a hard ring, short sparks. Linger: a few small
// flat puffs. One look, recoloured per element from its taxonomy ramp (lightning, arcane, ice, plus neutral).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small glow on the head. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, grey = false): Record<string, Gradient> => ({
  charge_outline: bandsAt([[0, p[0], 1]]),
  charge: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  crackle: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  glow: bandsAt([[0, p[2], 0.25]]),
  jag_outline: bandsAt([[0, p[0], 1]]),
  jag: bandsAt([[0, p[2], 1]]),
  core_outline: bandsAt([[0, p[0], 1]]),
  // The grey ramp has no saturated mid band: its orb body takes the dark-mid stop so it keeps value on light.
  core: bandsAt([[0, grey ? p[1] : p[2], 1]]),
  core_hot: bandsAt([[0, p[4], 1]]),
  tail_outline: bandsAt([[0, p[0], 1], [0.6, p[0], 0.8]]),
  tail: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.78, p[1], 1]]),
  sparks_trail: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  puffs: bandsAt([[0, p[2], 0.7], [0.45, p[1], 0.6], [0.8, p[1], 0.3]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.9]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.4, p[2], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'neutral')]));
const BASE = ELEMENTS.lightning!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter: soft glow, puffs, disc tail and charge, star crackle and flashes, ring, sparks.
const emitters: Emitter[] = [
  {
    // Small additive glow riding the head: low and about the head's size.
    id: 'glow', phase: 'travel', anchor: 'projectile', ...once(), loop: true, rate: 30, maxParticles: 6,
    lifetime: 0.1, size: 1.0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.7 },
  },
  {
    // Linger: a few small flat puffs where it hit.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.28, 0.38], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.4, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Lightning crackle around the head: thin six-ray jagged bursts, re-rolled every ~frame, small and under the orb (drawn before it).
    id: 'jag_outline', phase: 'travel', anchor: 'projectile', loop: true, rate: 18, bursts: [], maxParticles: 6,
    lifetime: 0.07, speed: 0, size: 1.7, rotation: [0, 180], shape: { type: 'sphere', radius: 0.12 }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'jag', phase: 'travel', anchor: 'projectile', loop: true, rate: 18, bursts: [], maxParticles: 6,
    lifetime: 0.07, speed: 0, size: 1.4, rotation: [0, 180], shape: { type: 'sphere', radius: 0.12 }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Tail, outline band: a stream of discs left behind the head, shrinking to nothing (a stepped, tapered trail).
    id: 'tail_outline', phase: 'travel', anchor: 'projectile', loop: true, rate: 110, bursts: [], maxParticles: 60,
    lifetime: 0.34, speed: 0, size: 0.6, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'tail', phase: 'travel', anchor: 'projectile', loop: true, rate: 110, bursts: [], maxParticles: 60,
    lifetime: 0.3, speed: 0, size: 0.44, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The orb: a hard-ramp disc riding the head (dark outline, saturated body, near-white hot spot), the brightest solid shape in flight.
    id: 'core_outline', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 8,
    lifetime: 0.06, speed: 0, size: 0.78, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'core', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 8,
    lifetime: 0.06, speed: 0, size: 0.6, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'core_hot', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 8,
    lifetime: 0.06, speed: 0, size: 0.3, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Charge at the hand: outline disc then a cream disc, both pop past full size and collapse as the bolt leaves.
    id: 'charge_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.15, size: 0.95, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 1.15], [0.75, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.15, size: 0.74, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 1.15], [0.75, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Crackle: four-point stars flicking off the hand on the charge, and off the bolt as it flies.
    id: 'crackle', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.1, 0.14], speed: [1.5, 2.5], size: [0.16, 0.24], bursts: [{ time: 0.03, count: 5 }], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks_trail', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 10,
    lifetime: [0.14, 0.2], speed: [0.8, 1.6], size: [0.18, 0.28], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact flash: a banded star with an outline, pops past full size, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.12, size: 1.62, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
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
    // Short sparks thrown back off the hit (away from the frame edge), falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.2, 0.32], speed: [2, 3.4], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.6, 1.2, 0], gravity: 8,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'projectile/bolt',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'travel', start: 0.15, end: 0.55 },
    { name: 'impact', start: 0.55, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
