// impact/backstab, realistic (damage, physical): a blade driven into the target's back. Anticipation: a thin pale gleam
// runs down the blade line for a few frames. Peak: a ragged white-hot flash at the back of the target on a darker
// warm backing, cut by one thin vertical streak (the blade line) that is longest downward, and a white-hot core, the
// brightest thing on screen. Metal sparks jet out the back in two uneven fans (one high, one low) and fall under
// gravity and skip on the ground; a few faceted chips tumble out and drop. Residue: a dark, uneven puff out of the
// wound (generated smoke flipbook over warped dark bodies at different sizes and times) that rises, widens and thins
// out over two seconds, with a brief heat shimmer over the hit. The back of the target is -X: everything thrown leans
// that way. No rings, no round flash. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling: white-hot, amber, deep orange, dull red-brown (blackbody, damage-tier saturation). */
const HOT = ['#fff6e4', '#f6b45e', '#c85a1c', '#7a2a10'] as const;
/** Dark puff: warm charcoal greys, well below the flash in value. */
const SMOKE = ['#26201c', '#3a322c', '#5a5048', '#8a7e72'] as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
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

/** One lump of the dark puff: a warped dark body with the flipbook billows over it, both moving together. */
const puff = (id: string, time: number, size: number, v: Vec3, life: number, a: number, rot: number): Emitter[] => {
  const motion = {
    ...at, speed: 0, maxParticles: 1, bursts: [{ time: AT + time, count: 1 }], shape: { type: 'point' as const },
    lifetime: life, rotation: rot, velocity: v, gravity: -0.12,
    sizeOverLifetime: [[0, 0.35], [0.15, 0.75], [0.5, 1.05], [1, 1.35]] as [number, number][],
  };
  return [
    {
      ...motion, id: `${id}_body`, size: size * 1.25,
      colorOverLifetime: g([0, SMOKE[2], 0], [0.06, SMOKE[1], 0.85 * a], [0.3, SMOKE[0], 0.7 * a], [0.65, SMOKE[1], 0.3 * a], [1, SMOKE[2], 0]),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
    },
    {
      ...motion, id, size,
      colorOverLifetime: g([0, SMOKE[3], 0], [0.06, SMOKE[3], 0.6 * a], [0.35, SMOKE[2], 0.42 * a], [0.6, SMOKE[2], 0.14 * a], [0.85, SMOKE[2], 0]),
      textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
      render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'smoke' },
    },
  ];
};

/** Chip mesh: a small three-sided pyramid, so each chip shows hard facets as it tumbles. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 };

const emitters: Emitter[] = [
  // Dark puff out of the wound: uneven lumps at different sizes, times and drifts, rising and thinning (back to front).
  ...puff('puff_big', 0.0, 1.0, [-0.2, 0.36, 0], 2.3, 1, 20),
  ...puff('puff_low', 0.02, 0.72, [-0.42, 0.1, 0.05], 1.8, 0.9, -40),
  ...puff('puff_high', 0.05, 0.56, [0.02, 0.55, -0.05], 2.0, 0.8, 75),
  ...puff('puff_front', 0.03, 0.48, [0.3, 0.24, 0.1], 1.5, 0.7, 140),
  {
    // Shimmer: hot air bent over the hit for a few frames (white keeps the scene colour; alpha sets the strength).
    ...one(AT), id: 'shimmer', lifetime: 0.45, size: 1.6, velocity: [-0.1, 0.45, 0],
    colorOverLifetime: g([0, '#ffffff', 0], [0.15, '#ffffff', 0.7], [0.6, '#ffffff', 0.3], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Chips: a few faceted bits knocked out the back, arcing up and dropping to the ground.
    ...at, id: 'chips', maxParticles: 9, bursts: [{ time: AT, count: 7 }],
    lifetime: [0.8, 1.1], speed: [0.5, 1.5], size: [0.08, 0.13], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [-1.4, 2.6, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    colorOverLifetime: g([0, P[3], 1], [0.1, P[1], 1], [0.85, P[1], 1], [1, P[1], 0]),
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Gleam (anticipation): a thin pale line runs down the blade path and tightens just before the blade lands.
    ...one(0), id: 'gleam', lifetime: AT + 0.01, size: 0.1, velocity: [0, -5, 0],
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
    // Streak rim: a thin darker line under the blade streak, so it reads on a light ground.
    ...one(AT), id: 'streak_rim', lifetime: 0.14, size: 0.2, velocity: [0.08, -10, 0],
    colorOverLifetime: g([0, '#3a2416', 1], [0.5, '#2e1e14', 0.7], [1, P[0], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.13, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Streak: the thin vertical hot line of the blade, longest downward, thinning out over a few frames.
    ...one(AT), id: 'streak', lifetime: 0.14, size: 0.06, velocity: [0.08, -10, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.35, P[4], 0.9], [0.7, HOT[1], 0.5], [1, HOT[2], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.35]],
    render: { mode: 'stretched', stretch: 0.13, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
  {
    // Streak tip: the short upper half of the line, so the cut passes through the flash rather than hanging below it.
    ...one(AT), id: 'streak_up', lifetime: 0.1, size: 0.055, velocity: [-0.05, 5, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.4, P[4], 0.8], [1, HOT[1], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.13, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 2 },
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
    // Cloud: a soft blob warped by noise into a ragged lump that widens and thins (never a clean puff).
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 1.1, scroll: [0.03, 0.06] },
      { node: 'noise', scale: 0.8, scroll: [0.02, 0.05], octaves: 3, seed: 5 },
      { node: 'soft', distance: 0.3 },
    ] },
    // Smoke: the generated puff flipbook, frame-blended, its brightness mapped onto the gradient.
    smoke: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.4 }] },
    // Ragged: warped uvs break a round sprite into an uneven blob.
    ragged: { nodes: [{ node: 'distortion', strength: 0.14, scale: 1.3, scroll: [0.02, 0.1] }, { node: 'soft', distance: 0.3 }] },
    heat_haze: {
      nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }],
    },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 0], [0.4, 4], [0.7, 1.2], [1, 0]], range: 3 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 28, seconds: 0.1 }], hitstop: { seconds: 0.05 } },
});
