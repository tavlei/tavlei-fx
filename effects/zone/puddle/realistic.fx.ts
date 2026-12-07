// zone/puddle, realistic (fire, ice, nature, poison, water): a liquid pool lying on the ground. The pool is one
// code-drawn sheet (tools/textures/procedural/zone_ground_sheets.py): a few big lobes with satellite drops, a fairly crisp
// edge with a darker wet meniscus line, a little deeper towards the middle, swirls and ripple bands that the material
// wobbles and drifts; no ring, no circle. Over it lies a sheen sheet with the same transform (broken patches of sky
// reflection clipped to the pool) that a stronger scrolling distortion keeps moving. The
// pool seeps out in the intro, holds through the loop (the copy is swapped every cycle for an identical one; the old
// one fades over a short tail) and drains in the outro. Each element adds its own surface life: fire is a burning oil
// slick (flame tongues of varied size flickering up all over it from the generated torch clip on a blackbody ramp: yellow-white roots, orange body,
// dull red tips; soot rising in columns from the generated smoke-column clip; embers; heat haze); ice is a frozen pool
// with low frost mist sheets creeping over it and glints; nature is a murky swamp pool with slow bubbles and spores;
// poison is a toxic pool whose bubbles swell and pop under a low sickly gas sheet; water is a clear puddle where drips
// splash up in small droplets. Surface events sit at spots in the ground plane: invisible seeds slide out along fixed
// ground rays and start them where they die (a circle shape would scatter them in the vertical XY plane). Defensive
// tier: medium size, muted colours. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const COLUMN = { file: 'textures/flipbooks/k6lite/smoke_column_r5_s704.png' } as const;
const POOL = { file: 'textures/procedural/zone_puddle_pool.png' } as const;
const SHEEN = { file: 'textures/procedural/zone_puddle_sheen.png' } as const;
const MIST = { file: 'textures/procedural/zone_mist_wisps.png' } as const;
const BUBBLE = { file: 'textures/procedural/zone_bubble.png' } as const;
/** The k6lite clips: 64 frames at 28.981 fps (their provenance), seamless loops. */
const FPS = 28.981;

const INTRO = 0.6;
/** One loop cycle: the pool copy is swapped once per cycle. */
const P = 3;
const LOOP_END = INTRO + P;
const END = LOOP_END + P / 2;
/** Pool radius (m). */
const R = 1.25;
/** Pool sheet size and turn (the sheen shares them). */
const POOL_SIZE = R * 2.1;
const POOL_TURN = 25;
/** A loop copy fades over this tail (s) while the next identical copy is already there: no seam, no dip. */
const TAIL = 0.08;
/** Bubble life (s): it swells, then pops. */
const BUBBLE_LIFE = 0.9;

type G = [t: number, color: string, a: number][];
const g = (keys: G): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const none = g([[0, '#000000', 0], [1, '#000000', 0]]);
/** Atlas layers keep a white tint (the clip carries the shading); `hide` is a white tint at zero alpha. */
const white = (keys: G): Gradient => keys.map(([t, , a]) => ({ t, color: '#ffffff', a }));
const hide = white([[0, '', 0], [1, '', 0]]);
/** Loop copy: full for the cycle, then the short tail. */
const swapped = (c: string, a: number) => g([[0, c, a], [P / (P + TAIL), c, a], [1, c, 0]]);
/** Intro copy: seeps in over the intro, then hands over to the first loop copy the same way. */
const seep = (c: string, a: number) => g([[0, c, 0], [0.8 * INTRO / (INTRO + TAIL), c, a], [INTRO / (INTRO + TAIL), c, a], [1, c, 0]]);
const drain = (c: string, a: number) => g([[0, c, a], [1, c, 0]]);

type Look = {
  /** Pool tint (multiplies the sheet's grey) and sheen tint (colour, alpha). */
  pool: [string, number]; sheen: [string, number];
  /** Low mist / gas sheet creeping over the pool (coloured), or null. */
  mist: G | null;
  /** Small flecks: embers, glints, spores. */
  motes: G | null;
  bubbles: G | null;
  drips: G | null;
  fire: boolean;
};

const LOOKS: Record<string, Look> = {
  fire: {
    pool: ['#4a3428', 0.92], sheen: ['#e8a060', 0.55], mist: null,
    motes: [[0, '#fff2c8', 0], [0.1, '#ffb23a', 1], [0.6, '#ee5a14', 0.9], [1, '#a3200c', 0]],
    bubbles: null, drips: null, fire: true,
  },
  ice: {
    pool: ['#a8c8de', 0.92], sheen: ['#f6fcff', 0.8],
    mist: [[0, '#dcecf4', 0], [0.25, '#dcecf4', 0.4], [0.7, '#d0e4ee', 0.3], [1, '#d0e4ee', 0]],
    motes: [[0, '#f2fcff', 0], [0.15, '#f2fcff', 1], [0.35, '#b5ebf7', 0.2], [0.55, '#f2fcff', 0.9], [1, '#5ec4e6', 0]],
    bubbles: null, drips: null, fire: false,
  },
  nature: {
    pool: ['#8a9660', 0.9], sheen: ['#e4ecc8', 0.6], mist: null,
    motes: [[0, '#f0ffd8', 0], [0.15, '#d8ecb0', 1], [0.7, '#b4e68a', 0.8], [1, '#5ab83a', 0]],
    bubbles: [[0, '#8a9a64', 0.8], [0.85, '#a4b47a', 0.9], [1, '#c8d4a0', 0]], drips: null, fire: false,
  },
  poison: {
    pool: ['#a6c444', 0.9], sheen: ['#f4fcc0', 0.6],
    mist: [[0, '#a8b86a', 0], [0.25, '#a8b86a', 0.42], [0.7, '#b0bc80', 0.3], [1, '#b0bc80', 0]],
    motes: [[0, '#fafde0', 0], [0.2, '#d2f060', 0.9], [1, '#8cd41f', 0]],
    bubbles: [[0, '#b4d050', 0.85], [0.85, '#d2f060', 0.95], [1, '#eaf8a0', 0]], drips: null, fire: false,
  },
  water: {
    pool: ['#5a8aaa', 0.85], sheen: ['#f0f8fc', 0.8], mist: null,
    motes: null, bubbles: null,
    drips: [[0, '#eefaff', 0.9], [0.7, '#c8e6f6', 0.9], [1, '#c8e6f6', 0]], fire: false,
  },
};

/** Surface-event rays (deg): uneven, so the events never form a pattern. */
const RAYS = [8, 63, 117, 172, 214, 266, 323];
/** Fire: more, denser rays, so tongues catch all over the slick at varied distances, not in one clump. */
const FIRE_RAYS = [21, 49, 88, 131, 156, 197, 238, 251, 292, 307, 344];
/** Seed life (s): seeds move at full speed for this long, then die and start what they carry. */
const SEED = 0.05;

const look = (l: Look): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    pool_in: seep(...l.pool), pool: swapped(...l.pool), pool_out: drain(...l.pool),
    sheen_in: seep(...l.sheen), sheen: swapped(...l.sheen), sheen_out: drain(...l.sheen),
    bubbles: l.bubbles ? g(l.bubbles) : none,
    drips: l.drips ? g(l.drips) : none,
    glow: l.fire ? g([[0, '#d2501a', 0], [0.3, '#d2501a', 0.22], [0.7, '#d2501a', 0.22], [1, '#d2501a', 0]]) : none,
    flames: l.fire ? white([[0, '', 0], [0.2, '', 0.95], [0.7, '', 0.85], [1, '', 0]]) : hide,
    soot: l.fire ? white([[0, '', 0], [0.15, '', 0.4], [0.6, '', 0.28], [1, '', 0]]) : hide,
    mist: l.mist ? g(l.mist) : none,
    haze: l.fire ? g([[0, '#ffffff', 0], [0.3, '#ffffff', 1], [0.7, '#ffffff', 1], [1, '#ffffff', 0]]) : none,
    motes: l.motes ? g(l.motes) : none,
  };
  for (const k of RAYS.keys()) out[`spot_${k}`] = none;
  for (const k of FIRE_RAYS.keys()) out[`burn_${k}`] = none;
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, look(l)]));

const flat = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0 };
const SEEP: [number, number][] = [[0, 0.35], [INTRO / (INTRO + TAIL), 1], [1, 1]];
const sheet = (texture: typeof POOL | typeof SHEEN, order: number, material: string) =>
  ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order, material });
/** A pool-sized sheet in its three copies: seeping in (intro), swapped every cycle (loop), draining (outro). */
const sheets = (id: string, texture: typeof POOL | typeof SHEEN, order: number, material: string): Omit<Emitter, 'colorOverLifetime'>[] => [
  { id: `${id}_in`, phase: 'intro', ...flat, ...once, maxParticles: 1, lifetime: INTRO + TAIL, size: POOL_SIZE, rotation: POOL_TURN, sizeOverLifetime: SEEP, render: sheet(texture, order, material) },
  { id, phase: 'loop', ...flat, ...once, loop: true, maxParticles: 2, lifetime: P + TAIL, size: POOL_SIZE, rotation: POOL_TURN, render: sheet(texture, order, material) },
  { id: `${id}_out`, phase: 'outro', ...flat, ...once, maxParticles: 1, lifetime: P / 2, size: POOL_SIZE, rotation: POOL_TURN, sizeOverLifetime: [[0, 1], [1, 0.9]], render: sheet(texture, order, material) },
];
/** An invisible seed that slides `dist` m (at most) along ground angle `deg` and starts its subs where it dies. */
const seed = (deg: number, dist: number, life: number | [number, number]) => {
  const a = (deg * Math.PI) / 180;
  const v = dist / (Array.isArray(life) ? life[1] : life);
  return {
    anchor: 'source' as const, space: 'world' as const, shape: { type: 'sphere' as const, radius: 0.001 }, speed: 0,
    size: 0.001, lifetime: life, velocity: [v * Math.cos(a), 0, v * Math.sin(a)] as [number, number, number],
    sizeOverLifetime: [[0, 0], [1, 0]] as [number, number][],
    render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  };
};
const subs = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: the pool and its sheen on the ground (-2); the glow and bubbles on the surface (-1); flames, mist, soot
// and motes above (0, 1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  ...sheets('pool', POOL, -2, 'liquid'),
  ...sheets('sheen', SHEEN, -2, 'sheen'),
  // Surface events: seeds along uneven rays, dying at random distances, start a bubble, a drip splash or a flame
  // tongue there.
  ...RAYS.map((deg, k) => ({
    id: `spot_${k}`, phase: 'loop' as const, ...seed(deg, R * 0.58, [0.08, 0.6]),
    loop: true, rate: 1.5, bursts: [{ time: (k * 0.53) % 1.6, count: 1 }], maxParticles: 5,
    subEmitters: subs('bubbles', 'drips'),
  })),
  // Fire: seeds along many uneven rays, each at its own rate and phase, dying anywhere from the middle to near the
  // edge, light a flame tongue there, so the fire flickers up all over the slick.
  ...FIRE_RAYS.map((deg, k) => ({
    id: `burn_${k}`, phase: 'loop' as const, ...seed(deg, R * 0.62, [0.03, 0.6]),
    loop: true, rate: 0.9 + ((k * 0.37) % 0.8), bursts: [{ time: (k * 0.41) % 1.3, count: 1 }], maxParticles: 4,
    subEmitters: subs('flames'),
  })),
  {
    // Bubbles (nature, poison): swell slowly on the surface, then pop.
    id: 'bubbles', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 16, speed: 0, lifetime: BUBBLE_LIFE, size: [0.12, 0.2], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.15], [0.85, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: BUBBLE, blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Drips (water): a drop lands and a few droplets splash up and fall back.
    id: 'drips', sub: true, anchor: 'source', space: 'world', shape: { type: 'sphere', radius: 0.02 }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 5 }], maxParticles: 40, speed: [0.25, 0.5], lifetime: [0.35, 0.5], size: [0.025, 0.04],
    velocity: [0, 1.1, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Fire: a warm under-glow over the burning slick.
    id: 'glow', phase: 'loop', ...flat, loop: true, rate: 1 / 1.5, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    speed: 0, lifetime: 3, size: R * 2.2, render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  {
    // Fire: low flame tongues licking up off the slick (generated torch clip on a blackbody ramp).
    id: 'flames', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 40, speed: 0, lifetime: [0.7, 1.4], size: [0.35, 0.8], rotation: [-6, 6],
    velocity: [0, 0.08, 0], sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.8]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.2, material: 'flame' },
  },
  {
    // Fire: soot rising off the slick in curling columns (generated smoke-column clip, mapped onto soot greys).
    id: 'soot', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.45 }, loop: true,
    rate: 1.4, bursts: [{ time: 0, count: 2 }], maxParticles: 8, speed: [0.02, 0.06], lifetime: [2.4, 3], size: [0.7, 0.9],
    rotation: [-8, 8], velocity: [0.08, 0.55, 0], sizeOverLifetime: [[0, 0.6], [1, 1.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: COLUMN, blend: 'alpha', intensity: 1, material: 'soot' },
  },
  {
    // Ice / poison: a low mist or gas sheet creeping over the pool (code-drawn streaky wisps).
    id: 'mist', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.4 }, loop: true,
    rate: 1.2, bursts: [{ time: 0, count: 3 }], maxParticles: 6, speed: [0.01, 0.04], lifetime: [3.2, 4], size: [1.2, 1.6],
    rotation: [-12, 12], velocity: [0.14, 0.06, 0.04], sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: MIST, blend: 'alpha', intensity: 1, order: 0, material: 'mist' },
  },
  {
    // Fire: heat haze, one large subtle quad over the slick.
    id: 'haze', phase: 'loop', ...flat, loop: true, rate: 1 / 1.5, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    speed: 0, lifetime: 3, size: R * 1.8, velocity: [0, 0.3, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Motes: embers riding the heat, ice glints, drifting spores, toxic flecks.
    id: 'motes', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.6 }, loop: true,
    rate: 9, bursts: [{ time: 0, count: 6 }], maxParticles: 22, speed: [0, 0.1], lifetime: [1, 1.8], size: [0.025, 0.045],
    velocity: [0, 0.45, 0], noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
];

/** Fire tongue ramp by clip brightness: dark red tips, orange body, yellow-white root (blackbody, a little desaturated). */
const BLACKBODY = g([[0, '#1a0504', 1], [0.3, '#4e1006', 1], [0.48, '#8e220a', 1], [0.6, '#c84212', 1], [0.68, '#ea7a1e', 1], [0.75, '#fbb446', 1], [0.81, '#ffe2a0', 1], [1, '#fff8ec', 1]]);

export default defineEffect({
  id: 'zone/puddle',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Liquid: the pool's edge creeps very slightly (no ring, no clean circle).
    // Liquid: the ripple bands in the sheet wobble and drift (rippling surface); the edge creeps a little.
    liquid: { nodes: [{ node: 'distortion', strength: 0.018, scale: 2.4, scroll: [0.03, 0.045] }] },
    // Sheen: the reflection streaks shimmer as the surface moves.
    sheen: { nodes: [{ node: 'distortion', strength: 0.06, scale: 2.2, scroll: [0.05, 0.07] }] },
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'distortion', strength: 0.035, scale: 3.5, scroll: [0, -0.4] }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.25 }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: g([[0, '#0c0a0a', 1], [0.5, '#2e2826', 1], [1, '#5a5048', 1]]) }, { node: 'soft', distance: 0.4 }] },
    mist: { nodes: [{ node: 'distortion', strength: 0.05, scale: 1.5, scroll: [0.05, 0.02] }, { node: 'soft', distance: 0.5 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.water![e.id]! }) as Emitter),
  lights: [
    { id: 'seep', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 0.8]], range: 3 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [0.3, 0.95], [0.6, 0.75], [1, 0.8]], range: 3 },
    { id: 'drain', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.8], [1, 0]], range: 3 },
  ],
});
