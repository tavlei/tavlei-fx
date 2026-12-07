// impact/resist, toon (neutral, basic): a weak, resisted hit. A small dull star pops at the contact over a dark backing
// star, three unequal slate crescents glance off to the sides and shrink out, three small lobed puffs (each with a darker outline shell)
// bump out and shrink away, and a few short clean sparks flick off. Short, so rapid hits do not pile up.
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
  [[-1.3, 0.65, 0], 20, 0.4],
  [[1.35, 0.85, 0], 75, 0.36],
  [[0.1, 1.5, 0], 140, 0.44],
];
const PUFF_LIFE = 0.4;
/** Bump out, settle, shrink away to nothing. */
const PUFF_SIZE: [number, number][] = [[0, 0.5], [0.15, 1.15], [0.4, 1], [1, 0]];
const SHELL = 1.32;
/** Glancing deflection arcs: velocity (m/s), rotation (deg), size. Off-centre and unequal so the hit does not read as a badge. */
const ARCS: [v: [number, number, number], rot: number, size: number][] = [
  [[-4.2, 1.5, 0], -20, 0.62],
  [[3.6, -0.6, 0], 190, 0.46],
  [[0.9, -3.2, 0], 75, 0.36],
];
const ARC_LIFE = 0.21;
/** Snap out past the star, hold, shrink to nothing over the last 2-3 frames (no alpha fade). */
const ARC_SIZE: [number, number][] = [[0, 0.45], [0.15, 1.2], [0.5, 1], [1, 0]];
const ARC_SHELL = 1.22;

const build = (p: Palette): Emitter[] => [
  // Dark shells under everything (order 0): puff and arc outlines.
  ...PUFFS.map(([v, rot, size], i) => em({
    id: `puff_back_${i}`, phase: 'impact', lifetime: PUFF_LIFE, size: size * SHELL, rotation: rot, velocity: v,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]), sizeOverLifetime: PUFF_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  })),
  ...ARCS.map(([v, rot, size], i) => em({
    id: `arc_back_${i}`, phase: 'impact', lifetime: ARC_LIFE, size: size * ARC_SHELL, rotation: rot, velocity: v,
    bursts: [{ time: 0.012, count: 1 }], colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: ARC_SIZE,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  })),
  // Bodies (order 1): puffs, the arcs and the sparks.
  ...PUFFS.map(([v, rot, size], i) => em({
    id: `puff_${i}`, phase: 'impact', lifetime: PUFF_LIFE, size, rotation: rot, velocity: v,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1]]), sizeOverLifetime: PUFF_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  })),
  ...ARCS.map(([v, rot, size], i) => em({
    id: `arc_${i}`, phase: 'impact', lifetime: ARC_LIFE - 0.01, size, rotation: rot, velocity: v,
    bursts: [{ time: 0.015, count: 1 }], colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]), sizeOverLifetime: ARC_SIZE,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  })),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.18, 0.26], size: [0.09, 0.12], speed: [3.4, 4.6], maxParticles: 8,
    bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0, 0.8, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.25]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The contact (order 2..3): a dull star over a dark backing star, a small light core; pops and shrinks.
  em({
    id: 'core_back', phase: 'impact', lifetime: 0.15, size: 0.8, rotation: 12,
    colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.55, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.13, size: 0.5, rotation: 12,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.65, p[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.25], [0.55, 0.9], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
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
