// muzzle/minigun, realistic (basic, physical): the firing of a rotary minigun at the barrel cluster, pointing at `to`.
// A loop: the first round out of clear air (intro), a steady rotating stream (loop) and two last rounds (outro), after
// which the brass lands and the smoke drifts off and thins, so the last frame is as clear as the first. Three barrels
// fire in turn, one round every 0.04 s, so the flash stutters and twists: each barrel has its own flash shape (a level
// cone with an up prong, a down-tilted spear, a short wide cone with two prongs), built from noise-eroded petals in a
// saturated warm orange alpha body that reads on a light background, a pale inner tongue and a white-hot additive slit
// core; a petal drifts slowly back so its stretched tail lies forward along the bore. Under it a steady smoke jet
// (textures/procedural/smoke_plume.png on a top-lit smoke ramp, lighter top, darker underside): small stretched sprites
// streamed down the line, curling with noise, and bigger, thinner ones rising off it. A stream of hot metal sparks
// with brass-amber tails is spat down the line and arcs down; brass casings (short brass streaks) are kicked out
// down and back and skip once; a small heat-haze quad shimmers over the barrels.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> warm smoke: a dark grey-brown underside and a lit, paler top. */
const SMOKE: Gradient = g([[0, '#2e2925', 1], [0.45, '#544b43', 1], [1, '#968b80', 1]]);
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
const PERIOD = 24 * SHOT; // one loop period: 24 rounds, 8 per barrel
const OUTRO = 0.6;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + OUTRO;

type Phase = 'intro' | 'loop' | 'outro';
/** Barrel k of 3 fires rounds k, k + 3, ... of the 24 in a period. */
const rounds = (k: number) => [0, 1, 2, 3, 4, 5, 6, 7].map((j) => (k + 3 * j) * SHOT);
/** Petal [vx, vy, size, stretch]: drifts slowly along v; its stretched tail lies opposite, so vx < 0 points forward. */
type Petal = [vx: number, vy: number, size: number, stretch: number];
/** Each barrel's own flash shape (the first petal is the lead, down the bore). */
const BARREL: Petal[][] = [
  [[-1.5, -0.05, 0.24, 0.5], [-0.7, -0.6, 0.14, 0.5]], // A: level cone, one prong up
  [[-1.7, 0.25, 0.2, 0.5], [-0.6, 0.6, 0.12, 0.45]], // B: down-tilted spear, a prong down
  [[-1.1, 0, 0.28, 0.45], [-0.55, -0.6, 0.15, 0.45], [-0.6, 0.55, 0.14, 0.45]], // C: short wide cone, two prongs
];
/** One barrel's flash at `times`: orange petal bodies (two coincident sprites each, so they hold on light), a pale
 * inner tongue down the lead petal and a white-hot additive slit core. */
const flash = (id: string, phase: Phase, times: number[], shape: Petal[]): Emitter[] => {
  const base = { phase, ...at, loop: phase === 'loop', rate: 0, speed: 0, space: 'local' as const, shape: { type: 'point' as const } };
  const [lead] = shape;
  return [
    ...shape.map(([vx, vy, size, stretch], j): Emitter => ({
      ...base, id: `${id}_petal${j + 1}`, maxParticles: 4, bursts: times.map((time) => ({ time, count: 2 })),
      lifetime: FLASH, size, velocity: [vx, vy, 0], colorOverLifetime: BODY, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
    })),
    {
      ...base, id: `${id}_tongue`, maxParticles: 2, bursts: times.map((time) => ({ time, count: 1 })), lifetime: FLASH,
      size: lead![2] * 0.5, velocity: [lead![0] * 0.85, lead![1], 0], colorOverLifetime: TONGUE, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch: lead![3], texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'lick', order: 1 },
    },
    {
      ...base, id: `${id}_core`, maxParticles: 2, bursts: times.map((time) => ({ time, count: 1 })), lifetime: FLASH,
      size: 0.11, velocity: [-0.6, lead![1] * 0.5, 0], colorOverLifetime: CORE, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'additive', intensity: 2.3, order: 2 },
    },
  ];
};

type Bursts = { time: number; count: number }[];
/** Smoke jet: small plume sprites streamed down the line at `v`, curling with noise; the stretched tail fills the line
 * back toward the barrel. `life` lets an intro burst prewarm it (short-lived sprites already mid-life). */
const jet = (id: string, phase: Phase, rate: number, bursts: Bursts, v: [number, number, number],
  life: [number, number] = [0.45, 0.6], a = 0.42): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 36, bursts,
  lifetime: life, speed: [0.05, 0.2], size: [0.2, 0.3], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: v, gravity: -0.4,
  noise: { strength: 0.1, frequency: 1.4, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: white([[0, 0], [0.1, a], [0.55, a * 0.7], [1, 0]]), sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 2.2]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'stretched', stretch: 0.06, texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
});
/** Hot metal sparks spat down the firing line, mixed lengths, arcing down. */
const sparks = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[] = []): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 40, bursts,
  lifetime: [0.16, 0.32], speed: [0.4, 1.8], size: [0.03, 0.05], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: [5.5, 0.6, 0], gravity: 8, colorOverLifetime: SPARK, sizeOverLifetime: [[0, 1], [1, 0.6]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'alpha', intensity: 1.5 },
});
/** Brass casings kicked out down and back, skipping once (short brass streaks, no mesh). */
const casings = (id: string, phase: Phase, rate: number, bursts: Bursts = [], speed: [number, number] = [0.2, 0.6]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 24, bursts,
  lifetime: [0.5, 0.65], speed, size: 0.05,
  shape: { type: 'point' }, space: 'world', velocity: [-1.3, 1.2, 0.5], gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.4 }, colorOverLifetime: CASING_C,
  render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});
/** Heat haze: a subtle shimmering quad over the barrels. */
const shimmer = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 4, bursts, speed: 0,
  lifetime: 0.45, size: 0.8, shape: { type: 'point' }, space: 'world', velocity: [0.4, 0.3, 0],
  colorOverLifetime: white([[0, 0], [0.2, 0.8], [1, 0]]), sizeOverLifetime: [[0, 0.8], [1, 1.2]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
});

const FAST: [number, number, number] = [4.2, 0.4, 0];
const RISE: [number, number, number] = [2.0, 1.1, 0];
// Draw order: smoke and heat haze (-1); casings and sparks; petals and tongues (1); cores (2).
const emitters: Emitter[] = [
  // Intro (one step): the first round fires out of clear air.
  shimmer('shimmer_in', 'intro', 0, [{ time: 0, count: 1 }]),
  ...flash('in', 'intro', [0], BARREL[0]!),
  // Loop: one round every SHOT from three barrels in turn, each its own flash shape.
  jet('jet', 'loop', 45, [], FAST),
  jet('rise', 'loop', 16, [], RISE, [0.55, 0.7], 0.32),
  shimmer('shimmer', 'loop', 0, [0, 0.24, 0.48, 0.72].map((time) => ({ time, count: 1 }))),
  casings('casings', 'loop', 25),
  sparks('sparks', 'loop', 100),
  ...flash('a', 'loop', rounds(0), BARREL[0]!),
  ...flash('b', 'loop', rounds(1), BARREL[1]!),
  ...flash('c', 'loop', rounds(2), BARREL[2]!),
  // Outro (wind-down): the last two rounds with their sparks and casings, then nothing is fed any more: the brass
  // lands and the smoke jet drifts off and thins out, so the last frame is as clear as the first and the loop can
  // restart without a jump.
  ...flash('out_a', 'outro', [0], BARREL[0]!),
  ...flash('out_b', 'outro', [SHOT], BARREL[1]!),
  jet('jet_out', 'outro', 0, [{ time: 0, count: 2 }, { time: SHOT, count: 2 }], FAST),
  casings('casings_out', 'outro', 0, [{ time: 0, count: 1 }, { time: SHOT, count: 1 }]),
  sparks('sparks_out', 'outro', 0, [{ time: 0, count: 4 }, { time: SHOT, count: 4 }]),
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
    // Flame tongue: a soft blob warped and noise-eroded so its edge is ragged, never a clean ellipse.
    lick: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.5, scroll: [0.3, 0], octaves: 2, seed: 3 },
      { node: 'dissolve', from: 0, to: 0.14, edge: 0.2, edgeColor: '#9a4a1c' },
      { node: 'soft', distance: 0.2 },
    ] },
    // The plume atlas is white: its brightness picks the smoke ramp.
    smoke: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'distortion', strength: 0.06, scale: 1.5, scroll: [0.1, 0.2] },
      { node: 'ramp', input: 'luma', gradient: SMOKE },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'loop', color: '#f2c98a', intensity: [[0, 1.3], [0.25, 1.0], [0.5, 1.3], [0.75, 1.0], [1, 1.3]], range: 0.9 }],
});
