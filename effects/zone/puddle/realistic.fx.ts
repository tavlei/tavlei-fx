// zone/puddle, realistic (fire, ice, nature, poison, water): a liquid pool lying on the ground. The pool is a few
// overlapping lobes with slowly warping edges (no ring), deepest in its middle, with a damp margin soaking into the
// ground round it and a lighter wet sheen off-centre, so its boundary reads on both backgrounds. It seeps out during
// the intro, holds through the loop (each lobe is renewed at the same spot with a long cross-fade, so the edge only
// creeps, like liquid) and drains away in the outro. Each element adds its own surface life: fire is a burning oil
// slick (low flame tongues from the generated torch clip, embers, soot smoke from the generated puff clip, heat
// haze); ice is a frozen pool with frost mist creeping over it and glints; nature is a murky brown swamp pool with
// drifting spores and slow bubbles; poison is a toxic pool whose bubbles swell and burst into ripples under a low sickly
// gas; water is a clear puddle where drips ring out (generated ripple clip). Lobes and
// surface events sit at spots in the ground plane: invisible seeds slide out along fixed ground rays and start them
// where they die (a circle shape would scatter them in the vertical XY plane). Defensive tier: medium size, muted
// colours, soft edges. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const SMOKE = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const RIPPLE = { file: 'textures/flipbooks/k6lite/ring_ripple_r5_s702.png' } as const;
/** The k6lite atlases: 64 frames at 28.981 fps (their provenance). */
const FPS = 28.981;

const INTRO = 0.6;
/** One loop cycle: each pool lobe is renewed once per cycle. */
const P = 3;
const LOOP_END = INTRO + P;
const END = LOOP_END + P / 2;
/** Pool radius (m). */
const R = 1.25;
/** Bubble life (s): it bursts at the end, and its ripple starts then. */
const BUBBLE = 0.9;

type G = [t: number, color: string, a: number][];
const g = (keys: G): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const none = g([[0, '#000000', 0], [1, '#000000', 0]]);
/** Atlas layers keep a white tint (the clip carries the shading); `hide` is a white tint at zero alpha. */
const white = (keys: G): Gradient => keys.map(([t, , a]) => ({ t, color: '#ffffff', a }));
const hide = white([[0, '', 0], [1, '', 0]]);
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const enc = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
/** A ramp by luma that gives a grey clip the look of a flat tint `c` (luma t -> c scaled by t in linear light). */
const tintRamp = (c: string): Gradient => [0, 0.25, 0.5, 0.75, 1].map((t) => ({
  t, a: 1,
  color: `#${[1, 3, 5].map((i) => Math.round(enc(lin(parseInt(c.slice(i, i + 2), 16) / 255) * t) * 255).toString(16).padStart(2, '0')).join('')}`,
}));
/** The colour at a gradient's densest key: the hue its tint ramp takes. */
const peak = (keys: G) => keys.reduce((a, k) => (k[2] > a[2] ? k : a))[1];
/** Elements with vapour over the pool; each gets its own vapour layer whose material ramp carries the hue. */
const VAPOURS = ['fire', 'ice', 'poison'] as const;
/** Loop copies live 1.5 P: fade in over the first third, hold, fade out over the last; one is born every P. */
const held = (c: string, a: number) => g([[0, c, 0], [1 / 3, c, a], [2 / 3, c, a], [1, c, 0]]);
/** Intro copies: seep in over the intro, hold, then fade while the first loop copy fades in. */
const seep = (c: string, a: number) => g([[0, c, 0], [INTRO / (INTRO + P / 2), c, a], [1, c, 0]]);

type Look = {
  /** Deep middle, lobes, damp margin, lighter sheen (colour, alpha). */
  deep: [string, number]; body: [string, number]; margin: [string, number]; sheen: [string, number];
  /** Gas / mist / smoke over the pool (alpha). */
  vapour: G | null;
  /** Small bright flecks: embers, glints, spores. */
  motes: G | null;
  bubbles: G | null;
  ripples: G | null;
  fire: boolean;
};

const LOOKS: Record<string, Look> = {
  fire: {
    deep: ['#140c0a', 0.7], body: ['#2c1a14', 0.8], margin: ['#2a1e18', 0.5], sheen: ['#d0703a', 0.5],
    vapour: [[0, '#4e4038', 0], [0.15, '#544a44', 0.45], [0.6, '#625a54', 0.3], [1, '#6e6866', 0]],
    motes: [[0, '#fff2c8', 0], [0.1, '#ffb23a', 1], [0.6, '#ee5a14', 0.9], [1, '#a3200c', 0]],
    bubbles: null, ripples: null, fire: true,
  },
  ice: {
    deep: ['#2e4e68', 0.6], body: ['#56788f', 0.75], margin: ['#2e4a60', 0.45], sheen: ['#e2f2f8', 0.6],
    vapour: [[0, '#c4dce8', 0], [0.2, '#c4dce8', 0.3], [0.7, '#b8d0dc', 0.2], [1, '#b8d0dc', 0]],
    motes: [[0, '#f2fcff', 0], [0.15, '#f2fcff', 1], [0.35, '#b5ebf7', 0.2], [0.55, '#f2fcff', 0.9], [1, '#5ec4e6', 0]],
    bubbles: null, ripples: null, fire: false,
  },
  nature: {
    deep: ['#1a1c12', 0.65], body: ['#33362a', 0.8], margin: ['#3e3424', 0.55], sheen: ['#a0a880', 0.45],
    vapour: null,
    motes: [[0, '#f0ffd8', 0], [0.15, '#d8ecb0', 1], [0.7, '#b4e68a', 0.8], [1, '#5ab83a', 0]],
    bubbles: [[0, '#5a6c42', 0.5], [0.8, '#7a8c5a', 0.7], [0.95, '#b4c890', 0.85], [1, '#b4c890', 0]],
    ripples: [[0, '#a8b890', 0], [0.12, '#a8b890', 0.28], [1, '#a8b890', 0]], fire: false,
  },
  poison: {
    deep: ['#1e2a0a', 0.65], body: ['#3c4a1c', 0.8], margin: ['#34381e', 0.5], sheen: ['#b4c860', 0.45],
    vapour: [[0, '#8a9a52', 0], [0.2, '#8a9a5a', 0.32], [0.7, '#94a06e', 0.2], [1, '#94a06e', 0]],
    motes: [[0, '#fafde0', 0], [0.2, '#d2f060', 0.9], [1, '#8cd41f', 0]],
    bubbles: [[0, '#5a7a22', 0.6], [0.8, '#a8c84a', 0.85], [0.95, '#d2f060', 1], [1, '#d2f060', 0]],
    ripples: [[0, '#c8e070', 0], [0.12, '#c8e070', 0.5], [1, '#c8e070', 0]], fire: false,
  },
  water: {
    deep: ['#163250', 0.55], body: ['#2a4c66', 0.62], margin: ['#2a3c4a', 0.45], sheen: ['#c8e4f4', 0.6],
    vapour: null,
    motes: null,
    bubbles: null,
    ripples: [[0, '#d8eefa', 0], [0.1, '#d8eefa', 0.7], [1, '#d8eefa', 0]], fire: false,
  },
};

/** Pool lobes: [ground angle (deg), distance from the centre (m)]. Uneven on purpose. */
const LOBES: [number, number][] = [[14, 0.42], [96, 0.3], [158, 0.5], [227, 0.36], [301, 0.46]];
/** Surface-event rays (deg): uneven, so the events never form a pattern. */
const RAYS = [8, 63, 117, 172, 214, 266, 323];
/** Seed life (s): seeds move at full speed for this long, then die and start what they carry. */
const SEED = 0.05;

const look = (l: Look, el: string): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    margin_in: seep(...l.margin), margin: held(...l.margin),
    pool_in: seep(...l.body), pool: held(...l.body),
    deep_in: seep(...l.deep), deep: held(...l.deep),
    sheen_in: seep(...l.sheen), sheen: held(...l.sheen),
    ripples: l.ripples ? white(l.ripples) : hide,
    bubbles: l.bubbles ? g(l.bubbles) : none,
    glow: l.fire ? g([[0, '#d2501a', 0], [0.3, '#d2501a', 0.2], [0.7, '#d2501a', 0.2], [1, '#d2501a', 0]]) : none,
    flames: l.fire ? g([[0, '#ffffff', 0], [0.2, '#ffffff', 0.85], [0.7, '#ffffff', 0.7], [1, '#ffffff', 0]]) : hide,
    ...Object.fromEntries(VAPOURS.map((k) => [`vapour_${k}`, k === el && l.vapour ? white(l.vapour) : hide])),
    haze: l.fire ? g([[0, '#ffffff', 0], [0.3, '#ffffff', 1], [0.7, '#ffffff', 1], [1, '#ffffff', 0]]) : none,
    motes: l.motes ? g(l.motes) : none,
    drain: g([[0, l.margin[0], 0], [0.25, l.margin[0], l.margin[1]], [1, l.margin[0], 0]]),
    sheen_seed_in: none, sheen_seed: none,
  };
  for (const k of LOBES.keys()) { out[`lobe_in_${k}`] = none; out[`lobe_${k}`] = none; }
  for (const k of RAYS.keys()) out[`spot_${k}`] = none;
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, look(l, k)]));

const flat = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const } };
const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0 };
/** Pool layers: grow while seeping in, shrink a little as they drain. */
const SEEP: [number, number][] = [[0, 0.3], [INTRO / (INTRO + P / 2), 1], [1, 1]];
const HOLD: [number, number][] = [[0, 0.97], [1 / 3, 1], [2 / 3, 1], [1, 0.88]];
const ground = (texture: 'disc' | 'soft_circle', order: number) =>
  ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order, material: 'liquid' });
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
/** A pool layer started by the lobe seeds: an intro copy that seeps out, or a loop copy renewed every cycle. */
const poolSub = (id: string, size: [number, number], intro: boolean, order: number, texture: 'disc' | 'soft_circle') => ({
  id: intro ? `${id}_in` : id, sub: true, anchor: 'source' as const, space: 'world' as const, shape: { type: 'point' as const },
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, maxParticles: 12, size, rotation: [0, 360] as [number, number],
  lifetime: intro ? INTRO + P / 2 - SEED : 1.5 * P, sizeOverLifetime: intro ? SEEP : HOLD, render: ground(texture, order),
});

// Draw order: the damp margin, the lobes, the deep middle and the sheen lie on the ground (-2, in that order);
// bubbles and ripples on the surface (-1); flames, vapour and motes above (0, 1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Seeds for the lobes (intro and loop) and the sheen.
  ...LOBES.flatMap(([deg, d], k) => [
    { id: `lobe_in_${k}`, phase: 'intro' as const, ...seed(deg, d, SEED), ...once, maxParticles: 1,
      subEmitters: [{ trigger: 'death' as const, emitter: 'margin_in' }, { trigger: 'death' as const, emitter: 'pool_in' }] },
    { id: `lobe_${k}`, phase: 'loop' as const, ...seed(deg, d, SEED), ...once, loop: true, maxParticles: 2,
      subEmitters: [{ trigger: 'death' as const, emitter: 'margin' }, { trigger: 'death' as const, emitter: 'pool' }] },
  ]),
  { id: 'sheen_seed_in', phase: 'intro', ...seed(205, 0.28, SEED), ...once, maxParticles: 1, subEmitters: [{ trigger: 'death', emitter: 'sheen_in' }] },
  { id: 'sheen_seed', phase: 'loop', ...seed(205, 0.28, SEED), ...once, loop: true, maxParticles: 2, subEmitters: [{ trigger: 'death', emitter: 'sheen' }] },
  poolSub('margin', [R * 1.45, R * 1.6], true, -2, 'soft_circle'),
  poolSub('margin', [R * 1.45, R * 1.6], false, -2, 'soft_circle'),
  poolSub('pool', [R * 0.95, R * 1.15], true, -2, 'disc'),
  poolSub('pool', [R * 0.95, R * 1.15], false, -2, 'disc'),
  // The deep middle: a soft darker heart at the centre.
  { id: 'deep_in', phase: 'intro', ...flat, ...once, maxParticles: 1, lifetime: INTRO + P / 2, size: R * 1.5, rotation: 40, sizeOverLifetime: SEEP, render: ground('soft_circle', -2) },
  { id: 'deep', phase: 'loop', ...flat, ...once, loop: true, maxParticles: 2, lifetime: 1.5 * P, size: R * 1.5, rotation: 40, sizeOverLifetime: HOLD, render: ground('soft_circle', -2) },
  poolSub('sheen', [R * 0.7, R * 0.8], true, -2, 'soft_circle'),
  poolSub('sheen', [R * 0.7, R * 0.8], false, -2, 'soft_circle'),
  // Surface events: seeds along uneven rays, dying at random distances, start a bubble (which bursts into a ripple),
  // a drip ripple or a flame tongue there.
  ...RAYS.map((deg, k) => ({
    id: `spot_${k}`, phase: 'loop' as const, ...seed(deg, R * 0.6, [0.08, 0.6]),
    loop: true, rate: 0.6, bursts: [{ time: (k * 0.53) % 1.6, count: 1 }], maxParticles: 4,
    subEmitters: [
      { trigger: 'death' as const, emitter: 'bubbles' }, { trigger: 'death' as const, emitter: 'ripples' },
      { trigger: 'death' as const, emitter: 'flames' },
    ],
  })),
  {
    // Ripples: a drip (water) or a burst bubble rings out softly on the surface (generated ripple clip, mapped to grey
    // and tinted).
    id: 'ripples', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: BUBBLE, count: 1 }], maxParticles: 16, speed: 0, lifetime: 1.4, size: [0.6, 0.95], rotation: [0, 360],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'horizontal', texture: RIPPLE, blend: 'alpha', intensity: 1, order: -1, material: 'ripple' },
  },
  {
    // Bubbles: swell slowly on the surface, then burst.
    id: 'bubbles', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 16, speed: 0, lifetime: BUBBLE, size: [0.12, 0.2],
    sizeOverLifetime: [[0, 0.15], [0.9, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Fire: a warm under-glow over the burning slick.
    id: 'glow', phase: 'loop', ...flat, loop: true, rate: 1 / 1.5, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    speed: 0, lifetime: 3, size: R * 2.4, render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  {
    // Fire: low flame tongues licking up off the slick (generated torch clip, own colour).
    id: 'flames', sub: true, anchor: 'source', space: 'world', shape: { type: 'point' }, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 20, speed: 0, lifetime: [0.9, 1.3], size: [0.3, 0.55],
    velocity: [0, 0.05, 0], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.7]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.15, material: 'flame' },
  },
  // Vapour: soot smoke rising off the fire, frost mist or toxic gas creeping low (generated puff clip); one layer per
  // element, its material ramp mapping the clip's brightness onto that element's colour.
  ...VAPOURS.map((k): Omit<Emitter, 'colorOverLifetime'> => ({
    id: `vapour_${k}`, phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.5 }, loop: true,
    rate: 1.8, bursts: [{ time: 0, count: 3 }], maxParticles: 10, speed: [0.03, 0.1], lifetime: [3, 3.6], size: [0.75, 1.05],
    rotation: [0, 360], velocity: [0.1, 0.1, 0], sizeOverLifetime: [[0, 0.5], [1, 1.3]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SMOKE, blend: 'alpha', intensity: 1, material: `smoke_${k}` },
  })),
  {
    // Fire: heat haze, one large subtle quad over the slick.
    id: 'haze', phase: 'loop', ...flat, loop: true, rate: 1 / 1.5, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    speed: 0, lifetime: 3, size: R * 1.8, velocity: [0, 0.3, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Motes: embers riding the heat, ice glints, drifting spores, toxic flecks or water glints.
    id: 'motes', phase: 'loop', anchor: 'source', space: 'world', shape: { type: 'sphere', radius: R * 0.6 }, loop: true,
    rate: 9, bursts: [{ time: 0, count: 6 }], maxParticles: 22, speed: [0, 0.1], lifetime: [1, 1.8], size: [0.025, 0.045],
    velocity: [0, 0.45, 0], noise: { strength: 0.5, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // Outro: the damp stain lingers a moment as the pool drains away.
    id: 'drain', phase: 'outro', ...flat, ...once, maxParticles: 1, lifetime: P / 2, size: R * 2.3, rotation: 20,
    sizeOverLifetime: [[0, 1], [1, 0.85]], render: ground('soft_circle', -2),
  },
];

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
    // Liquid: a lobe whose edge warps slowly and irregularly (no ring, no clean circle).
    liquid: { nodes: [{ node: 'distortion', strength: 0.12, scale: 0.8, scroll: [0.01, 0.02] }] },
    ripple: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: [{ t: 0, color: '#9a9a9a', a: 1 }, { t: 1, color: '#ffffff', a: 1 }] }] },
    flame: { nodes: [{ node: 'flipbook', blend: true }, { node: 'soft', distance: 0.25 }] },
    ...Object.fromEntries(VAPOURS.map((k) => [`smoke_${k}`, { nodes: [
      { node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: tintRamp(peak(LOOKS[k]!.vapour!)) }, { node: 'soft', distance: 0.5 },
    ] }])),
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.water![e.id]! }) as Emitter),
  lights: [
    { id: 'seep', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 0.8]], range: 3 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [0.3, 0.95], [0.6, 0.75], [1, 0.8]], range: 3 },
    { id: 'drain', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.8], [1, 0]], range: 3 },
  ],
});
