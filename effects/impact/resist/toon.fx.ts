// impact/resist, toon (neutral, basic): a weak, resisted hit. A dull star pops at the contact over a dark backing star,
// the blow glances off as one fat slate ricochet blade flying up and away (three bands, it shrinks out whole), three
// lobed puffs (each with a darker outline shell) bump out and shrink away, and a few fat chips flick off. Short, so rapid hits do not pile up.
// Alpha-blended flat bands with darker outer bands so it reads on a light background; no additive layers.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Every puff is its own emitter pair (shell + body) with a fixed velocity and rotation: two emitters with random spawn
// would not put a shell around its body.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Neutral as a cool slate ramp, dark to light (a pure grey ramp reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Puffs: velocity (m/s), rotation (deg), size. */
const PUFFS: [v: [number, number, number], rot: number, size: number][] = [
  [[-1.7, 0.85, 0], 20, 0.6],
  [[1.75, 1.0, 0], 75, 0.54],
  [[0.1, 1.9, 0], 140, 0.66],
];
const PUFF_LIFE = 0.4;
/** Bump out, settle, shrink away to nothing. */
const PUFF_SIZE: [number, number][] = [[0, 0.5], [0.15, 1.15], [0.4, 1], [1, 0]];
const SHELL = 1.32;
/** The glance: one ricochet blade (the `streak` mask, round head along +x) flying off up and right along its own axis.
 * A billboard, not a stretched quad, so it shrinks out whole (length and width together): no hairline tail. */
const GLANCE_V: [number, number, number] = [4.2, 3.0, 0];
const GLANCE_ROT = (Math.atan2(GLANCE_V[1], GLANCE_V[0]) * 180) / Math.PI;
const GLANCE_LIFE = 0.24;
const GLANCE_SIZE: [number, number][] = [[0, 0.5], [0.12, 1.15], [0.3, 1], [0.7, 0.75], [1, 0]];

const build = (p: Palette): Emitter[] => [
  // Dark shells under everything (order 0): puff outlines.
  ...PUFFS.map(([v, rot, size], i) => em({
    id: `puff_back_${i}`, phase: 'impact', lifetime: PUFF_LIFE, size: size * SHELL, rotation: rot, velocity: v,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]), sizeOverLifetime: PUFF_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  })),
  // Bodies (order 1): puffs and the chips.
  ...PUFFS.map(([v, rot, size], i) => em({
    id: `puff_${i}`, phase: 'impact', lifetime: PUFF_LIFE, size, rotation: rot, velocity: v,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1]]), sizeOverLifetime: PUFF_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // The ricochet blade: dark shell, mid body, light core (order 2..4, over the puffs so the bands stack), flying off together.
  ...([['glance_back', p[0], p[1], 1.8, 2], ['glance', p[2], p[2], 1.45, 3], ['glance_core', p[4], p[3], 0.85, 4]] as const).map(([id, c0, c1, size, order]) => em({
    id, phase: 'impact', lifetime: GLANCE_LIFE, size, rotation: GLANCE_ROT, velocity: GLANCE_V, bursts: [{ time: 0.01, count: 1 }],
    colorOverLifetime: bandsAt([[0, c0, 1], [0.5, c1, 1]]), sizeOverLifetime: GLANCE_SIZE,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
  })),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.18, 0.24], size: [0.15, 0.19], speed: [3.0, 4.0], maxParticles: 6,
    bursts: [{ time: 0.02, count: 4 }], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0, 0.8, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.025, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The contact (order 5..6): a dull star over a dark backing star, a small light core; pops and shrinks.
  em({
    id: 'core_back', phase: 'impact', lifetime: 0.15, size: 1.2, rotation: 12,
    colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.55, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.13, size: 0.75, rotation: 12,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.65, p[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.25], [0.55, 0.9], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
  }),
];

export default defineEffect({
  id: 'impact/resist',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.41,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.06 },
    { name: 'dissipation', start: 0.06, end: 0.41 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: Object.fromEntries(build(NEUTRAL).map((e) => [e.id, e.colorOverLifetime])) } },
  emitters: build(NEUTRAL),
});
