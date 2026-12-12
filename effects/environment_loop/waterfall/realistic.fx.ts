// environment_loop/waterfall, realistic (water; idle): a small waterfall pouring off a ledge at the placement point to
// a pool about 1 m below (the rig plays loops at y 1; the ground is y 0). The sheet of water is one tall alpha-blended
// strip (procedural textures/procedural/waterfall_body.png: a rounded glossy lip, then streaks, bright highlights
// beside darker troughs, with noise-eroded sides, ribbons torn off each side, and darker edges where the water thins)
// over a deeper blue copy behind it, both softly warped by a distortion scrolling down the fall; over it separate
// ribbons of water (procedural waterfall_ribbon.png, teardrop heads) and thin bright threads pour off the lip and
// accelerate down under gravity, so the streaks visibly flow and change every frame and carry the brightest values.
// At the plunge a low band of small, dim white water churns (generated smoke-puff clips kept white, their brightness
// mapped onto a cool foam ramp); white water is thrown up in short arcs; spray droplets jump out and skip once; a
// faint mist spreads sideways and up off the plunge; foam flecks crawl outward on a dark, noise-edged pool. A faint
// cool light shimmers on the surroundings. The water's dark blue edges keep it readable on a light ground. Idle tier:
// small, low saturation. Ground layers drop to the ground hidden in a blink and show once they land; the rising ones
// bounce off it (the bounce sets their rise speed). Loop: steady rates whose count per loop period is a whole number;
// held layers hand one particle over at the wrap; every layer is prewarmed in the intro (the base layers with a quick
// hidden drop, so foam and splash show from the first frame), so frame 1 and frame 12 match.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** taxonomy/element.yaml water ramp, dark to light: #08224a #1650b0 #2f8fe6 #8ed0f7 #eefaff, washed toward grey
 * (real water takes its colour from what it reflects; idle tier keeps it low). */
const DEEP = '#10456b';
const BODY = '#76c5e1';
const GLINT = '#dcecf6';
/** Foam ramp for the white water, dark to light (a luma ramp over the white splash clip). */
const FOAM_RAMP: Gradient = g([0, '#3e5c78', 1], [0.45, '#7e9cb4', 1], [0.8, '#aec6d8', 1], [1, '#c8dae6', 1]);

const INTRO = 0.5;
const LOOP_END = 4.5;
const END = 5.1;
const PERIOD = LOOP_END - INTRO;
const STEP = 0.02;

/** Hidden drop to the ground: spawn speed (m/s) down; 1 m takes ~0.022 s. */
const SINK = 45;
const SINK_V: [number, number, number] = [0, -SINK, 0];
const HIDDEN_S = 0.04;
// For the fixed one-metre drop, two full simulation steps put the pool just above the ground.
// The ground check arrests the particle before it would cross the plane.
const POOL_V: [number, number, number] = [0, -29.5, 0];
/** Bounce off the ground that turns the drop into a rise of `up` m/s. */
const rise = (up: number, dampen: number) => ({ plane: 'ground' as const, bounce: up / (SINK * (1 - dampen)), dampen, lifetimeLoss: 0 });
/**
 * Slow hidden drop for layers spawned from a sphere: the ground check stops a particle one step short of the ground,
 * so the fast drop leaves it anywhere up to SINK / 60 m high; at SLOW m/s it lands within ~7 cm of the water.
 */
const SLOW = 4;
const SLOW_V: [number, number, number] = [0, -SLOW, 0];
const SLOW_HIDDEN_S = 0.36;
/** A quicker hidden drop for the prewarm copies of sphere-spawned base layers: they show by ~0.13 s (the first rig
 * frame is at ~0.21 s), landing within ~20 cm of the water. */
const MID = 12;
const MID_V: [number, number, number] = [0, -MID, 0];
const MID_HIDDEN_S = 0.13;
const slowRise = (up: number, dampen: number, impact = SLOW) => ({ plane: 'ground' as const, bounce: up / (impact * (1 - dampen)), dampen, lifetimeLoss: 0 });
const stay = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 };
/** A gradient whose keys play after the hidden drop. `life` is the shortest lifetime. */
const landed = (life: number, keys: [t: number, color: string, a: number][], hidden = HIDDEN_S, cap = 0.2): Gradient => {
  const h = Math.min(cap, Math.ceil((hidden / life) * 1000) / 1000);
  return g([0, keys[0]![1], 0], [h, keys[0]![1], 0], ...keys.map(([t, c, a]): [number, string, number] => [h + 0.001 + t * (1 - h - 0.001), c, a]));
};

/** A loop layer with its intro copy (beside its own prewarm) and outro copy (keeps the loop rate). */
const steady = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false },
  e,
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false },
];
/** A held layer (one particle per phase, handed over at the wrap). */
// A pool replacement is invisible until it has fallen to ground level.
const held = (e: Emitter, overlap = STEP): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false, lifetime: INTRO + overlap },
  { ...e, phase: 'loop', loop: true, lifetime: PERIOD + overlap },
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] },
];

// The sheet: one tall strip hanging from the lip. A stretched particle trails back from its head, so it sits at the
// lip with a tiny upward drift (the head, the texture's lip end, at the top) and its length (size + speed x stretch)
// reaches down into the pool.
const SHEET_TEX = { file: 'textures/procedural/waterfall_body.png' } as const;
const strip = (id: string, width: number, color: string, a: number, order: number, material: string): Emitter => ({
  id, anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD, speed: 0, size: width, shape: { type: 'point' }, space: 'world', velocity: [0, 0.002, 0],
  colorOverLifetime: g([0, color, a], [1, color, a]),
  render: { mode: 'stretched', stretch: 1.05 / 0.002 - width / 0.002, texture: SHEET_TEX, blend: 'alpha', intensity: 1, material, order },
});
const sheetBack = strip('sheet_back', 1.04, DEEP, 0.86, -1, 'sheet_back');
const sheet = strip('sheet', 0.88, BODY, 0.96, 0, 'sheet');

// Ribbons: separate falling ribbons of water (teardrop head, streaky tail; procedural
// textures/procedural/waterfall_ribbon.png) pouring off the lip over and beside the sheet, so the streaks visibly
// scroll down and change from frame to frame; they carry the brightest highlights of the fall.
const RIBBON_TEX = { file: 'textures/procedural/waterfall_ribbon.png' } as const;
const RIBBON_LIFE: [number, number] = [0.42, 0.5];
const ribbons: Emitter = {
  id: 'ribbons', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40, rate: 38, bursts: [],
  lifetime: RIBBON_LIFE, speed: [0.05, 0.25], size: [0.04, 0.066], shape: { type: 'sphere', radius: 0.28 }, space: 'world',
  velocity: [0, -1.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
  colorOverLifetime: g([0, '#f2f8fc', 0], [0.42, '#f2f8fc', 0], [0.52, '#f2f8fc', 0.74], [0.8, '#c8deee', 0.7], [1, '#a4c2da', 0.35]),
  render: { mode: 'stretched', stretch: 0.07, texture: RIBBON_TEX, blend: 'alpha', intensity: 1, order: 1 },
};
const ribbonsPre: Emitter[] = ([[-1.4, 'a'], [-3, 'b']] as const).map(([vy, k]) => ({
  ...ribbons, id: `ribbons_pre_${k}`, phase: 'intro' as const, loop: false, rate: 0, bursts: [{ time: 0, count: 6 }],
  velocity: [0, vy, 0] as [number, number, number],
  colorOverLifetime: g([0, '#f2f8fc', 0], [0.12, '#f2f8fc', 0], [0.22, '#f2f8fc', 0.75], [1, '#a4c2da', 0.35]),
}));

// Threads: bright streaks of water running down the face of the sheet, accelerating under gravity (so they stretch as
// they speed up) and dying where they hit the pool. They pour off the whole lip (shown only once they are below it).
const THREAD_LIFE: [number, number] = [0.42, 0.5];
const threads: Emitter = {
  id: 'threads', phase: 'loop', anchor: 'source', loop: true, maxParticles: 60, rate: 54, bursts: [],
  lifetime: THREAD_LIFE, speed: [0.05, 0.2], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
  velocity: [0, -1.6, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
  colorOverLifetime: g([0, GLINT, 0], [0.36, GLINT, 0], [0.46, GLINT, 0.72], [0.7, '#c4dcec', 0.62], [1, '#a8c6dc', 0.4]),
  render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
};
const threadsPre: Emitter[] = ([[-1.6, 'a'], [-3.2, 'b']] as const).map(([vy, k]) => ({
  ...threads, id: `threads_pre_${k}`, phase: 'intro' as const, loop: false, rate: 0, bursts: [{ time: 0, count: 15 }],
  velocity: [0, vy, 0] as [number, number, number], colorOverLifetime: g([0, GLINT, 0.75], [1, '#a8c6dc', 0.4]),
}));

// The pool: a dark, noise-edged water surface under the plunge (held).
const pool: Emitter = {
  id: 'pool', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD, speed: 0, size: 2.05, rotation: 20, shape: { type: 'point' }, space: 'world', velocity: POOL_V, collision: stay,
  colorOverLifetime: g([0, '#174b65', 0], [0.008, '#174b65', 0], [0.01, '#174b65', 0.84], [1, '#174b65', 0.84]),
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'pool', order: -3 },
};

// Foam flecks: pale foam spreading outward on the pool, thinning.
const FOAM_LIFE: [number, number] = [1.6, 2];
const foam: Emitter = {
  id: 'foam', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40, rate: 12, bursts: [],
  lifetime: FOAM_LIFE, speed: [0.4, 0.9], size: [0.09, 0.15], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
  velocity: SINK_V, collision: { plane: 'ground', bounce: 0, dampen: 0.6, lifetimeLoss: 0 },
  colorOverLifetime: landed(FOAM_LIFE[0], [[0, '#bcd0e0', 0.5], [0.5, '#98b4ca', 0.3], [1, '#8aa8c0', 0]]),
  sizeOverLifetime: [[0, 0.6], [1, 1.6]],
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'foam', order: -2 },
};
const foamPre: Emitter = { ...foam, id: 'foam_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 18 }], lifetime: [0.4, 2], speed: [0.8, 2.2], colorOverLifetime: landed(0.4, [[0, '#c4d8e6', 0.5], [1, '#8aa8c0', 0]]) };

// White water: churning foam in a wide band along the base of the fall: generated smoke puffs (Kandinsky 6 Lite,
// textures/flipbooks/k6lite/smoke_puff_r6_s802.png, kept white, their brightness mapped onto a cool foam ramp),
// dropped to the pool hidden and swelling there, a little lift only, so the band stays on the water.
const CHURN_TEX = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const CHURN_LIFE: [number, number] = [1.3, 1.5];
const whiteKeys = (life: number, peak: number, hidden = SLOW_HIDDEN_S) => landed(life, [[0, '#ffffff', peak], [0.3, '#ffffff', 0.85 * peak], [0.7, '#ffffff', 0.35 * peak], [0.88, '#ffffff', 0], [1, '#ffffff', 0]], hidden, 0.3);
const churnOf = (id: string, tex: typeof CHURN_TEX): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, rate: 7.5, bursts: [],
  lifetime: CHURN_LIFE, speed: 0, size: [0.2, 0.27], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.38 }, space: 'world',
  velocity: SLOW_V, collision: slowRise(0.12, 0.5),
  colorOverLifetime: whiteKeys(CHURN_LIFE[0], 0.42),
  sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 1.3]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
  render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, material: 'churn', order: 2 },
});
const churnA = churnOf('churn_a', CHURN_TEX);
const churnB = churnOf('churn_b', CHURN_TEX);
const churnPre = (e: Emitter): Emitter => ({
  ...e, id: `${e.id}_pre`, phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], lifetime: [0.7, 1.5],
  velocity: MID_V, collision: slowRise(0.12, 0.5, MID), colorOverLifetime: whiteKeys(0.7, 0.42, MID_HIDDEN_S),
});

// Splash: white water thrown up out of the plunge in short arcs, all along the base, falling back into the foam.
const SPLASH_LIFE: [number, number] = [0.8, 0.95];
const splash: Emitter = {
  id: 'splash', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40, rate: 34, bursts: [],
  lifetime: SPLASH_LIFE, speed: [0.3, 0.8], size: [0.03, 0.045], shape: { type: 'sphere', radius: 0.32 }, space: 'world',
  velocity: SLOW_V, collision: slowRise(1.3, 0.3, 5.5), gravity: 6,
  colorOverLifetime: landed(SPLASH_LIFE[0], [[0, '#d8e8f2', 0.65], [0.6, '#b4cadc', 0.5], [1, '#98b6cc', 0]], SLOW_HIDDEN_S, 0.5),
  render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 3 },
};

const splashPre: Emitter = {
  ...splash, id: 'splash_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 24 }], lifetime: [0.4, 0.95],
  velocity: MID_V, collision: slowRise(1.3, 0.3, MID),
  colorOverLifetime: landed(0.4, [[0, '#d8e8f2', 0.65], [0.6, '#b4cadc', 0.5], [1, '#98b6cc', 0]], MID_HIDDEN_S, 0.5),
};

// Spray: droplets thrown out of the plunge, arcing and skipping once.
const SPRAY_LIFE: [number, number] = [0.7, 0.9];
const spray: Emitter = {
  id: 'spray', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, rate: 16, bursts: [],
  lifetime: SPRAY_LIFE, speed: [0.6, 1.5], size: [0.018, 0.026], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
  velocity: SINK_V, gravity: 9.8, collision: { plane: 'ground', bounce: 0.05, dampen: 0, lifetimeLoss: 0 },
  colorOverLifetime: landed(SPRAY_LIFE[0], [[0, '#d4e4f0', 0.8], [0.7, '#8eacc4', 0.7], [1, '#6a8aa6', 0]]),
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 2 },
};

const sprayPre: Emitter = { ...spray, id: 'spray_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], lifetime: [0.35, 0.9] };

// Mist: pale spray-mist rolling up off the plunge and drifting away, the longest-lived layer.
const MIST_LIFE: [number, number] = [1.6, 2];
const mist: Emitter = {
  id: 'mist', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30, rate: 4, bursts: [],
  lifetime: MIST_LIFE, speed: [0.3, 0.6], size: [0.28, 0.38], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
  velocity: SINK_V, collision: rise(0.14, 0.4), noise: { strength: 0.055, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: landed(MIST_LIFE[0], [[0, '#c8d8e4', 0.02], [0.25, '#c8d8e4', 0.08], [0.6, '#bccfdc', 0.045], [1, '#bccfdc', 0]]),
  sizeOverLifetime: [[0, 0.6], [1, 2.2]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
const mistPre: Emitter = {
  ...mist, id: 'mist_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], lifetime: [0.8, 2],
  colorOverLifetime: landed(0.8, [[0, '#c8d8e4', 0.07], [0.6, '#bccfdc', 0.045], [1, '#bccfdc', 0]]), sizeOverLifetime: [[0, 1.2], [1, 2.2]],
};

// Two low wave fronts per second. Hide the descent and let the soft crest decay at the pool edge.
const ripples: Emitter = {
  id: 'ripples', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, rate: 2, bursts: [],
  lifetime: 1.45, speed: 0, size: 1.94, shape: { type: 'point' }, space: 'world',
  velocity: POOL_V, collision: stay,
  colorOverLifetime: landed(1.45, [[0, '#d2faff', .58], [.34, '#6dc4da', .46], [1, '#357a9e', 0]]),
  sizeOverLifetime: [[0, .23], [.4, .67], [1, 1]],
  render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1, order: -2 },
};

const emitters: Emitter[] = [
  ...steady(ripples),
  ...held(pool, HIDDEN_S + STEP),
  foamPre,
  ...steady(foam),
  mistPre,
  ...steady(mist),
  ...held(sheetBack),
  ...held(sheet),
  ...threadsPre,
  ...steady(threads),
  ...ribbonsPre,
  ...steady(ribbons),
  churnPre(churnA),
  churnPre(churnB),
  ...steady(churnA),
  ...steady(churnB),
  splashPre,
  ...steady(splash),
  sprayPre,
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
    // White water: the puff clip's brightness picks a cool foam ramp (shaded spray a blue-grey, lit tops near white);
    // depth-faded where it meets the pool.
    churn: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: FOAM_RAMP }, { node: 'soft', distance: 0.2 }] },
    // The sheet: softly warped by a distortion scrolling along the fall, so the streaks waver as the water drops.
    sheet: { nodes: [{ node: 'distortion', strength: 0.009, scale: 4, scroll: [-1.5, 0] }] },
    sheet_back: { nodes: [{ node: 'distortion', strength: 0.008, scale: 3, scroll: [-1, 0] }] },
    // Mist: softly warped haze, depth-faded where it lies on the pool.
    mist: { nodes: [{ node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0.03, 0.06] }, { node: 'soft', distance: 0.4 }] },
    // Pool and foam: noise-eroded edges, so the pool reads as an uneven water surface and the foam as broken flecks.
    pool: {
      nodes: [
        { node: 'noise', scale: 2.5, scroll: [0, 0], octaves: 3, seed: 6 },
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
