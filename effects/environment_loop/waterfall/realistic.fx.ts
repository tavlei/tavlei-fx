// environment_loop/waterfall, realistic (water; idle): a small waterfall pouring off a ledge at the placement point to
// a pool about 1 m below (the rig plays loops at y 1; the ground is y 0). The falling water is a sheet of streaks in
// three depths, all accelerating under gravity so they stretch as they fall and die where they hit the pool: a deep
// slate-blue back, a mid blue-grey body and thin near-white glints running down the front; a pale lip where the water
// rolls over the ledge. At the plunge, white water churns up where the sheet lands (soft blobs
// broken up by scrolling noise erosion; the library's water_splash clip reads as stacked crown icons at this size); spray droplets jump out, arc and
// skip once; a faint, softly warped mist rolls up off the plunge and drifts away; foam flecks crawl outward on a dark, noise-edged
// pool. A faint cool light shimmers on the surroundings. Idle tier: small, low saturation.
// Ground layers drop to the ground hidden in a blink and show once they land; the rising ones bounce off it (the
// bounce sets their rise speed). Loop: steady rates whose count per loop period is a whole number; the intro prewarms
// every layer (falling water at three speeds, so frame 1 already shows the full fall), so frame 1 and frame 12 match.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** taxonomy/element.yaml water ramp, dark to light: #08224a #1650b0 #2f8fe6 #8ed0f7 #eefaff, washed toward grey
 * (real water takes its colour from what it reflects; idle tier keeps it low). */
const DEEP = '#26445f';
const BODY = '#4d7598';
const GLINT = '#dcecf6';

const INTRO = 0.5;
const LOOP_END = 4.5;
const END = 5.1;
const PERIOD = LOOP_END - INTRO;
const STEP = 0.02;

/** Hidden drop to the ground: spawn speed (m/s) down; 1 m takes ~0.022 s. */
const SINK = 45;
const SINK_V: [number, number, number] = [0, -SINK, 0];
const HIDDEN_S = 0.04;
/** Bounce off the ground that turns the drop into a rise of `up` m/s. */
const rise = (up: number, dampen: number) => ({ plane: 'ground' as const, bounce: up / (SINK * (1 - dampen)), dampen, lifetimeLoss: 0 });
const stay = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 };
/** A gradient whose keys play after the hidden drop. `life` is the shortest lifetime. */
const landed = (life: number, keys: [t: number, color: string, a: number][]): Gradient => {
  const h = Math.min(0.2, Math.ceil((HIDDEN_S / life) * 1000) / 1000);
  return g([0, keys[0]![1], 0], [h, keys[0]![1], 0], ...keys.map(([t, c, a]): [number, string, number] => [h + 0.001 + t * (1 - h - 0.001), c, a]));
};

/** A loop layer with its intro copy (beside its own prewarm) and outro copy (keeps the loop rate). */
const steady = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false },
  e,
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false },
];
/** A held layer (one particle per phase, handed over at the wrap). */
const held = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false, lifetime: INTRO + STEP },
  { ...e, phase: 'loop', loop: true, lifetime: PERIOD + STEP },
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] },
];

// The falling sheet: streaks born along the lip, accelerating down, dying where they hit the pool.
const FALL = { velocity: [0, -0.7, 0] as [number, number, number], gravity: 9.8, collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 } };
const LIP = { type: 'cone' as const, angle: 0, radius: 0.36 };
const sheet = (id: string, o: Pick<Emitter, 'rate' | 'size' | 'maxParticles' | 'colorOverLifetime'> & { stretch: number; order?: number }): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: o.maxParticles, rate: o.rate, bursts: [],
  lifetime: [0.6, 0.7], speed: 0, size: o.size, shape: LIP, space: 'world', ...FALL,
  colorOverLifetime: o.colorOverLifetime,
  render: { mode: 'stretched', stretch: o.stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, ...(o.order !== undefined ? { order: o.order } : {}) },
});
const back = sheet('back', { rate: 110, maxParticles: 90, size: [0.2, 0.24], stretch: 0.2, colorOverLifetime: g([0, DEEP, 0], [0.14, DEEP, 0.7], [1, DEEP, 0.75]) });
const body = sheet('body', { rate: 130, maxParticles: 100, size: [0.1, 0.13], stretch: 0.22, colorOverLifetime: g([0, BODY, 0], [0.06, BODY, 0.7], [0.5, '#5c84a6', 0.65], [1, '#6a90b0', 0.55]) });
const glints = sheet('glints', { rate: 70, maxParticles: 60, size: [0.022, 0.03], stretch: 0.3, order: 1, colorOverLifetime: g([0, GLINT, 0], [0.08, GLINT, 0.85], [0.6, '#c4dcec', 0.75], [1, '#a8c6dc', 0.5]) });
/** Prewarm: the same streaks thrown at three speeds at t 0, so the fall is already full at frame 1. */
const sheetPre = (e: Emitter, n: number): Emitter[] =>
  ([[-1.2, 'a'], [-2.6, 'b'], [-3.8, 'c']] as const).map(([vy, k]) => ({
    ...e, id: `${e.id}_pre_${k}`, phase: 'intro' as const, loop: false, rate: 0, bursts: [{ time: 0, count: n }], velocity: [0, vy, 0] as [number, number, number],
    colorOverLifetime: g([0, e.colorOverLifetime[1]!.color, e.colorOverLifetime[1]!.a], [1, e.colorOverLifetime.at(-1)!.color, e.colorOverLifetime.at(-1)!.a]),
  }));

// The lip: where the water rolls over the ledge, a pale smooth band.
const lip: Emitter = {
  id: 'lip', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, rate: 30, bursts: [],
  lifetime: [0.25, 0.3], speed: 0, size: [0.12, 0.16], shape: { type: 'cone', angle: 0, radius: 0.32 }, space: 'world',
  velocity: [0, -0.35, 0], colorOverLifetime: g([0, '#9ebcd2', 0], [0.3, '#a8c4d8', 0.55], [1, '#7a9cb8', 0]),
  render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
};

// The pool: a dark, noise-edged water surface under the plunge (held).
const pool: Emitter = {
  id: 'pool', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD, speed: 0, size: 1.8, rotation: 20, shape: { type: 'point' }, space: 'world', velocity: SINK_V, collision: stay,
  colorOverLifetime: g([0, '#122a40', 0], [0.008, '#122a40', 0], [0.01, '#122a40', 0.55], [1, '#122a40', 0.55]),
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'pool', order: -3 },
};

// Foam flecks: pale foam spreading outward on the pool, thinning.
const FOAM_LIFE: [number, number] = [1.6, 2];
const foam: Emitter = {
  id: 'foam', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40, rate: 16, bursts: [],
  lifetime: FOAM_LIFE, speed: [0.4, 0.9], size: [0.09, 0.15], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
  velocity: SINK_V, collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 },
  colorOverLifetime: landed(FOAM_LIFE[0], [[0, '#d8e8f2', 0.7], [0.5, '#a8c2d6', 0.4], [1, '#8aa8c0', 0]]),
  sizeOverLifetime: [[0, 0.6], [1, 1.6]],
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'foam', order: -2 },
};
const foamPre: Emitter = { ...foam, id: 'foam_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 18 }], lifetime: [0.4, 2], speed: [0.8, 2.2], colorOverLifetime: landed(0.4, [[0, '#c4d8e6', 0.5], [1, '#8aa8c0', 0]]) };

// Splashes: generated water splashes bursting where the sheet lands (dropped to the ground hidden, then played).
const SPLASH_LIFE: [number, number] = [0.5, 0.7];
const splash: Emitter = {
  id: 'splash', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, rate: 28, bursts: [],
  lifetime: SPLASH_LIFE, speed: [0, 0.3], size: [0.24, 0.32], rotation: [0, 360], shape: { type: 'cone', angle: 0, radius: 0.3 }, space: 'world',
  velocity: SINK_V, collision: rise(0.75, 0.3), gravity: 1.2,
  colorOverLifetime: landed(SPLASH_LIFE[0], [[0, '#eef6fa', 0.9], [0.4, '#d0e2ee', 0.7], [1, '#a8c4d8', 0]]),
  sizeOverLifetime: [[0, 0.55], [1, 1.5]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'churn', order: 2 },
};
const splashPre: Emitter = { ...splash, id: 'splash_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], lifetime: [0.2, 0.6], colorOverLifetime: landed(0.2, [[0, '#d0e2ee', 0.7], [1, '#a8c4d8', 0]]) };

// Spray: droplets thrown out of the plunge, arcing and skipping once.
const SPRAY_LIFE: [number, number] = [0.7, 0.9];
const spray: Emitter = {
  id: 'spray', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, rate: 20, bursts: [],
  lifetime: SPRAY_LIFE, speed: [0.6, 1.5], size: [0.018, 0.026], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
  velocity: SINK_V, gravity: 9.8, collision: { plane: 'ground', bounce: 0.05, dampen: 0, lifetimeLoss: 0 },
  colorOverLifetime: landed(SPRAY_LIFE[0], [[0, '#e4f0f8', 0.95], [0.7, '#8eacc4', 0.8], [1, '#6a8aa6', 0]]),
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 2 },
};

// Mist: pale spray-mist rolling up off the plunge and drifting away, the longest-lived layer.
const MIST_LIFE: [number, number] = [2.2, 2.8];
const mist: Emitter = {
  id: 'mist', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, rate: 5, bursts: [],
  lifetime: MIST_LIFE, speed: [0.1, 0.3], size: [0.45, 0.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
  velocity: SINK_V, collision: rise(0.5, 0.4), noise: { strength: 0.15, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: landed(MIST_LIFE[0], [[0, '#d4e2ec', 0.02], [0.25, '#d4e2ec', 0.1], [0.6, '#c4d6e2', 0.06], [1, '#c4d6e2', 0]]),
  sizeOverLifetime: [[0, 0.5], [1, 1.8]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
const mistPre: Emitter = {
  ...mist, id: 'mist_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 3 }], lifetime: [1.2, 2.2],
  velocity: [0, 0.6, 0], collision: undefined, shape: { type: 'sphere', radius: 0.35 },
  colorOverLifetime: g([0, '#d4e2ec', 0.08], [0.6, '#c4d6e2', 0.06], [1, '#c4d6e2', 0]), sizeOverLifetime: [[0, 1], [1, 1.6]],
};

const emitters: Emitter[] = [
  ...held(pool),
  foamPre,
  ...steady(foam),
  mistPre,
  ...steady(mist),
  ...sheetPre(back, 14),
  ...steady(back),
  ...sheetPre(body, 18),
  ...steady(body),
  ...sheetPre(glints, 12),
  ...steady(glints),
  ...steady(lip),
  splashPre,
  ...steady(splash),
  ...steady(spray),
];

/** Cool light shimmering off the falling water; same value at both ends of the loop. */
const shimmer: [number, number][] = [[0, 0.6], [0.13, 0.72], [0.27, 0.55], [0.41, 0.7], [0.56, 0.58], [0.7, 0.74], [0.85, 0.56], [1, 0.6]];

export default defineEffect({
  id: 'environment_loop/waterfall',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 11,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  materials: {
    // Splashes and mist: the clip's brightness picks a cool water ramp; depth-faded where they meet the pool.
    // White water: soft blobs eroded by scrolling noise into broken, churning foam (smooth erosion, no blocks).
    churn: {
      nodes: [
        { node: 'distortion', strength: 0.15, scale: 2, scroll: [0, 0.4] },
        { node: 'noise', scale: 3, scroll: [0, 0.6], octaves: 3, seed: 3 },
        { node: 'dissolve', from: 0.05, to: 0.55, edge: 0.3, edgeColor: '#d4e4ee' },
        { node: 'soft', distance: 0.2 },
      ],
    },
    // Mist: softly warped haze, depth-faded where it lies on the pool.
    mist: { nodes: [{ node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0.03, 0.06] }, { node: 'soft', distance: 0.4 }] },
    // Pool and foam: noise-eroded edges, so the pool reads as an uneven water surface and the foam as broken flecks.
    pool: {
      nodes: [
        { node: 'noise', scale: 2.5, scroll: [0.02, 0.01], octaves: 3, seed: 6 },
        { node: 'dissolve', from: 0.3, to: 0.3, edge: 0.2, edgeColor: '#2a4a66' },
      ],
    },
    foam: {
      nodes: [
        { node: 'noise', scale: 6, scroll: [0, 0], octaves: 2, seed: 2 },
        { node: 'dissolve', from: 0.2, to: 0.75, edge: 0.15, edgeColor: '#b4cadb' },
      ],
    },
  },
  emitters,
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: '#c4dcec', intensity: [[0, 0.6], [1, 0.6]], range: 3 },
    { id: 'shimmer', anchor: 'source', phase: 'loop', color: '#c4dcec', intensity: shimmer, range: 3 },
    { id: 'rest', anchor: 'source', phase: 'outro', color: '#c4dcec', intensity: [[0, 0.6], [1, 0.6]], range: 3 },
  ],
});
