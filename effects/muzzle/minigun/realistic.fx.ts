// muzzle/minigun, realistic (basic, physical): the firing of a rotary minigun at the barrel cluster, pointing at `to`.
// A loop that reads continuous across the seam: the intro fires the first round with the smoke jet and the brass arc
// already spread down the line (prewarm), the loop fires one round every 0.04 s, and the outro keeps firing to the last
// frame. Every round has its own flash: one of six petal sets (a level cone with an up prong, a down-tilted spear, a
// short wide cone with two prongs, a lone spear with a back stub, a four-petal star, a tilted cone with a long prong up)
// plus a random jitter per petal, so no two shots match. A flash is a soft hot-gas body (an orange billboard), noise-
// warped petals in a saturated warm orange alpha body that reads on a light background, a pale inner tongue down the
// lead petal and a white-hot additive slit core; a petal drifts slowly back so its stretched tail lies forward along
// the bore. Under it a two-layer smoke jet lit from above (textures/procedural/smoke_plume.png): a darker grey-brown
// base streamed low down the line and sinking, and a paler upper layer rising off it, both curling with noise. A stream
// of hot metal sparks with brass-amber tails is spat down the line and arcs down; brass casings (short brass streaks)
// are kicked out down and back and skip once; a small heat-haze quad shimmers over the barrels.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> smoke, lit from above: the sinking base layer is darker, the rising top layer paler; the darkest
 * value stays a mid grey-brown, so no dark line detail shows on a light background. */
const SMOKE_BASE: Gradient = g([[0, '#403a35', 1], [1, '#5e5750', 1]]);
const SMOKE_TOP: Gradient = g([[0, '#746c64', 1], [1, '#9a928a', 1]]);
/** Hot-gas body: a soft orange glow behind the petals, cooling. */
const GAS = g([[0, '#f5b040', 0.95], [0.5, '#e07a1c', 0.75], [1, '#9a4a1c', 0]]);
/** Petal body: saturated warm orange, alpha ~1, cooling to a dull brown edge. */
const BODY = g([[0, '#f0a030', 1], [0.45, '#e07a1c', 1], [0.8, '#b0521a', 0.85], [1, '#7a3a18', 0]]);
/** Inner tongue: pale yellow-white, then orange. */
const TONGUE = g([[0, P[4], 1], [0.35, P[3], 1], [0.75, '#f5b040', 0.9], [1, '#e88a2a', 0]]);
const CORE = g([[0, P[4], 1], [0.5, P[4], 0.85], [1, P[3], 0]]);
const SPARK = g([[0, P[4], 1], [0.25, P[3], 1], [0.55, '#e8962e', 1], [0.8, '#9a5222', 1], [1, '#6a3a1c', 0]]);
const CASING_C = g([[0, '#e0b066', 1], [0.85, '#a8783c', 1], [1, '#a8783c', 0]]);
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SHRINK: [number, number][] = [[0, 0.9], [0.3, 1], [0.75, 0.6], [1, 0.25]];
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

const INTRO = 0.03;
const SHOT = 0.04; // seconds between rounds
/** Flash life: a bit longer than SHOT, so one round's flash still glows (cooling) when the next fires. */
const FLASH = 0.065;
const PERIOD = 24 * SHOT; // one loop period: 24 rounds
const OUTRO = 3 * SHOT; // keeps firing to the last frame
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + OUTRO;

type Phase = 'intro' | 'loop' | 'outro';
/** Petal set k of 6 fires rounds k, k + 6, k + 12, k + 18 of the 24 in a period. */
const rounds = (k: number) => [0, 1, 2, 3].map((j) => (k + 6 * j) * SHOT);
/** Petal [vx, vy, size, stretch]: drifts slowly along v; its stretched tail lies opposite, so vx < 0 points forward. */
type Petal = [vx: number, vy: number, size: number, stretch: number];
/** Six petal sets (the first petal is the lead, down the bore); each petal also gets a random jitter per shot. */
const SET: Petal[][] = [
  [[-1.5, -0.05, 0.26, 0.5], [-0.7, -0.6, 0.15, 0.5]], // level cone, one prong up
  [[-1.7, 0.25, 0.22, 0.5], [-0.6, 0.6, 0.13, 0.45]], // down-tilted spear, a prong down
  [[-1.1, 0, 0.3, 0.45], [-0.55, -0.6, 0.16, 0.45], [-0.6, 0.55, 0.15, 0.45]], // short wide cone, two prongs
  [[-1.9, -0.12, 0.2, 0.55], [0.4, 0.2, 0.11, 0.4]], // lone spear, a stub kicked back
  [[-1.3, 0.1, 0.27, 0.5], [-0.9, -0.4, 0.16, 0.5], [-0.8, 0.45, 0.14, 0.45], [0.35, -0.3, 0.1, 0.4]], // four-petal star
  [[-1.2, -0.3, 0.24, 0.5], [-0.5, -0.7, 0.17, 0.5]], // tilted cone, a long prong up
];
/** One petal set's flash at `times`: a soft hot-gas body, orange petal bodies (two coincident sprites each, so they hold
 * on light), a pale inner tongue down the lead petal and a white-hot additive slit core. */
const flash = (id: string, phase: Phase, times: number[], shape: Petal[]): Emitter[] => {
  const base = { phase, ...at, loop: phase === 'loop', rate: 0, speed: 0, space: 'local' as const, shape: { type: 'point' as const } };
  const once = (count: number) => times.map((time) => ({ time, count }));
  const [lead] = shape;
  return [
    {
      ...base, id: `${id}_gas`, maxParticles: 2, bursts: once(1), lifetime: FLASH, size: 0.3, rotation: [0, 360],
      velocity: [1.2, 0, 0], colorOverLifetime: GAS, sizeOverLifetime: SHRINK,
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
    },
    ...shape.map(([vx, vy, size, stretch], j): Emitter => ({
      ...base, id: `${id}_petal${j + 1}`, maxParticles: 4, bursts: once(2), speed: [0, 0.35],
      lifetime: FLASH, size, velocity: [vx, vy, 0], colorOverLifetime: BODY, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
    })),
    {
      ...base, id: `${id}_tongue`, maxParticles: 2, bursts: once(1), lifetime: FLASH,
      size: lead![2] * 0.5, velocity: [lead![0] * 0.85, lead![1], 0], colorOverLifetime: TONGUE, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch: lead![3], texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'lick', order: 1 },
    },
    {
      ...base, id: `${id}_core`, maxParticles: 2, bursts: once(1), lifetime: FLASH,
      size: 0.16, velocity: [-0.6, lead![1] * 0.5, 0], colorOverLifetime: CORE, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'additive', intensity: 2.5, order: 2 },
    },
  ];
};

type Bursts = { time: number; count: number }[];
type V = [number, number, number];
/** Smoke layer: plume billboards streamed down the line at `v`, curling with noise. `low` is the darker base that
 * sinks; otherwise the paler top layer that rises. `life` lets an intro burst prewarm it (short-lived sprites). */
const smoke = (id: string, phase: Phase, rate: number, bursts: Bursts, v: V, low: boolean,
  life: [number, number] = [0.45, 0.6], a = 0.52, k = 1): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 48, bursts,
  lifetime: life, speed: [0.05, 0.25], size: low ? [0.26 * k, 0.36 * k] : [0.3 * k, 0.42 * k], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: v, gravity: low ? 0.5 : -0.9,
  noise: { strength: 0.12, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: white([[0, 0], [0.1, a], [0.55, a * 0.7], [1, 0]]), sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 2.1]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: low ? 'smoke_base' : 'smoke_top', order: -1 },
});
/** Hot metal sparks spat down the firing line, mixed lengths, arcing down. */
const sparks = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[] = []): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 40, bursts,
  lifetime: [0.16, 0.32], speed: [0.4, 1.8], size: [0.03, 0.05], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: [5.5, 0.6, 0], gravity: 8, colorOverLifetime: SPARK, sizeOverLifetime: [[0, 1], [1, 0.6]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'alpha', intensity: 1.5 },
});
/** Brass casings kicked out down and back, skipping once (short brass streaks, no mesh). */
const casings = (id: string, phase: Phase, rate: number, bursts: Bursts = [], v: V = [-1.3, 1.2, 0.5],
  life: [number, number] = [0.5, 0.65], stretch = 0.03): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 24, bursts,
  lifetime: life, speed: [0.2, 0.6], size: 0.05,
  shape: { type: 'point' }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.4 }, colorOverLifetime: CASING_C,
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});
/** Heat haze: a subtle shimmering quad over the barrels. */
const shimmer = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 4, bursts, speed: 0,
  lifetime: 0.45, size: 0.8, shape: { type: 'point' }, space: 'world', velocity: [0.4, 0.3, 0],
  colorOverLifetime: white([[0, 0], [0.2, 0.8], [1, 0]]), sizeOverLifetime: [[0, 0.8], [1, 1.2]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
});

const BASE_V: V = [3.8, 0.1, 0];
const TOP_V: V = [2.4, 1.0, 0];
const one = [{ time: 0, count: 1 }];
// Draw order: smoke and heat haze (-1); casings and sparks; gas, petals and tongues (1); cores (2).
const emitters: Emitter[] = [
  // Intro (one step): the first round, with the smoke jet and the brass arc prewarmed: very short-lived sprites thrown
  // fast at several speeds, so on the first frame they already lie along the line like the loop's own.
  ...([[10, 0], [20, 0.2], [32, 0.4], [44, 0.6]] as const).map(([x, y], i) => smoke(`base_in${i + 1}`, 'intro', 0,
    [{ time: 0, count: 3 }], [x, y, 0], true, [0.05, 0.06], 0.4, 1.8)),
  ...([[9, 4], [18, 8], [28, 12]] as const).map(([x, y], i) => smoke(`top_in${i + 1}`, 'intro', 0,
    [{ time: 0, count: 2 }], [x, y, 0], false, [0.05, 0.06], 0.34, 1.8)),
  ...([[-6, 2], [-12, -4], [-17, -14], [-21, -26]] as const).map(([x, y], i) => casings(`casing_in${i + 1}`, 'intro', 0,
    one, [x, y, 0], [0.05, 0.06], 0.002)),
  sparks('sparks_in', 'intro', 0, [{ time: 0, count: 6 }]),
  shimmer('shimmer_in', 'intro', 0, one),
  ...flash('in', 'intro', [0], SET[0]!),
  // Loop: one round every SHOT, each from the next petal set.
  smoke('base', 'loop', 50, [], BASE_V, true),
  smoke('top', 'loop', 28, [], TOP_V, false, [0.55, 0.7], 0.46),
  shimmer('shimmer', 'loop', 0, [0, 0.24, 0.48, 0.72].map((time) => ({ time, count: 1 }))),
  casings('casings', 'loop', 25),
  sparks('sparks', 'loop', 100),
  ...SET.flatMap((set, k) => flash(`r${k + 1}`, 'loop', rounds(k), set)),
  // Outro: keeps firing (the next three sets) and feeding smoke, sparks and brass to the last frame, so it matches the
  // first and the loop has no dead gap.
  ...flash('out1', 'outro', [0], SET[0]!),
  ...flash('out2', 'outro', [SHOT], SET[1]!),
  ...flash('out3', 'outro', [2 * SHOT], SET[2]!),
  smoke('base_out', 'outro', 50, [], BASE_V, true),
  smoke('top_out', 'outro', 28, [], TOP_V, false, [0.55, 0.7], 0.46),
  casings('casings_out', 'outro', 25),
  sparks('sparks_out', 'outro', 100),
];

export default defineEffect({
  id: 'muzzle/minigun',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    // Flame petal and gas: a soft blob warped by noise so its edge is ragged, never a clean ellipse; no dissolve, so
    // no dark knotted lines.
    lick: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0.4, 0] },
      { node: 'soft', distance: 0.2 },
    ] },
    // The plume atlas is white: its brightness picks the layer's smoke ramp; a light warp softens the cell edges.
    smoke_base: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'distortion', strength: 0.03, scale: 1.2, scroll: [0.1, 0.2] },
      { node: 'ramp', input: 'luma', gradient: SMOKE_BASE },
      { node: 'soft', distance: 0.3 },
    ] },
    smoke_top: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'distortion', strength: 0.03, scale: 1.2, scroll: [0.1, 0.2] },
      { node: 'ramp', input: 'luma', gradient: SMOKE_TOP },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'loop', color: '#f2c98a', intensity: [[0, 1.3], [0.25, 1.0], [0.5, 1.3], [0.75, 1.0], [1, 1.3]], range: 0.9 }],
});
