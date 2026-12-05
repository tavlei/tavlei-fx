// muzzle/magic, toon: the firing flash of a spell at the hand (basic intensity), pointing at `to`. A six-ray flash burst
// with a dark outline pops for ~2 frames; a fan of five banded flame petals shoots forward; a flat ring is blown forward off the hand;
// four-point sparkles spray forward and hang; two small flat puffs drift up last. Short, so it hands over to the
// projectile. One look, recoloured per element from its taxonomy ramp (arcane, fire, lightning, ice, plus neutral).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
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

const look = (p: Palette): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.35 }, { t: 1, color: p[1], a: 0 }],
  puffs: bandsAt([[0, p[3], 0.75], [0.4, p[2], 0.6], [0.8, p[2], 0.3]]),
  ring_outline: bandsAt([[0, p[1], 1], [0.4, p[1], 0.9], [0.65, p[1], 0.75], [0.85, p[1], 0.5]]),
  ring: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.65, p[2], 0.8], [0.85, p[2], 0.5]]),
  lances_outline: bandsAt([[0, p[1], 1]]),
  lances: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  cone_outline: bandsAt([[0, p[0], 1]]),
  cone: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  core_outline: bandsAt([[0, p[1], 1]]),
  core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  sparkles: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.arcane!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter: glow, puffs, ring meshes, stretched disc petals, flash bursts, core disc, star sparkles.
const emitters: Emitter[] = [
  {
    // Low glow at the hand: additive, one beat, about the flash's core size.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 1.1, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  {
    // Two small flat puffs drifting forward and up: the last thing left.
    id: 'puffs', phase: 'dissipation', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.36, 0.42], speed: 0, size: [0.32, 0.42], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [0.8, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // A hard ring blown forward off the hand, facing the camera (a flat one on the firing line is edge-on), with an
    // outline ring under it.
    id: 'ring_outline', phase: 'impact', ...at, ...once(0.01),
    lifetime: 0.3, size: 1.5, velocity: [2.2, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 0.8], [1, 1.5]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', ...at, ...once(0.01),
    lifetime: 0.3, size: 1.35, velocity: [2.2, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 0.8], [1, 1.5]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Petals: a fan of hard discs shot forward, stretched by speed into flame petals, with outline petals under them.
    id: 'lances_outline', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.18, 0.24], speed: [1.2, 2], size: [0.52, 0.6], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [4.5, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.3, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'lances', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.18, 0.24], speed: [1.2, 2], size: [0.38, 0.46], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [4.5, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.3, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Forward flame cone: a teardrop along the firing line (round head leads, tail points back at the hand), outlined,
    // pops forward and is gone in ~3 frames. This is the muzzle's direction.
    id: 'cone_outline', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.14, size: 2.45, speed: 0, velocity: [1.2, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cone', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.14, size: 2.3, speed: 0, velocity: [1.2, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash burst: six rays (the long pair on the firing line), outlined, pops past full size and is gone in ~2 frames.
    id: 'flash_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.1, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 0.85, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'core_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 0.7, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.5, 0.95], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core at the hand: cream, outlined so it holds on light.
    id: 'core', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 0.5, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.5, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparkles sprayed forward in a cone, popping, drifting and shrinking away.
    id: 'sparkles', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.22, 0.34], speed: [0.6, 1.2], size: [0.34, 0.46], bursts: [{ time: 0.01, count: 6 }], rotation: [-25, 25],
    shape: { type: 'sphere', radius: 0.1 }, space: 'local', velocity: [2.4, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.45, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/magic',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
