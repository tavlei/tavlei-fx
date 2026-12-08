// impact/backstab, realistic (damage, physical): a blade driven into the target's back. Anticipation: a thin pale gleam
// runs down the blade line for a few frames. Peak: a ragged white-hot flash at the back of the target on a darker
// warm backing, a small blackbody burst (procedural burst flipbook), a short ragged smear along the blade line tilted
// toward the spark jet, a white-hot core (the brightest thing on screen), a wide dim warm bloom and a short desaturated
// warm contact light. A dense jet of long metal sparks with a deep amber body (reads on a light ground too) flies out the
// back in two uneven fans, arcs down under gravity and skips on the ground; faceted stone chips (cone meshes with a
// lit-top rock strip, light and shaded faces) arc out and drop. Residue: one dense, turbulent mid-dark dust burst
// blown out the back along the blade line (procedural pre-lit smoke_plume flipbook, noise-eroded as it thins over about
// two seconds), a dark dust-and-blood stain that drops onto the ground under the hit and lingers to the end, and a
// brief heat shimmer. The back of the target is -X: everything thrown leans that way. No rings, no round flash.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling: white-hot, amber, deep orange, dull red-brown (blackbody, damage-tier saturation). */
const HOT = ['#fff6e4', '#f0a040', '#b8501a', '#6a2410'] as const;
/** Procedural pre-lit smoke plume (8x8, white; its brightness picks DUST_RAMP). */
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Procedural volumetric burst atlas (8x8, white; its brightness picks the blackbody ramp). */
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
/** Faceted rock value strip (lit top, shaded foot) for the chip meshes. */
const ROCK = { file: 'textures/procedural/rock_facets.png' } as const;
/** Dust by brightness: dark warm folds, mid grey-brown body, lighter lit tops (mid-dark, below the hit in value). */
const DUST_RAMP = [
  { t: 0, color: '#1e1a17', a: 1 }, { t: 0.4, color: '#322b26', a: 1 }, { t: 0.75, color: '#4a423b', a: 1 }, { t: 1, color: '#62584e', a: 1 },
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
  ...at, id, maxParticles: count + 4, lifetime: life, speed: spread, size: [0.04, 0.06], bursts: [{ time, count }],
  shape: { type: 'sphere', radius: 0.04 }, velocity: v, gravity: 11,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
  colorOverLifetime: g([0, HOT[0], 1], [0.08, HOT[1], 1], [0.4, HOT[2], 1], [0.85, HOT[3], 0.85], [1, HOT[3], 0]),
  sizeOverLifetime: [[0, 1], [1, 0.55]],
  render: { mode: 'stretched', stretch: 0.095, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 1 },
});

/** Chip mesh: a squat four-sided lump, each chip turned at random so it shows different lit and shaded faces. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.12, height: 0.6, segments: 4 };

const emitters: Emitter[] = [
  {
    // Stain: dark dust and blood dropped onto the ground under the hit, ragged and lingering to the end.
    ...one(AT + 0.02), id: 'stain', lifetime: 2.3, size: 1.5, rotation: [0, 360], velocity: [-0.4, -30, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: g([0, '#2a1a14', 0], [0.04, '#2a1a14', 0.75], [0.8, '#2e221c', 0.6], [1, '#2e221c', 0]),
    sizeOverLifetime: [[0, 0.4], [0.08, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -2 },
  },
  {
    // Dust burst: one dense turbulent burst of pre-lit plume blown out the back along the blade line, mid-dark,
    // growing, drifting up and noise-eroding as it thins (overlapping sheets, one mass, never separate puffs).
    ...at, id: 'dust', maxParticles: 11, bursts: [{ time: AT + 0.01, count: 6 }, { time: AT + 0.05, count: 4 }],
    lifetime: [1.5, 2.0], speed: [0.05, 0.3], size: [0.7, 1.0], rotation: [-35, 35],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [-0.5, 0.26, 0], gravity: -0.05,
    colorOverLifetime: g([0, '#ffffff', 0], [0.05, '#ffffff', 0.95], [0.4, '#ffffff', 0.8], [0.75, '#ffffff', 0.4], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.4], [0.25, 0.95], [1, 1.4]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'dustburst', order: -1 },
  },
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
  sparks('sparks_high', 52, [-1.7, 3.6, 0.6], [0.5, 1.5], [0.5, 0.75], AT),
  sparks('sparks_low', 28, [-2.0, 0.6, -0.5], [0.3, 1.3], [0.35, 0.55], AT + 0.015),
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
    // Bloom: the warm light the hit throws around it, wide and dim, two frames.
    ...one(AT), id: 'bloom', lifetime: 0.16, size: 1.5,
    colorOverLifetime: g([0, '#ecd4b4', 0.4], [0.35, '#d8b48c', 0.18], [1, '#a88866', 0]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: 2 },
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
    // Dust burst: the plume atlas, noise-broken; its brightness picks the dust ramp and the noise erodes it as it thins.
    dustburst: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'noise', scale: 2.2, scroll: [0, 0.08], octaves: 3, seed: 5 },
      { node: 'ramp', input: 'luma', gradient: DUST_RAMP },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.6, edgeColor: '#4a423b' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Stain: a soft blob warped and broken by noise into a ragged splash on the ground.
    stain: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.4, scroll: [0, 0] },
      { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 3, seed: 13 },
      { node: 'soft', distance: 0.1 },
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
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#f0dcc0', intensity: [[0, 0], [0.38, 7], [0.65, 2], [1, 0]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 28, seconds: 0.1 }], hitstop: { seconds: 0.05 } },
});
