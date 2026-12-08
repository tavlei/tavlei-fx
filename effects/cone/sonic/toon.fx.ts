// cone/sonic, toon (wind, neutral; damage tier): a channelled sonic blast. Intro: a star flash at the mouth and a fat
// arc that pops out past its size and squashes back. Loop: bold crescent arcs (pieces of one ring, centred on the
// caster) leave the mouth one after another and expand out to the reach, so they stack into a wedge whose width is the
// real reach. Each arc steps down in value as it travels (pale at the mouth, saturated mid, darker at the reach) over a
// dark backing band so it reads on light ground. Lobed air puffs churn behind the mouth and small swirl arcs ride the wedge, one value band
// lower; wind adds carried dust puffs (neutral has none: clean sparks and rings only). Outro: the stream stops, the
// last arcs run out to the reach one after another, each dropping its dark shell (a thinner last step) before it goes; the mouth squashes shut. All alpha with hard
// masks. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const INTRO = 0.2;
const LOOP_END = 2.0;
const END = 2.75;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };

/** A held full-alpha cell of `disc`: flat fill for meshes. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Arc reach (m) at size 1, its angle (deg, the wedge) and its thickness at the middle. */
const R = 1.8;
const ARC = 66;
const W = 0.22;
/** Backing band: this much wider on every side. */
const D = 0.045;
/** rotation3d: Y spins the crescent in its own plane (XZ), X 90 stands it up facing the side camera. */
const UP: [number, number, number] = [90, 0, 0];
const crescent = (radius: number, width: number, arc: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 40 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const bill = (texture: 'disc' | 'flash' | 'puff' | 'star', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }),
});

/** Arc travel: pops out of the mouth past its size, squashes back, then runs evenly to the reach so the arcs stay
 * spaced apart. */
const TRAVEL: [number, number][] = [[0, 0.06], [0.07, 0.3], [0.13, 0.24], [0.2, 0.29], [1, 1.05]];
const ARC_LIFE = 0.6;
const ARC_RATE = 7;

const arcPair = (id: string, o: Partial<Emitter>): Emitter[] => {
  const base = { ...at, shape: { type: 'point' as const }, speed: 0, size: 1, textureSheet: SOLID, rotation3d: UP, colorOverLifetime: [] };
  return [
    { ...base, id: `${id}_back`, ...o, render: crescent(R + D, W + 2 * D, ARC + 4, 1) } as Emitter,
    { ...base, id, ...o, render: crescent(R, W, ARC, 2) } as Emitter,
  ];
};

const emitters: Emitter[] = [
  // ---- Loop: the stacked arcs, a dark backing band under the light arc.
  ...arcPair('arc', {
    phase: 'loop', loop: true, maxParticles: 6, rate: ARC_RATE, bursts: [], lifetime: ARC_LIFE, sizeOverLifetime: TRAVEL,
  }),
  // ---- Intro: one fat arc pops out past its size, squashes back and runs on to the reach.
  ...arcPair('pop_arc', {
    phase: 'intro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }], lifetime: 0.6,
    sizeOverLifetime: [[0, 0.1], [0.2, 0.78], [0.34, 0.56], [0.46, 0.62], [0.75, 0.88], [1, 1.04]],
  }),
  // Swirl lines: short ring arcs at random turns, carried forward through the wedge, shrinking out in steps.
  {
    ...at, id: 'swirl', phase: 'loop', loop: true, maxParticles: 6, rate: 6, bursts: [], lifetime: [0.26, 0.3],
    size: [0.8, 1.0], speed: [0.15, 0.4], shape: { type: 'sphere', radius: 0.12 }, velocity: [2.7, 0, 0],
    rotation3d: [90, [-50, 50], 0], textureSheet: SOLID, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.25, 1], [0.7, 1], [0.8, 0.7], [0.9, 0.4], [1, 0.2]],
    render: crescent(0.3, 0.11, 110, 0),
  },
  // Wind dust: lobed puffs carried along the wedge, a band lower than the arcs (neutral: hidden).
  {
    ...at, id: 'dust', phase: 'loop', loop: true, maxParticles: 10, rate: 8, bursts: [], lifetime: [0.32, 0.38],
    size: [0.14, 0.2], speed: [0.5, 0.9], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    velocity: [2.6, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.25, 1], [0.7, 1], [0.8, 0.65], [0.9, 0.35], [1, 0.1]],
    render: bill('puff', 0),
  },
  // Mouth puffs: lobed air puffs churning behind the mouth disc, each over a bigger dark puff; fixed sizes, so the
  // cloud's edge changes shape frame to frame but not its size.
  {
    ...at, id: 'puff_back', phase: 'loop', loop: true, maxParticles: 4, rate: 20, bursts: [], lifetime: 0.14,
    size: 0.78, speed: 0, rotation: [0, 360], shape: { type: 'point' }, colorOverLifetime: [], render: bill('puff', 2),
  },
  {
    ...at, id: 'puff', phase: 'loop', loop: true, maxParticles: 4, rate: 20, bursts: [], lifetime: 0.14,
    size: 0.66, speed: 0, rotation: [0, 360], shape: { type: 'point' }, colorOverLifetime: [], render: bill('puff', 2),
  },
  // Mouth: a small pale disc over a dark one, held steady through the loop.
  {
    ...at, id: 'mouth_back', phase: 'loop', loop: true, maxParticles: 4, rate: 20, bursts: [], lifetime: 0.16,
    size: 0.4, speed: 0, shape: { type: 'point' }, colorOverLifetime: [], render: bill('disc', 3),
  },
  {
    ...at, id: 'mouth', phase: 'loop', loop: true, maxParticles: 4, rate: 20, bursts: [], lifetime: 0.16,
    size: 0.28, speed: 0, shape: { type: 'point' }, colorOverLifetime: [], render: bill('disc', 4),
  },
  // Intro: the mouth pops open past its size with the flash and settles as the loop takes over.
  {
    ...at, id: 'mouth_pop_back', phase: 'intro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0.03, count: 1 }],
    lifetime: 0.19, size: 0.4, speed: 0, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.45, 1.4], [0.75, 0.9], [1, 0.95]], render: bill('disc', 3),
  },
  {
    ...at, id: 'mouth_pop', phase: 'intro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0.03, count: 1 }],
    lifetime: 0.19, size: 0.28, speed: 0, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.45, 1.4], [0.75, 0.9], [1, 0.95]], render: bill('disc', 4),
  },
  // Intro flash at the mouth: dark star behind a light star, two frames.
  {
    ...at, id: 'flash_back', phase: 'intro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.14, size: 1.0, speed: 0, rotation: 30, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.6, 0.9], [1, 0.3]], render: bill('flash', 3),
  },
  {
    ...at, id: 'flash', phase: 'intro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.14, size: 0.75, speed: 0, rotation: 0, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.6, 0.9], [1, 0.2]], render: bill('flash', 4),
  },
  // ---- Outro: the mouth puffs and disc close with a last squash, shrinking in steps after the stream stops.
  {
    ...at, id: 'close_puff_back', phase: 'outro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.26, size: 0.78, speed: 0, rotation: 40, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.15, 1.15], [0.4, 0.75], [0.6, 0.45], [0.8, 0.2], [1, 0]], render: bill('puff', 2),
  },
  {
    ...at, id: 'close_puff', phase: 'outro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.26, size: 0.66, speed: 0, rotation: 40, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.15, 1.15], [0.4, 0.7], [0.6, 0.4], [0.8, 0.15], [1, 0]], render: bill('puff', 2),
  },
  {
    ...at, id: 'close_back', phase: 'outro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.3, size: 0.4, speed: 0, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.15, 1.25], [0.4, 0.8], [0.6, 0.5], [0.8, 0.25], [1, 0]], render: bill('disc', 3),
  },
  {
    ...at, id: 'close', phase: 'outro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.3, size: 0.28, speed: 0, shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.15, 1.25], [0.4, 0.75], [0.6, 0.4], [0.8, 0.15], [1, 0]], render: bill('disc', 4),
  },
];

const look = (p: Palette, dust: boolean): Record<string, Gradient> => ({
  // The dark shell drops off before the arc does: the arc thins one step, then goes.
  arc_back: bandsAt([[0, p[0], 1], [0.9, p[0], 0]]),
  arc: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1], [0.86, p[1], 1]]),
  pop_arc_back: bandsAt([[0, p[0], 1], [0.9, p[0], 0]]),
  pop_arc: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1], [0.88, p[1], 1]]),
  swirl: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
  dust: dust ? bandsAt([[0, p[1], 1], [0.7, p[0], 1]]) : HIDDEN,
  puff_back: bandsAt([[0, p[0], 1]]),
  puff: bandsAt([[0, p[2], 1]]),
  mouth_back: bandsAt([[0, p[1], 1]]),
  mouth: bandsAt([[0, p[3], 1]]),
  mouth_pop_back: bandsAt([[0, p[1], 1]]),
  mouth_pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  close_puff_back: bandsAt([[0, p[0], 1]]),
  close_puff: bandsAt([[0, p[2], 1]]),
  close_back: bandsAt([[0, p[1], 1]]),
  close: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
});

const LOOKS: Record<string, Record<string, Gradient>> = {
  wind: look(RAMPS.wind!, true),
  neutral: look(RAMPS.neutral!, false),
};

export default defineEffect({
  id: 'cone/sonic',
  style: 'toon',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOKS.wind![e.id]! })),
});
