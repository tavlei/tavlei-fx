// telegraph/square, toon (neutral; idle): a square ground warning that fills from the edges as time runs out. A dark
// slate plate pops in inside a light rim with a dark outline, four near-white corner caps slam onto the corners, and the
// plate fills inward in five flat steps (mid-blue bands, each led by a pale amber front line that pops in and is gone on
// the next step). When the square is full the corners kick, then the hit lands: the plate flashes near-white, a square
// shock frame snaps out, clean sparks fly off the edges; then the corner caps shrink away one after another and the
// remnant (rim, plate, settled fill, same bands throughout) steps down in hard size cuts over two frames and is gone.
//
// Every square is a procedural 4-segment ring mesh lying on the ground, turned 45 degrees (corner distance = half side
// x sqrt 2); a hollow ring is a frame, a full one a plate. The corner caps are placed by unseen carriers (`carry`,
// spec/src/bands.ts). Rendered from the elevated rig view. Numbers are art, tuned by eye on the factory renders.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral, the same ramp as the shipped telegraph/line and charge_path. */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];
/** Accent (secondary only): the pale amber of the countdown front and the hit sparks. */
const AMBER = '#ffd47a';
/** The unfilled plate: a slate between ramp bands 1 and 2, so the area reads as ground marked, not a hole. */
const PLATE_C = '#34517c';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const TELEGRAPH = 1.6;
const IMPACT = 1.8;
const END = 2.4;
const STEP = 1 / 60;
/** Half side of the square (m). */
const H = 1.3;
/** Corner caps sit this share of the half side out along each diagonal axis (tuned on the render). */
const CAP_OFFSET = 1.0;
const R2 = Math.SQRT2;

type Spec = Pick<Emitter, 'id' | 'lifetime'> & Partial<Emitter>;
const em = (o: Spec): Emitter => ({
  phase: 'telegraph', anchor: 'target', loop: false, maxParticles: 2, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
} as Emitter);
const asSub = (e: Emitter): Emitter => ({ ...e, phase: undefined, sub: true });

/** Solid UVs: the opaque middle of the disc mask, so a mesh is one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A flat square frame on the ground between half sides `hin` and `hout` (`hin` 0 = a full plate). Emitters that
 * share a frame shape (same `hin`/`hout`, scaled by `size`) and `order` share one batch on the web. */
const sq = (hin: number, hout: number, order = 0): Partial<Emitter> => ({
  textureSheet: FLAT, rotation3d: [0, 45, 0],
  render: {
    mode: 'mesh', mesh: { procedural: 'ring', inner: hin * R2, outer: hout * R2, segments: 4 },
    texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', ...(order ? { order } : {}),
  },
});
const PLATE = (order = 0) => sq(0, 1, order);

/** Size curve from absolute times `[time, scale]` for a particle born at `t0` living `life`. */
const at = (t0: number, life: number, pts: [number, number][]): Curve =>
  pts.map(([t, v]) => [Math.min(1, Math.max(0, (t - t0) / life)), v] as [number, number]);
/** Gradient from absolute band starts `[time, color, a]`. */
const bandsAbs = (t0: number, life: number, stops: [number, string, number][]): Gradient =>
  bandsAt(stops.map(([t, c, a]) => [Math.max(0, (t - t0) / life), c, a]));

const p = NEUTRAL;
/** Spawn pop shared by the plate and the rim: 0.4 -> 1.22 -> 0.95 -> 1. */
const POP: [number, number][] = [[0, 0.4], [0.06, 1.22], [0.12, 1.22], [0.2, 0.95], [0.27, 1]];

// --- The plate, outline and rim ------------------------------------------------------------------------------------
/** Stepped size cuts `[from time, scale]`: hard cuts, no soft fade (a half-alpha plate turns grey on a light ground). */
const cuts = (pts: [number, number][]): [number, number][] =>
  pts.flatMap(([t, v], i) => (i ? [[t - 0.0001, pts[i - 1]![1]], [t, v]] : [[t, v]]) as [number, number][]);
const PLATE_END = IMPACT + 0.44;
const plate = em({
  id: 'plate', lifetime: PLATE_END, size: H * 0.92,
  sizeOverLifetime: at(0, PLATE_END, [...POP, ...cuts([[IMPACT, 0.96], [IMPACT + 0.2, 0.7]]), [PLATE_END, 0.66]]),
  colorOverLifetime: bandsAt([[0, PLATE_C, 0.94]]), ...PLATE(),
});
const RIM_END = IMPACT + 0.44;
const RIM_SOL = at(0, RIM_END, [
  ...POP, [TELEGRAPH - 0.1, 1], [TELEGRAPH - 0.02, 0.96], [TELEGRAPH + 0.04, 1.1], [TELEGRAPH + 0.14, 1],
  [IMPACT + 0.06, 0.96], [IMPACT + 0.14, 0.9], [IMPACT + 0.26, 0.7], [RIM_END, 0.62],
]);
const RB = [0.88 / 1.06, 1] as const;
const RL = [0.91 / 1.03, 1] as const;

// --- The fill: five flat steps inward (bands of one shape, each 0.72 of the last), each led by a pale front line -----
const STEPS = [0.22, 0.5, 0.78, 1.06, 1.34];
const RATIO = 0.72;
const EDGE = STEPS.map((_, i) => 0.9 * H * RATIO ** i);
const FULL_T = STEPS[4]!;
/** The bands hand over to one settled plate (`after`) on the hit, under the flash. */
const FILL_END = TELEGRAPH + STEP;
const fillBands: Emitter[] = STEPS.map((t0, i) => {
  const life = FILL_END - t0;
  const last = i === STEPS.length - 1;
  return em({
    id: `fill_${i + 1}`, lifetime: life, bursts: [{ time: t0, count: 1 }], size: EDGE[i]!,
    sizeOverLifetime: at(t0, life, [[t0, 1.14], [t0 + 0.06, 0.96], [t0 + 0.12, 1], [TELEGRAPH - 0.1, 1], [TELEGRAPH - 0.02, 0.96], [FILL_END, 0.98]]),
    colorOverLifetime: bandsAt([[0, p[2], 1]]), ...(last ? PLATE() : sq(RATIO - 0.015, 1)),
  });
});
const fronts: Emitter[] = STEPS.slice(0, 4).map((t0, i) => {
  const life = STEPS[i + 1]! - t0 + STEP;
  const h = EDGE[i + 1]!;
  return em({
    id: `front_${i + 1}`, lifetime: life, bursts: [{ time: t0, count: 1 }],
    sizeOverLifetime: [[0, 1.2], [0.22, 0.96], [0.42, 1], [1, 1]],
    colorOverLifetime: bandsAt([[0, AMBER, 1]]), ...sq(Math.max(0, h - 0.04), h + 0.035, 1),
  });
});

// --- Corner caps: four near-white squares over dark backs, placed by carriers ---------------------------------------
const CL = 0.05;
/** The caps land after the plate and rim have settled from their pop (a cap over a popped rim leaves a sliver). */
const CAP_T = 10 * STEP;
const CAP_BORN = CAP_T + CL;
/** The caps leave one after another before the remnant shrinks (none floats beside it). */
const CAP_END = [IMPACT + 0.16, IMPACT + 0.2, IMPACT + 0.24, IMPACT + 0.2];
const capSol = (end: number): Curve => at(CAP_BORN, end - CAP_BORN, [
  [CAP_BORN, 0.3], [CAP_BORN + 0.04, 1.45], [CAP_BORN + 0.08, 1.45], [CAP_BORN + 0.15, 0.92], [CAP_BORN + 0.22, 1],
  [FULL_T, 1], [FULL_T + 0.05, 1.25], [FULL_T + 0.1, 1.12], [TELEGRAPH - 0.02, 1.12], [TELEGRAPH + 0.04, 1.5], [TELEGRAPH + 0.14, 1],
  [IMPACT + 0.06, 0.9], [end, 0.3],
]);
const CORNERS = [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const;
const CAP = 0.2;
const CAP_AT = H * CAP_OFFSET;
const caps: Emitter[] = CORNERS.flatMap(([sx, sz], i) => {
  const life = CAP_END[i]! - CAP_BORN;
  const sol = capSol(CAP_END[i]!);
  return [
    em({
      id: `cap_go_${i + 1}`, lifetime: CL, size: 0.01, bursts: [{ time: CAP_T, count: 1 }], colorOverLifetime: bandsAt([[0, p[0], 0]]),
      velocity: carry([sx * CAP_AT, 0.002, sz * CAP_AT], CL),
      subEmitters: [{ trigger: 'death', emitter: `cap_back_${i + 1}` }, { trigger: 'death', emitter: `cap_${i + 1}` }],
    }),
    asSub(em({
      id: `cap_back_${i + 1}`, lifetime: life, size: CAP + 0.05, sizeOverLifetime: sol,
      colorOverLifetime: bandsAbs(CAP_BORN, life, [[CAP_BORN, p[0], 1], [IMPACT + 0.12, p[0], 0.75]]), ...PLATE(3),
    })),
    asSub(em({
      id: `cap_${i + 1}`, lifetime: life, size: CAP, sizeOverLifetime: sol,
      colorOverLifetime: bandsAbs(CAP_BORN, life, [[CAP_BORN, p[3], 1], [FULL_T, p[4], 1], [IMPACT + 0.04, p[3], 1], [IMPACT + 0.12, p[2], 1]]), ...PLATE(4),
    })),
  ];
});

// --- The hit (impact-phase times are from the phase start) -------------------------------------------------------------
const FLASH_LIFE = 0.22;
const SHOCK_LIFE = 0.27;
const shockSol: Curve = [[0, 1], [0.3, 1.13], [0.65, 1.2], [1, 1.24]];
const AFTER_T = 0;
const AFTER_LIFE = IMPACT + 0.44 - TELEGRAPH - AFTER_T;
const hit: Emitter[] = [
  em({
    id: 'flash', phase: 'impact', lifetime: FLASH_LIFE, size: H * 0.92, sizeOverLifetime: [[0, 1.06], [0.3, 1], [1, 0.98]],
    colorOverLifetime: bandsAt([[0, p[4], 0.95], [0.35, p[3], 0.85], [0.7, p[2], 0.7]]), ...PLATE(1),
  }),
  // The settled fill after the hit: one plate (no band seams) that fades in stepped cuts and shrinks.
  em({
    id: 'after', phase: 'impact', lifetime: AFTER_LIFE, bursts: [{ time: AFTER_T, count: 1 }], size: H * 0.9,
    sizeOverLifetime: at(TELEGRAPH + AFTER_T, AFTER_LIFE, [[TELEGRAPH, 0.98], [TELEGRAPH + 0.05, 1.04], [TELEGRAPH + 0.14, 0.96], ...cuts([[IMPACT, 0.92], [IMPACT + 0.2, 0.54]]), [IMPACT + 0.44, 0.5]]),
    colorOverLifetime: bandsAt([[0, p[2], 1]]), ...PLATE(),
  }),
  em({
    id: 'shock_back', phase: 'impact', lifetime: SHOCK_LIFE - 0.04, size: H * 1.06, sizeOverLifetime: shockSol.map(([t, v]) => [Math.min(1, t * SHOCK_LIFE / (SHOCK_LIFE - 0.04)), v] as [number, number]),
    colorOverLifetime: bandsAt([[0, p[0], 1]]), ...sq(RB[0], RB[1], 2),
  }),
  em({
    id: 'shock', phase: 'impact', lifetime: SHOCK_LIFE, size: H * 1.03, sizeOverLifetime: shockSol,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.62, p[2], 1]]), ...sq(RL[0], RL[1], 2),
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.36, 0.44], size: [0.26, 0.34], speed: [1.5, 2.2], maxParticles: 16, space: 'world',
    bursts: [{ time: 0.02, count: 14 }], shape: { type: 'circle', radius: H * 0.95 }, sizeOverLifetime: [[0, 0.6], [0.1, 1.15], [0.25, 1], [0.7, 0.8], [1, 0.3]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, AMBER, 1], [0.65, p[3], 1]]),
    render: { mode: 'stretched', stretch: 0.13, texture: 'streak', blend: 'alpha', intensity: 1, order: 5 },
  }),
];

const emitters: Emitter[] = [
  plate,
  ...fillBands,
  hit[1]!,
  ...fronts,
  hit[0]!,
  em({
    id: 'rim_back', lifetime: RIM_END, size: H * 1.06, sizeOverLifetime: RIM_SOL,
    colorOverLifetime: bandsAt([[0, p[0], 1]]), ...sq(RB[0], RB[1], 2),
  }),
  em({
    id: 'rim', lifetime: RIM_END, size: H * 1.03, sizeOverLifetime: RIM_SOL,
    colorOverLifetime: bandsAbs(0, RIM_END, [[0, p[3], 1], [FULL_T, p[4], 1], [IMPACT, p[3], 1]]),
    ...sq(RL[0], RL[1], 2),
  }),
  ...hit.slice(2),
  ...caps,
];

const BASE = Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'telegraph/square',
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
  emitters,
  rigView: 'elevated',
});
