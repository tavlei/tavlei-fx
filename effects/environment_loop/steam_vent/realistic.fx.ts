// environment_loop/steam_vent, realistic (water; idle): a crack in the ground breathing steam. The placement point is
// 1 m above the vent (the rig plays loops at y 1); every ground layer drops to the ground hidden in a blink and shows
// only once it lands, and the rising layers bounce off the ground there (the bounce sets their rise speed), so no
// layer floats. Layers, back to front: a dark wet patch and the vent mouth on the ground; a thin cool haze that drifts
// off downwind; the plume, generated smoke puffs (Kandinsky 6 Lite, textures/flipbooks/k6lite/smoke_puff_r6_s802.png,
// white, their brightness mapped onto cool steam ramps) in one rise-and-thin cycle: a dense darker core boiling out
// of the mouth, then larger paler wisps torn off downwind, fraying as they fade; a hissing jet of short vapour
// streaks at the mouth; a few small condensate drops spat up and sideways; a subtle heat-haze quad over the mouth. Once per loop
// the vent surges: a denser burst of jet and puffs and a spray of droplets (the peak), then it settles.
// Loop: steady rates whose count per loop period is a whole number, the surge bursts repeat every period, and the intro
// prewarms the plume so frame 1 already shows a standing column; frame 12 matches it. Numbers are art, tuned by eye
// on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;

/** taxonomy/element.yaml water ramp, dark to light: #08224a #1650b0 #2f8fe6 #8ed0f7 #eefaff. Steam is that ramp
 * washed almost to grey: the clip's shaded folds a cool slate, its lit tops near white. */
// The atlas puffs keep a white tint (the atlas rule); the ramp alone carries the colour, so its light end is a cool
// off-white rather than pure white.
// The core is the dense, darker body; the wisps the same ramp lifted and paler (thin steam lets the light through).
const CORE_RAMP: Gradient = g([0, '#34424f', 1], [0.45, '#5d7184', 1], [0.8, '#9db1c2', 1], [1, '#d6e2eb', 1]);
const WISP_RAMP: Gradient = g([0, '#4e5f70', 1], [0.45, '#6c7f92', 1], [0.8, '#8fa2b3', 1], [1, '#b4c3cf', 1]);
const W = '#ffffff';

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.2;
const PERIOD = LOOP_END - INTRO;
/** Surge time within the loop period (s). */
const SURGE = 1.7;

/** Hidden drop to the ground: spawn speed (m/s) down; 1 m takes ~0.022 s. */
const SINK = 45;
const SINK_V: [number, number, number] = [0, -SINK, 0];
/** Seconds a dropped particle stays hidden (the fall plus a step). */
const HIDDEN_S = 0.04;
/** Bounce off the ground that turns the drop into a rise of `up` m/s (dampen fixed per layer). */
const rise = (up: number, dampen: number) => ({ plane: 'ground' as const, bounce: up / (SINK * (1 - dampen)), dampen, lifetimeLoss: 0 });
/** A gradient whose keys play after the hidden drop: alpha 0 until it lands. `life` is the shortest lifetime. */
const landed = (life: number, keys: [t: number, color: string, a: number][]): Gradient => {
  const h = Math.min(0.2, Math.ceil((HIDDEN_S / life) * 1000) / 1000);
  return g([0, keys[0]![1], 0], [h, keys[0]![1], 0], ...keys.map(([t, c, a]): [number, string, number] => [h + 0.001 + t * (1 - h - 0.001), c, a]));
};

/** A steady layer in three copies: intro (its own prewarm emitters go beside it), loop, outro (keeps the loop rate;
 * what is in flight finishes after it). */
const steady = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false },
  e,
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false },
];

// Ground: the wet patch round the vent and the dark mouth, held steady (copies handed over at the wrap).
const STEP = 0.02;
const held = (e: Emitter): Emitter[] => [
  { ...e, id: `${e.id}_intro`, phase: 'intro', loop: false, lifetime: INTRO + STEP },
  { ...e, phase: 'loop', loop: true, lifetime: PERIOD + STEP },
  { ...e, id: `${e.id}_outro`, phase: 'outro', loop: false, lifetime: END - LOOP_END, bursts: [{ time: STEP, count: 1 }] },
];
const wet: Emitter = {
  id: 'wet', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD, speed: 0, size: 1.15, rotation: 30, shape: { type: 'point' }, space: 'world',
  velocity: SINK_V, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
  colorOverLifetime: g([0, '#18242e', 0], [0.01, '#18242e', 0], [0.012, '#18242e', 0.5], [1, '#18242e', 0.5]),
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'crust', order: -3 },
};
const mouth: Emitter = {
  ...wet, id: 'mouth', size: 0.36, rotation: 70,
  colorOverLifetime: g([0, '#0a1016', 0], [0.01, '#0a1016', 0], [0.012, '#0a1016', 0.85], [1, '#0a1016', 0.85]),
  render: { ...wet.render, order: -2 },
};

// Haze: thin cool steam that has left the plume, drifting off downwind high up, pale and faint.
const haze: Emitter = {
  id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, rate: 2, bursts: [],
  lifetime: [3.6, 4.2], speed: [0, 0.1], size: [0.8, 1.0], rotation: [0, 360], shape: { type: 'sphere', radius: 0.35 },
  space: 'world', velocity: [0.3, 0.28, 0], noise: { strength: 0.12, frequency: 0.6, scrollSpeed: 0.2, octaves: 2 },
  colorOverLifetime: g([0, '#b4c6d4', 0], [0.3, '#b4c6d4', 0.045], [0.7, '#a8bccc', 0.03], [1, '#a8bccc', 0]),
  sizeOverLifetime: [[0, 0.7], [1, 1.6]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
const hazePre: Emitter = {
  ...haze, id: 'haze_pre', phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: 6 }], lifetime: [1, 3.6],
  shape: { type: 'sphere', radius: 0.7 }, velocity: [0.5, 1.0, 0],
  colorOverLifetime: g([0, '#b4c6d4', 0.04], [0.7, '#a8bccc', 0.03], [1, '#a8bccc', 0]),
};

// Plume, in two stages of one rise-and-thin cycle (the generated puffs in both):
// - core: a dense, darker mass boiling out of the mouth, rising to about the placement point and swelling;
// - wisps: where the core thins out (around the placement point, 1 m up) larger, paler, fainter puffs take over,
//   torn off downwind, fraying (the clip's late frames) and fading until nothing is left.
const CORE_LIFE: [number, number] = [1.4, 1.7];
const coreColor = (a: number) => landed(CORE_LIFE[0], [[0, W, 0], [0.12, W, a], [0.6, W, 0.85 * a], [1, W, 0]]);
const core: Emitter = {
  id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40, rate: 18, bursts: [],
  lifetime: CORE_LIFE, speed: [0, 0.1], size: [0.42, 0.5], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: SINK_V, gravity: -0.05, collision: rise(0.62, 0.3),
  noise: { strength: 0.1, frequency: 0.7, scrollSpeed: 0.35, octaves: 2 },
  colorOverLifetime: coreColor(0.62), sizeOverLifetime: [[0, 0.75], [0.4, 1.2], [1, 1.9]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
  render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'steam_core' },
};
/** Wisps are born at the placement point inside the top of the core (it hides their start), not on the ground. */
const WISP_LIFE: [number, number] = [2.4, 3];
const WIND: [number, number, number] = [0.24, 0.42, 0.04];
const wispColor = (a: number) => g([0, W, 0], [0.18, W, a], [0.45, W, 0.6 * a], [0.8, W, 0.2 * a], [1, W, 0]);
const wisps: Emitter = {
  id: 'wisps', phase: 'loop', anchor: 'source', loop: true, maxParticles: 34, rate: 9, bursts: [],
  lifetime: WISP_LIFE, speed: [0, 0.12], size: [0.65, 0.85], rotation: [0, 360], shape: { type: 'sphere', radius: 0.16 },
  space: 'world', velocity: WIND, gravity: -0.03,
  noise: { strength: 0.22, frequency: 0.5, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: wispColor(0.16), sizeOverLifetime: [[0, 0.8], [1, 2.1]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
  render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'steam_wisp', order: -1 },
};
// Prewarm: the standing column already on frame 1. A hidden seed carries each group to its height (death sub emitters
// spawn there); each group takes the speed, size and fade a loop puff has at that height. The clip is a one-shot atlas,
// so it plays from its first frame (a small tight curl in the middle of the tile, atlas rule); those puffs start
// oversized and grow less so their visible body matches the loop puffs around them.
const PRE_SEED_S = 0.1;
const OVERSIZE = 1.7;
const preGroup = (id: string, base: Emitter, y: number, count: number, o: { size: number; end: number; a: number; life: [number, number]; v: [number, number, number]; r: number; material: string }): Emitter[] => {
  const puffs: Emitter = {
    ...base, id: `${id}_puffs`, sub: true, phase: undefined, loop: false, maxParticles: count, rate: 0, bursts: [{ time: 0, count }],
    lifetime: o.life, size: [o.size * OVERSIZE * 0.92, o.size * OVERSIZE * 1.08], shape: { type: 'sphere', radius: o.r },
    velocity: o.v, collision: undefined, gravity: 0,
    colorOverLifetime: g([0, W, o.a], [0.45, W, 0.7 * o.a], [1, W, 0]),
    sizeOverLifetime: [[0, 1], [1, o.end / OVERSIZE]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { ...base.render, material: o.material },
  };
  const seed: Emitter = {
    id, phase: 'intro', anchor: 'source', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: PRE_SEED_S, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world', velocity: [0, (y - 1) / PRE_SEED_S, 0],
    colorOverLifetime: g([0, '#000000', 0], [1, '#000000', 0]), subEmitters: [{ trigger: 'death', emitter: puffs.id }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  };
  return [seed, puffs];
};
const plumePre: Emitter[] = [
  ...preGroup('pre_a', core, 0.3, 5, { size: 0.5, end: 1.5, a: 0.55, life: [0.9, 1.2], v: [0, 0.5, 0], r: 0.08, material: 'steam_core' }),
  ...preGroup('pre_b', core, 0.65, 5, { size: 0.68, end: 1.4, a: 0.5, life: [0.6, 0.9], v: [0, 0.48, 0], r: 0.12, material: 'steam_core' }),
  ...preGroup('pre_c', wisps, 1.1, 5, { size: 0.95, end: 1.8, a: 0.17, life: [2.0, 2.5], v: WIND, r: 0.18, material: 'steam_wisp' }),
  ...preGroup('pre_d', wisps, 1.45, 5, { size: 1.1, end: 1.5, a: 0.12, life: [1.4, 1.9], v: WIND, r: 0.22, material: 'steam_wisp' }),
  ...preGroup('pre_e', wisps, 1.7, 4, { size: 1.2, end: 1.25, a: 0.07, life: [0.8, 1.2], v: WIND, r: 0.26, material: 'steam_wisp' }),
];
const surgePuffs: Emitter = {
  ...core, id: 'surge_puffs', rate: 0, maxParticles: 20, bursts: [{ time: SURGE, count: 7 }, { time: SURGE + 0.1, count: 6 }, { time: SURGE + 0.22, count: 4 }],
  lifetime: [1.5, 1.8], size: [0.55, 0.66], collision: rise(1.0, 0.3), colorOverLifetime: coreColor(0.7),
};

// Jet: short fast vapour streaks hissing out of the mouth, slowing as they climb.
const JET_LIFE: [number, number] = [0.38, 0.5];
const jet: Emitter = {
  id: 'jet', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30, rate: 40, bursts: [],
  lifetime: JET_LIFE, speed: [0, 0.4], size: [0.05, 0.08], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
  velocity: SINK_V, gravity: 3, collision: rise(2.3, 0.25),
  noise: { strength: 0.4, frequency: 2.5, scrollSpeed: 1, octaves: 1 },
  colorOverLifetime: landed(JET_LIFE[0], [[0, '#cddbe6', 0.3], [0.4, '#b4c6d4', 0.2], [1, '#a2b8ca', 0]]),
  sizeOverLifetime: [[0, 0.6], [1, 1.8]],
  render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: 1 },
};
const surgeJet: Emitter = {
  ...jet, id: 'surge_jet', rate: 0, maxParticles: 40, size: [0.06, 0.1], bursts: [{ time: SURGE - 0.04, count: 14 }, { time: SURGE + 0.06, count: 14 }, { time: SURGE + 0.18, count: 8 }],
  collision: rise(3.4, 0.25), colorOverLifetime: landed(JET_LIFE[0], [[0, '#e4eef5', 0.55], [0.4, '#c4d6e4', 0.35], [1, '#a2b8ca', 0]]),
};

// Condensate: a few small drops spat up and sideways out of the mouth, darker than the steam (water, not vapour),
// falling back beside the vent and gone as they land.
const DROP_LIFE: [number, number] = [0.5, 0.62];
const drops: Emitter = {
  id: 'drops', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, rate: 2, bursts: [],
  lifetime: DROP_LIFE, speed: [0.6, 1.0], size: [0.014, 0.019], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
  velocity: SINK_V, gravity: 9.8, collision: { plane: 'ground', bounce: 0.05, dampen: 0, lifetimeLoss: 0 },
  colorOverLifetime: landed(DROP_LIFE[0], [[0, '#62788b', 0.7], [0.75, '#4e6377', 0.65], [1, '#435669', 0]]),
  render: { mode: 'stretched', stretch: 0.02, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
};
const surgeDrops: Emitter = { ...drops, id: 'surge_drops', rate: 0, maxParticles: 8, speed: [0.9, 1.4], bursts: [{ time: SURGE + 0.02, count: 6 }], collision: { ...drops.collision!, bounce: 0.06 } };

// Heat haze: one large subtle refraction quad over the mouth.
const shimmer: Emitter = {
  id: 'shimmer', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: 0, count: 1 }],
  lifetime: PERIOD, speed: 0, size: 1.3, shape: { type: 'point' }, space: 'world', velocity: [0, -0.35 / PERIOD, 0],
  colorOverLifetime: g([0, '#ffffff', 1], [1, '#ffffff', 1]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 2 },
};

const emitters: Emitter[] = [
  ...held(wet),
  ...held(mouth),
  ...plumePre,
  ...steady(core),
  ...steady(wisps),
  surgePuffs,
  ...steady(jet),
  surgeJet,
  ...steady(drops),
  surgeDrops,
  ...held(shimmer),
];

/** Faint cool light off the steam: steady, swelling a little with the surge; same value at both ends of the loop. */
const s = SURGE / PERIOD;
const lightLoop: [number, number][] = [[0, 0.45], [s - 0.03, 0.45], [s + 0.04, 1.2], [s + 0.25, 0.65], [s + 0.45, 0.45], [1, 0.45]];

export default defineEffect({
  id: 'environment_loop/steam_vent',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  materials: {
    // The puffs: the clip's brightness picks the steam ramp; depth-faded where they meet the ground.
    steam_core: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: CORE_RAMP }, { node: 'soft', distance: 0.4 }] },
    // The wisps: the same clip on the paler ramp; their own late frames carry the fraying.
    steam_wisp: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: WISP_RAMP }, { node: 'soft', distance: 0.4 }] },
    // Thin vapour: softly warped edges, depth-faded.
    mist: { nodes: [{ node: 'distortion', strength: 0.1, scale: 0.8, scroll: [0.03, 0.08] }, { node: 'soft', distance: 0.3 }] },
    // Wet ground and mouth: noise-eroded edges so they read as a damp stain and a crack, not discs.
    crust: {
      nodes: [
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0.35, to: 0.35, edge: 0.25, edgeColor: '#2a3a48' },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters,
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: '#cfe0ec', intensity: [[0, 0.5], [1, 0.5]], range: 3 },
    { id: 'steam', anchor: 'source', phase: 'loop', color: '#cfe0ec', intensity: lightLoop, range: 3 },
    { id: 'rest', anchor: 'source', phase: 'outro', color: '#cfe0ec', intensity: [[0, 0.5], [1, 0.5]], range: 3 },
  ],
});
