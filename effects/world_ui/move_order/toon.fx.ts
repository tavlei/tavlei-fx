// world_ui/move_order, toon (neutral; idle): a click marker on the ground. Anticipation: a ring closes in on the spot
// while a fat arrow drops from above and speeds up. Impact: the arrow lands just over the spot with a squash pop (a dark
// outline hull, a slate side, a near-white top cap in a dark rim: the brightest value), a flat dot pops under it and two
// thin rings ripple out one after another (outline under each); a few clean sparks flick out flat. Dissipation: the
// arrow and the dot shrink away over several frames, the rings fade as they run out. Idle tier: small and plain.
//
// The arrow is a cone mesh turned tip-down (its open base on top, closed by a flat disc cap at the same point), placed
// by unseen carriers (`carry`, spec/src/bands.ts): one lifts the falling arrow to the drop height, one sets the landed
// arrow on its spot. Rendered from the elevated rig view (rings lie flat). Numbers are art, tuned by eye; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral, the same ramp as the shipped telegraph/circle (dark mid bands keep it readable on light ground). */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

type Spec = Pick<Emitter, 'id' | 'lifetime' | 'size'> & Partial<Emitter> & { color: Gradient };
const em = ({ color, ...o }: Spec): Emitter => ({
  phase: 'impact', anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: color, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
} as Emitter);
const asSub = (e: Emitter): Emitter => ({ ...e, phase: undefined, sub: true });

/** Solid UVs: a mesh samples the opaque middle of the disc mask. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringMesh = (inner: number, outer: number, order?: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order === undefined ? {} : { order }) },
});

/** Arrow: a cone tip-down (base at the particle, tip `H` below), an outline hull and a top cap. */
const AR = 0.25;
const AH = 0.54;
const TIP_DOWN: [number, number, number] = [180, 0, 0];
const cone = (r: number, h: number, cull: 'none' | 'back' | 'front', order: number) => ({
  textureSheet: FLAT, rotation3d: TIP_DOWN,
  render: { mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom: r, radiusTop: 0, height: h, segments: 24 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull, order },
});
const ARROW_PARTS = (pre: string, life: number, sol: Curve, extra: Partial<Emitter> = {}): Emitter[] => [
  asSub(em({ id: `${pre}_ink`, lifetime: life, size: 1, sizeOverLifetime: sol, color: [], ...cone(AR + 0.05, AH + 0.09, 'back', 1), ...extra })),
  asSub(em({ id: pre, lifetime: life, size: 1, sizeOverLifetime: sol, color: [], ...cone(AR, AH, 'front', 2), ...extra })),
  asSub(em({ id: `${pre}_rim`, lifetime: life, size: 1, sizeOverLifetime: sol, color: [], ...ringMesh(AR * 0.84, AR + 0.04, 3), ...extra })),
  asSub(em({ id: `${pre}_cap`, lifetime: life, size: 1, sizeOverLifetime: sol, color: [], ...ringMesh(0, AR * 0.86, 4), ...extra })),
];

const CL = 0.05; // carrier life: it fires at birth + CL
const DROP_H = 1.6; // arrow base height when it appears
const LAND_H = 0.64; // arrow base height when it lands (tip just over the ground)
const FALL = 0.14;
const V0 = 4;
const G = (2 * (DROP_H - LAND_H - V0 * FALL)) / (FALL * FALL);
const T_LAND = CL + FALL; // anticipation end
const IMP = 0.12;
const END = 1.2;
const LAND_LIFE = END - T_LAND - 0.03;

const carrier = (id: string, phase: 'anticipation', t: number, y: number, subs: string[]): Emitter =>
  em({
    id, phase, lifetime: CL, size: 0.01, bursts: [{ time: t, count: 1 }], color: [],
    velocity: carry([0, y, 0], CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  });

/** Landed arrow: squash pop, a small settle, hold, shrink away over the last ~0.2 s. */
const ll = (t: number) => t / LAND_LIFE;
const LAND_SOL: Curve = [[0, 1.3], [ll(0.05), 0.85], [ll(0.1), 1.08], [ll(0.16), 1], [ll(0.6), 1], [ll(0.66), 1.15], [ll(0.74), 0.8], [ll(0.82), 0.45], [ll(0.9), 0], [1, 0]];
/** Ring: runs out fast, settles, then steps back in toward the pin and shrinks away over the last frames. */
const RUN: Curve = [[0, 0.35], [0.25, 0.85], [0.55, 1.08], [0.7, 0.9], [0.85, 0.6], [1, 0.25]];

function build(p: Palette): Emitter[] {
  const ink = (a = 1) => bandsAt([[0, p[0], a]]);
  return [
    // Anticipation: a ring closes in on the spot.
    em({
      id: 'gather', phase: 'anticipation', lifetime: T_LAND + 0.02, size: 1.7, color: bandsAt([[0, p[1], 0.85], [0.5, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.25]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    // Ground dot under the arrow (outline under it).
    em({
      id: 'dot_ink', lifetime: END - T_LAND - 0.05, size: 0.62, color: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.6], [0.8, p[0], 0.3]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.25], [0.14, 1], [0.55, 0.9], [0.66, 0.5], [0.72, 0], [1, 0]], render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'dot', lifetime: END - T_LAND - 0.05, size: 0.48, color: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.4, p[2], 1], [0.7, p[2], 0.6]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.25], [0.14, 1], [0.55, 0.9], [0.66, 0.5], [0.72, 0], [1, 0]], render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // Two thin rings ripple out, outline under each.
    em({
      id: 'rings_ink', lifetime: 0.85, size: 1, maxParticles: 4, bursts: [{ time: 0, count: 1 }, { time: 0.14, count: 1 }],
      color: bandsAt([[0, p[0], 0.95]]), sizeOverLifetime: RUN, ...ringMesh(1.0, 1.36),
    }),
    em({
      id: 'rings', lifetime: 0.85, size: 1, maxParticles: 4, bursts: [{ time: 0, count: 1 }, { time: 0.14, count: 1 }],
      color: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.78, p[1], 1]]), sizeOverLifetime: RUN, ...ringMesh(1.06, 1.3),
    }),
    // Clean sparks flick out flat from the spot.
    em({
      id: 'sparks', lifetime: [0.26, 0.34], size: [0.1, 0.12], speed: [2.6, 3.2], maxParticles: 8, space: 'world',
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'circle', radius: 0.12 },
      color: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]), sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // The arrow: lifted to the drop height, falls speeding up, then the landed arrow takes over on its spot.
    carrier('drop_go', 'anticipation', 0, DROP_H, ['fall_ink', 'fall', 'fall_rim', 'fall_cap']),
    ...ARROW_PARTS('fall', FALL + 1 / 60, [[0, 0.6], [0.3, 1.05], [1, 1]], { velocity: [0, -V0, 0], gravity: G }),
    carrier('land_go', 'anticipation', FALL, LAND_H, ['land_ink', 'land', 'land_rim', 'land_cap']),
    ...ARROW_PARTS('land', LAND_LIFE, LAND_SOL),
  ];
}

const look = (p: Palette): Record<string, Gradient> => {
  const out = Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
  const none = bandsAt([[0, p[0], 0]]);
  out.drop_go = none;
  out.land_go = none;
  out.fall_ink = bandsAt([[0, p[0], 1]]);
  out.fall = bandsAt([[0, p[3], 1]]);
  out.fall_rim = bandsAt([[0, p[0], 1]]);
  out.land_rim = bandsAt([[0, p[0], 1]]);
  out.fall_cap = bandsAt([[0, p[4], 1]]);
  out.land_ink = bandsAt([[0, p[0], 1]]);
  out.land = bandsAt([[0, p[4], 1], [0.05, p[3], 1], [0.7, p[2], 1]]);
  out.land_cap = bandsAt([[0, p[4], 1]]);
  return out;
};

const BASE = look(NEUTRAL);

export default defineEffect({
  id: 'world_ui/move_order',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_LAND },
    { name: 'impact', start: T_LAND, end: T_LAND + IMP },
    { name: 'dissipation', start: T_LAND + IMP, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: build(NEUTRAL).map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
