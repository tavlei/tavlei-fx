// telegraph/cone, toon, neutral (idle): a ground wedge in front of the caster warns of a cone attack. The wedge pops
// out of the caster point (squash, then settle), outlined by two straight side strokes and a bold far-edge crescent,
// each a light stroke on a dark back. A fill wedge grows out from the caster in four hard ticks, its bright front arc
// riding the fill edge. When the hit resolves the wedge slams white and a crescent wave with an echo sweeps out past
// the far edge and fades; the outline goes last. Rendered from the elevated rig view, aimed from the caster to the target.
//
// The wedge is a procedural crescent with 3 segments and width = radius / sin(60 deg): its two inner vertices fold onto
// the particle, so it draws a flat fan with straight sides, the apex on the caster and a 3-facet far edge. Scaled from
// the particle, it grows out of the caster. `FLAT` samples the inner cell of `disc`, so a mesh is one solid colour.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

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
/** Wedge reach (m) and opening angle (deg). */
const R = 2.0;
const ARC = 62;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** A flat wedge: apex on the particle, opening `arc` degrees around local +X, reaching `radius`. */
const wedge = (radius: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width: radius / Math.sin(Math.PI / 3), arc, segments: 3 });
/** A crescent stroke along the far edge (tapers to points at both tips). */
const band = (radius: number, width: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width, arc, segments: 40 });
const mesh = (m: ReturnType<typeof wedge> | ReturnType<typeof band>, yaw = 0) => ({
  textureSheet: FLAT,
  rotation3d: [0, yaw, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', aim: true, loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  } as Emitter;
}

/** Fill size over the telegraph: four hard ticks, each with a small overshoot that settles. */
const TICKS: [number, number][] = [
  [0, 0.08], [0.03, 0.3], [0.06, 0.25], [0.24, 0.25],
  [0.255, 0.55], [0.285, 0.5], [0.49, 0.5],
  [0.505, 0.8], [0.535, 0.75], [0.74, 0.75],
  [0.755, 1.04], [0.785, 1], [1, 1],
];

const look = (p: Palette): Record<string, Gradient> => {
  // Outline layers live into the dissipation and step out last.
  const hold = (c: string, a: number) => bandsAt([[0, c, a], [0.8, c, a * 0.55], [0.9, c, a * 0.22]]);
  return {
    area: bandsAt([[0, p[1], 0.32], [0.72, p[1], 0.18], [0.82, p[1], 0.07], [0.9, p[1], 0]]),
    fill: bandsAt([[0, p[2], 0.6]]),
    front_back: bandsAt([[0, p[0], 0.9]]),
    front: bandsAt([[0, p[3], 1], [0.97, p[4], 1]]),
    side_back_l: hold(p[0], 0.9),
    side_back_r: hold(p[0], 0.9),
    edge_back: hold(p[0], 0.9),
    side_l: hold(p[3], 1),
    side_r: hold(p[3], 1),
    edge: hold(p[3], 1),
    apex_back: hold(p[0], 0.95),
    apex: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.8, p[2], 0.55], [0.9, p[2], 0.22]]),
    slam: bandsAt([[0, p[4], 0.95], [0.25, p[3], 0.7], [0.55, p[2], 0.35], [0.8, p[2], 0.1]]),
    wave_back: bandsAt([[0, p[0], 0.85], [0.4, p[0], 0.5], [0.7, p[0], 0.2]]),
    wave: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 0.7], [0.75, p[2], 0.3]]),
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.6]]),
  };
};

const LIFE_OUTLINE = END;
const POP: [number, number][] = [[0, 0.55], [0.03, 1.06], [0.06, 0.98], [0.08, 1], [1, 1]];
const emitters: Emitter[] = [
  // Telegraph: a translucent wedge marks the area; the fill wedge grows out of the caster in four ticks.
  em({ id: 'area', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 1, sizeOverLifetime: POP, ...mesh(wedge(R, ARC)) }),
  em({ id: 'fill', phase: 'telegraph', lifetime: TELEGRAPH, size: 0.985, sizeOverLifetime: TICKS, ...mesh(wedge(R, ARC - 1)) }),
  // The fill front: a light crescent on a dark back, scaled with the fill, so it rides the fill edge.
  em({ id: 'front_back', phase: 'telegraph', lifetime: TELEGRAPH, size: 1, sizeOverLifetime: TICKS, ...mesh(band(R * 0.985 + 0.03, 0.17, ARC - 4)) }),
  em({ id: 'front', phase: 'telegraph', lifetime: TELEGRAPH, size: 1, sizeOverLifetime: TICKS, ...mesh(band(R * 0.985, 0.1, ARC - 6)) }),
  // Outline: dark backs first, then the light strokes (two straight sides and the bold far edge).
  em({ id: 'side_back_l', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 1, sizeOverLifetime: POP, ...mesh(wedge(R + 0.06, 3.4), ARC / 2) }),
  em({ id: 'side_back_r', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 1, sizeOverLifetime: POP, ...mesh(wedge(R + 0.06, 3.4), -ARC / 2) }),
  em({ id: 'edge_back', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 1, sizeOverLifetime: POP, ...mesh(band(R + 0.07, 0.24, ARC + 3)) }),
  em({ id: 'side_l', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 1, sizeOverLifetime: POP, ...mesh(wedge(R, 1.6), ARC / 2) }),
  em({ id: 'side_r', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 1, sizeOverLifetime: POP, ...mesh(wedge(R, 1.6), -ARC / 2) }),
  em({ id: 'edge', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 1, sizeOverLifetime: POP, ...mesh(band(R + 0.03, 0.14, ARC)) }),
  // The caster point: a small light disc on a dark disc at the apex.
  em({
    id: 'apex_back', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 0.46, sizeOverLifetime: POP,
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'apex', phase: 'telegraph', lifetime: LIFE_OUTLINE, size: 0.32, sizeOverLifetime: POP,
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Impact: the wedge slams near-white and pushes out a little (stretch), then a crescent wave and a smaller echo sweep
  // out past the far edge and fade.
  em({ id: 'slam', phase: 'impact', lifetime: 0.3, size: 1, sizeOverLifetime: [[0, 1], [0.2, 1.07], [1, 1.1]], ...mesh(wedge(R, ARC)) }),
  em({
    id: 'wave_back', phase: 'impact', lifetime: 0.4, size: 1, bursts: [{ time: 0.03, count: 1 }, { time: 0.12, count: 1 }],
    sizeOverLifetime: [[0, 0.92], [0.35, 1.18], [1, 1.3]], ...mesh(band(R + 0.05, 0.34, ARC + 2)),
  }),
  em({
    id: 'wave', phase: 'impact', lifetime: 0.4, size: 1, bursts: [{ time: 0.03, count: 1 }, { time: 0.12, count: 1 }],
    sizeOverLifetime: [[0, 0.92], [0.35, 1.18], [1, 1.3]], ...mesh(band(R, 0.22, ARC - 2)),
  }),
  // Clean sparks: small stars thrown out along the wedge with the slam, slowing to a stop.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.28, 0.4], size: [0.17, 0.25], maxParticles: 10, speed: [0.5, 1.6],
    bursts: [{ time: 0.02, count: 7 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [5.2, 0, 0], rotation: [0, 90],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.25], [0.35, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const ELEMENTS = { neutral: look(NEUTRAL) };
const BASE = ELEMENTS.neutral;

export default defineEffect({
  id: 'telegraph/cone',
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
