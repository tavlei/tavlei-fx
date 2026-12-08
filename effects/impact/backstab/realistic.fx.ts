// impact/backstab, realistic (damage, physical): a blade driven into the target's back. Anticipation: a thin pale gleam
// runs down the blade line for a few frames. Peak: a ragged white-hot flash at the back of the target on a darker
// warm backing, a small blackbody burst (procedural burst flipbook) blown out the back, a short ragged smear along
// the blade line tilted toward the spark jet, and a white-hot core, the brightest thing on screen; a brief desaturated
// contact light. Metal sparks jet out the back in two uneven fans and fall under gravity and skip on the ground; a few
// faceted stone chips (cone meshes with a lit-top rock strip, light and shaded faces) arc out and drop. Residue: a
// little lit smoke out of the wound (a top-lit procedural billow flipbook plus a few noise-ramped, eroding wisps with
// lit curls and dark folds), smaller than the hit, that rises and thins out over about two seconds, and a brief heat
// shimmer. The back of the target is -X: everything thrown leans that way. No rings, no round flash.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling: white-hot, amber, deep orange, dull red-brown (blackbody, damage-tier saturation). */
const HOT = ['#fff6e4', '#f6b45e', '#c85a1c', '#7a2a10'] as const;
/** Procedural top-lit smoke billow (8x8, white; its brightness picks SMOKE_RAMP). */
const BILLOW = { file: 'textures/procedural/smoke_billow.png' } as const;
/** Procedural volumetric burst atlas (8x8, white; its brightness picks the blackbody ramp). */
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
/** Faceted rock value strip (lit top, shaded foot) for the chip meshes. */
const ROCK = { file: 'textures/procedural/rock_facets.png' } as const;
/** Smoke by brightness: dark soot in the folds, lighter warm-grey lit tops (desaturated, below the hit in value). */
const SMOKE_RAMP = [
  { t: 0, color: '#2e2926', a: 1 }, { t: 0.35, color: '#3e3732', a: 1 }, { t: 0.6, color: '#574e47', a: 1 },
  { t: 0.85, color: '#73695f', a: 1 }, { t: 1, color: '#857a6f', a: 1 },
];
/** Burst brightness -> blackbody (soot, red-brown, orange, yellow, white). */
const BLACKBODY = [
  { t: 0, color: '#3a2a20', a: 1 }, { t: 0.05, color: '#7a3418', a: 1 }, { t: 0.12, color: '#c85c1c', a: 1 },
  { t: 0.22, color: '#f6a044', a: 1 }, { t: 0.36, color: '#ffd890', a: 1 }, { t: 0.55, color: '#fff4dc', a: 1 },
];
/** Chip tone split by the rock strip's brightness: dark shaded faces, mid stone, pale lit edges. */
const STONE = [
  { t: 0, color: '#2e2620', a: 1 }, { t: 0.4, color: '#54483e', a: 1 }, { t: 0.7, color: '#8a7a6a', a: 1 }, { t: 1, color: '#c4b4a0', a: 1 },
];
/** Time the blade lands (after the anticipation gleam). */
const AT = 0.08;

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const at = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, space: 'world' as const };
const one = (time = AT) => ({ ...at, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });

/** A fan of metal sparks thrown out the back, falling and skipping on the ground. */
const sparks = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], time: number): Emitter => ({
  ...at, id, maxParticles: count + 4, lifetime: life, speed: spread, size: [0.034, 0.052], bursts: [{ time, count }],
  shape: { type: 'sphere', radius: 0.04 }, velocity: v, gravity: 11,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
  colorOverLifetime: g([0, HOT[0], 1], [0.1, HOT[1], 1], [0.45, HOT[2], 0.95], [0.85, HOT[3], 0.7], [1, HOT[3], 0]),
  sizeOverLifetime: [[0, 1], [1, 0.45]],
  render: { mode: 'stretched', stretch: 0.075, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
});

/** A small lit smoke wisp: a soft quad whose noise picks the smoke ramp (lit curls, dark folds) and eats its edge. */
const wisp = (id: string, time: number, count: number, size: [number, number], v: Vec3, life: [number, number], a: number): Emitter => ({
  ...at, id, maxParticles: count + 1, bursts: [{ time: AT + time, count }], speed: [0.05, 0.2],
  shape: { type: 'sphere', radius: 0.08 }, lifetime: life, size, rotation: [0, 360], velocity: v, gravity: -0.15,
  colorOverLifetime: g([0, '#ffffff', 0], [0.08, '#ffffff', a], [0.45, '#ffffff', 0.75 * a], [0.8, '#ffffff', 0.3 * a], [1, '#ffffff', 0]),
  sizeOverLifetime: [[0, 0.45], [0.3, 0.85], [1, 1.2]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke_bits', order: -1 },
});

/** Chip mesh: a squat four-sided lump, each chip turned at random so it shows different lit and shaded faces. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.12, height: 0.6, segments: 4 };

const emitters: Emitter[] = [
  {
    // Smoke: one small top-lit billow out of the wound, rising slowly and thinning; it stays smaller than the hit.
    ...one(AT + 0.03), id: 'smoke', lifetime: 2.1, size: 0.85, rotation: [150, 170], velocity: [-0.15, 0.3, 0],
    colorOverLifetime: g([0, '#ffffff', 0], [0.08, '#ffffff', 0.85], [0.45, '#ffffff', 0.55], [0.8, '#ffffff', 0.2], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.5], [0.3, 0.9], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: BILLOW, blend: 'alpha', intensity: 1, material: 'billow', order: -1 },
  },
  // Wisps: a few small lit smoke tufts torn off the wound, drifting up and back and eroding away at different speeds.
  wisp('wisps', 0.01, 4, [0.3, 0.42], [-0.35, 0.3, 0], [1.2, 1.7], 0.85),
  wisp('wisps_late', 0.08, 3, [0.24, 0.34], [-0.1, 0.42, 0.05], [1.5, 2.0], 0.65),
  {
    // Shimmer: hot air bent over the hit for a few frames (white keeps the scene colour; alpha sets the strength).
    ...one(AT), id: 'shimmer', lifetime: 0.45, size: 1.6, velocity: [-0.1, 0.45, 0],
    colorOverLifetime: g([0, '#ffffff', 0], [0.15, '#ffffff', 0.7], [0.6, '#ffffff', 0.3], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Chips: a few faceted stone bits knocked out the back (hot for a frame), arcing up, falling and skipping once.
    ...at, id: 'chips', maxParticles: 9, bursts: [{ time: AT, count: 7 }],
    lifetime: [0.7, 1.0], speed: [0.5, 1.5], size: [0.06, 0.1], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [-1.4, 2.6, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, P[4], 1], [0.1, '#ffffff', 1], [0.85, '#ffffff', 1], [1, '#ffffff', 0]),
    render: { mode: 'mesh', mesh: CHIP, texture: ROCK, blend: 'alpha', intensity: 1, material: 'stone' },
  },
  {
    // Gleam (anticipation): a thin pale line runs down the blade path and tightens just before the blade lands.
    ...one(0), id: 'gleam', lifetime: AT + 0.01, size: 0.08, velocity: [1.4, -3, 0],
    colorOverLifetime: g([0, P[3], 0], [0.5, P[3], 0.45], [1, P[4], 0.9]),
    sizeOverLifetime: [[0, 0.5], [1, 1]],
    render: { mode: 'stretched', stretch: 0.11, texture: 'soft_circle', blend: 'additive', intensity: 1.3, order: 1 },
  },
  {
    // Backing: darker warm lobes under the flash, so the peak keeps a ragged shape on a light ground.
    ...at, id: 'backing', maxParticles: 5, bursts: [{ time: AT, count: 4 }],
    lifetime: [0.2, 0.26], speed: [0.3, 0.7], size: [1.0, 1.3], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [-0.9, 0.15, 0],
    colorOverLifetime: g([0, '#4a2e1c', 1], [0.5, P[0], 0.9], [1, P[0], 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ragged' },
  },
  {
    // Flash: a few ragged hot blobs bursting out the back of the target, two to three frames.
    ...at, id: 'flash', maxParticles: 5, bursts: [{ time: AT, count: 4 }],
    lifetime: [0.08, 0.13], speed: [0.5, 1.4], size: [0.42, 0.64], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [-1.2, 0.15, 0],
    colorOverLifetime: g([0, P[4], 1], [0.3, HOT[1], 0.9], [0.7, HOT[2], 0.45], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'ragged', order: 1 },
  },
  // Metal sparks out the back: a dense high fan and a shorter low one, not mirrored.
  sparks('sparks_high', 34, [-2.6, 3.4, 0.6], [0.6, 2.0], [0.4, 0.7], AT),
  sparks('sparks_low', 18, [-2.2, 0.2, -0.5], [0.4, 1.4], [0.25, 0.45], AT + 0.015),
  {
    // Burst: a small blackbody burst blown out the back of the wound (procedural burst flipbook), burning out in a few frames.
    ...at, id: 'burst', maxParticles: 3, bursts: [{ time: AT, count: 2 }], speed: [0.2, 0.5],
    shape: { type: 'sphere', radius: 0.03 }, lifetime: [0.16, 0.2], size: [0.4, 0.5], rotation: [0, 360], velocity: [-0.3, 0.15, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.4, '#ffffff', 0.8], [0.75, '#ffffff', 0.35], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.1]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1.2, material: 'burst', order: 1 },
  },
  {
    // Smear rim: a darker torn edge under the blade smear, so it reads on a light ground.
    ...one(AT), id: 'smear_rim', lifetime: 0.12, size: 0.17, velocity: [2.2, -4.6, 0],
    colorOverLifetime: g([0, '#3a2416', 0.9], [0.5, '#2e1e14', 0.6], [1, P[0], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ragged', order: 1 },
  },
  {
    // Smear: a short ragged hot smear along the blade line, tilted toward the spark jet, thinning over a few frames.
    ...one(AT), id: 'smear', lifetime: 0.12, size: 0.08, velocity: [2.2, -4.6, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.35, P[4], 0.85], [0.7, HOT[1], 0.45], [1, HOT[2], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.45]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'additive', intensity: 1.9, material: 'ragged', order: 2 },
  },
  {
    // Core: the white-hot contact point, the brightest thing in the peak frame.
    ...one(AT), id: 'core', lifetime: 0.11, size: 0.3,
    colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.75], [1, P[3], 0]),
    sizeOverLifetime: [[0, 1], [0.4, 0.85], [1, 0.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
];

export default defineEffect({
  id: 'impact/backstab',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
  materials: {
    // Billow: the top-lit smoke atlas, frame-blended, its brightness picking the smoke ramp (lit top, dark base).
    billow: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SMOKE_RAMP }, { node: 'soft', distance: 0.5 }] },
    // Smoke bits: warped soft quads; the ramp reads the noise (lit curls and dark folds), the same noise eats the edges.
    smoke_bits: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.0, scroll: [0.04, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0.02, 0.05], octaves: 2, seed: 7 },
      { node: 'ramp', input: 'mask', gradient: SMOKE_RAMP },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.35, edgeColor: '#574e47' },
      { node: 'soft', distance: 0.5 },
    ] },
    // Burst: the fire atlas's brightness picks the blackbody ramp.
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    // Stone: the rock strip's brightness picks the chip tones (lit faces, shaded faces).
    stone: { nodes: [{ node: 'ramp', input: 'luma', gradient: STONE }] },
    // Ragged: warped uvs break a round sprite into an uneven blob.
    ragged: { nodes: [{ node: 'distortion', strength: 0.14, scale: 1.3, scroll: [0.02, 0.1] }, { node: 'soft', distance: 0.3 }] },
    heat_haze: {
      nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }],
    },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#f0e2d0', intensity: [[0, 0], [0.38, 4.5], [0.6, 1.2], [1, 0]], range: 3 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 28, seconds: 0.1 }], hitstop: { seconds: 0.05 } },
});
