// telegraph/track_marker, toon, neutral (idle): a lock-on marker on the ground under a tracked target. A wide square
// frame snaps in round the target and closes in three hard clicks while a small diamond frame opens out to meet it;
// on the third click they lock, flash, and a near-white diamond pip pops in the centre and blinks. When the hit
// resolves both frames collapse into the pip, a six-ray burst pops flat on the ground and a few clean sparks fly out;
// the burst fades last. Every part is a light stroke on a dark back. Rendered from the elevated rig view.
//
// The frames are procedural rings with 4 segments (a diamond; yawed 45 degrees, a square). `FLAT` samples the inner
// cell of `disc`, so a mesh is one solid colour. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral (dark outline, mid body, near-white core), the same ramp as the shipped telegraph/circle. */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const TELEGRAPH = 1.6;
const IMPACT = 1.8;
const END = 2.3;
/** Click times (s): the frames step in on each; the third is the lock. */
const CLICKS = [0.42, 0.78, 1.14];
const LOCK = CLICKS[2]!;
const FRAME_LIFE = 1.74;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** A size curve from keys in seconds over a particle life. */
const secs = (life: number, keys: [number, number][]): Curve => keys.map(([t, s]) => [Math.min(1, t / life), s]);
/** Stepped size: from `a`, a hard click to each of `steps` at CLICKS with an overshoot, then collapse after the hit. */
function clicks(start: number, steps: number[], pop: number): Curve {
  const k: [number, number][] = [[0, start * 1.15], [0.06, start * 0.97], [0.1, start]];
  let prev = start;
  steps.forEach((s, i) => {
    const t = CLICKS[i]!;
    k.push([t - 0.01, prev], [t + 0.03, s + (s - prev) * pop], [t + 0.08, s]);
    prev = s;
  });
  k.push([TELEGRAPH + 0.005, prev], [TELEGRAPH + 0.06, prev * 0.45], [FRAME_LIFE, 0.08]);
  return secs(FRAME_LIFE, k);
}
const OUTER = clicks(1.75, [1.48, 1.24, 1.04], 0.3);
const INNER = clicks(0.36, [0.52, 0.68, 0.86], 0.6);

const frame = (inner: number, outer: number, yaw: number) => ({
  textureSheet: FLAT,
  rotation3d: [0, yaw, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 4 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  },
});

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  } as Emitter;
}

const look = (p: Palette): Record<string, Gradient> => {
  const l = (t: number) => t / FRAME_LIFE;
  // Frames: light strokes that flash near-white on the lock and go mid as they collapse.
  const stroke = bandsAt([[0, p[3], 1], [l(LOCK), p[4], 1], [l(LOCK + 0.14), p[3], 1], [l(TELEGRAPH + 0.06), p[2], 0.7]]);
  const back = bandsAt([[0, p[0], 0.9], [l(TELEGRAPH + 0.06), p[0], 0.5]]);
  const pipLife = END - LOCK - 0.25;
  const pl = (t: number) => (t - LOCK) / pipLife;
  return {
    area: bandsAt([[0, p[2], 0.2], [l(LOCK), p[3], 0.3], [l(TELEGRAPH + 0.02), p[2], 0.12]]),
    outer_back: back,
    inner_back: back,
    outer: stroke,
    inner: stroke,
    pip_back: bandsAt([[0, p[0], 0.95], [pl(TELEGRAPH + 0.1), p[0], 0.6]]),
    pip: bandsAt([[0, p[4], 1], [pl(1.32), p[3], 1], [pl(1.42), p[4], 1], [pl(TELEGRAPH + 0.1), p[3], 0.7]]),
    burst_back: bandsAt([[0, p[0], 0.85], [0.35, p[0], 0.55], [0.7, p[0], 0.2]]),
    burst: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.55, p[2], 0.6], [0.8, p[2], 0.25]]),
    sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
  };
};

const emitters: Emitter[] = [
  // A faint diamond area under the target, sized with the inner frame.
  em({ id: 'area', phase: 'telegraph', lifetime: FRAME_LIFE, size: 1, sizeOverLifetime: INNER, ...frame(0, 0.98, 0) }),
  // Frames: dark backs, then light strokes. The square closes in, the diamond opens out; they meet on the lock.
  em({ id: 'outer_back', phase: 'telegraph', lifetime: FRAME_LIFE, size: 1, sizeOverLifetime: OUTER, ...frame(0.87, 1.05, 45) }),
  em({ id: 'inner_back', phase: 'telegraph', lifetime: FRAME_LIFE, size: 1, sizeOverLifetime: INNER, ...frame(0.62, 1.12, 0) }),
  em({ id: 'outer', phase: 'telegraph', lifetime: FRAME_LIFE, size: 1, sizeOverLifetime: OUTER, ...frame(0.905, 1, 45) }),
  em({ id: 'inner', phase: 'telegraph', lifetime: FRAME_LIFE, size: 1, sizeOverLifetime: INNER, ...frame(0.7, 1, 0) }),
  // The lock pip: a near-white diamond on a dark diamond that pops in on the lock and blinks once before the hit.
  em({
    id: 'pip_back', phase: 'telegraph', lifetime: END - LOCK - 0.25, size: 0.3, bursts: [{ time: LOCK, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.05, 1.3], [0.1, 1], [0.27, 1], [0.31, 1.25], [0.35, 1], [0.55, 1], [0.6, 1.3], [1, 0.4]], ...frame(0, 1, 0),
  }),
  em({
    id: 'pip', phase: 'telegraph', lifetime: END - LOCK - 0.25, size: 0.2, bursts: [{ time: LOCK, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.05, 1.3], [0.1, 1], [0.27, 1], [0.31, 1.25], [0.35, 1], [0.55, 1], [0.6, 1.3], [1, 0.4]], ...frame(0, 1, 0),
  }),
  // Impact: a flat six-ray burst pops on the ground as the frames collapse, with a few clean sparks.
  em({
    id: 'burst_back', phase: 'impact', lifetime: 0.6, size: 2.1, bursts: [{ time: 0.04, count: 1 }], rotation: 15,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.12], [0.16, 1], [1, 0.8]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'burst', phase: 'impact', lifetime: 0.6, size: 1.8, bursts: [{ time: 0.04, count: 1 }], rotation: 15,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.12], [0.16, 1], [1, 0.75]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.35, 0.5], size: [0.16, 0.24], maxParticles: 8, speed: [2.2, 3.2],
    bursts: [{ time: 0.05, count: 6 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 2.2, 0], gravity: 6, rotation: [0, 90],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const BASE = look(NEUTRAL);

export default defineEffect({
  id: 'telegraph/track_marker',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: TELEGRAPH },
    { name: 'impact', start: TELEGRAPH, end: IMPACT },
    { name: 'dissipation', start: IMPACT, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
