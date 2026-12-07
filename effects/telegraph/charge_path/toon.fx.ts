// telegraph/charge_path, toon (neutral; idle): the path of a coming charge from the caster toward the target. The lane
// grows out from the caster in two steps (a dark outline band, a lighter edge band and a dark slate body), a big flat arrowhead lands at
// the far end, and a band of flat triangle chevrons marches down the lane on a steady beat: each pops in at the caster (a
// near-white chevron, the brightest value, over a dark chevron), slides to the end and shrinks away there. When the
// charge comes, the lane flashes, three big triangles race down it past the end and the arrowhead kicks; then the lane
// fades by alpha and thins, the arrowhead and the caster dot shrink away over several frames.
//
// The lane bands are stretched discs on a tiny drift back toward the caster (as in telegraph/line): a stretched quad
// keeps its head on the particle and grows away from the drift, so the drift speed sets the length. Chevrons and the
// arrowhead are procedural ring meshes of three segments (flat triangles lying on the ground, pointing local +X); the
// arrowhead is placed at the far end by an unseen carrier (`carry`, spec/src/bands.ts). Rendered from the elevated rig
// view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral, the same ramp as the shipped telegraph/line. */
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
const END = 2.35;
const STEP = 1 / 60;
/** Lane length (m) from the caster, and the drift that sets the stretch. */
const L = 2.6;
const DRIFT = 0.01;

type Spec = Pick<Emitter, 'id' | 'lifetime'> & Partial<Emitter> & { color: Gradient };
const em = ({ color, ...o }: Spec): Emitter => ({
  phase: 'telegraph', anchor: 'source', aim: true, loop: false, maxParticles: 2, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: color,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
} as Emitter);
const asSub = (e: Emitter): Emitter => ({ ...e, phase: undefined, sub: true, aim: undefined });

/** Solid UVs: the opaque middle of the disc mask (square band ends, flat mesh fill). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A lane band `w` wide and `len` long: head on the caster, stretched along local +X. */
const lane = (w: number, len: number): Partial<Emitter> => ({
  size: w, textureSheet: FLAT, velocity: [-DRIFT, 0, 0],
  render: { mode: 'stretched', stretch: (len - w) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** A flat triangle on the ground pointing local +X (ring mesh of three segments; `inner` > 0 leaves it hollow). */
const chev = (outer: number, inner: number, order: number): Partial<Emitter> => ({
  textureSheet: FLAT,
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
});

/** Lane growth steps `[suffix, start, length (x L)]`; each ends one step after the next one starts. */
const GROW: [string, number, number][] = [['g1', 0.03, 0.38], ['g2', 0.15, 0.72], ['', 0.27, 1]];
const LANE_LIFE = END - 0.02 - 0.27;
const lf = (t: number) => (t - 0.27) / LANE_LIFE;
/** The lane holds, flashes on the charge, then fades by alpha and thins. */
const LANE_SOL: Curve = [[0, 1.15], [0.05 / LANE_LIFE, 1], [lf(IMPACT), 1], [lf(IMPACT + 0.2), 0.8], [1, 0.45]];
const fadeLane = (c: string, a: number): Gradient => bandsAt([[0, c, a], [lf(IMPACT), c, a * 0.65], [lf(IMPACT + 0.18), c, a * 0.35], [lf(IMPACT + 0.36), c, a * 0.12]]);
const LAYERS = [['lane_back', 0.7], ['lane_edge', 0.62], ['lane', 0.5]] as const;
const laneLayers: Emitter[] = GROW.flatMap(([suf, t, len], gi) => {
  const last = gi === GROW.length - 1;
  const life = last ? LANE_LIFE : GROW[gi + 1]![1] - t + STEP;
  return LAYERS.map(([b, w]) => em({
    id: suf ? `${b}_${suf}` : b, lifetime: life, bursts: [{ time: t, count: 1 }], color: [],
    sizeOverLifetime: last ? LANE_SOL : [[0, 1.15], [Math.min(0.9, 0.05 / life), 1], [1, 1]], ...lane(w, len * L),
  }));
});

/** Chevrons march down the lane on a steady beat: pop in, slide, shrink away at the end. */
const BEAT = 0.16;
const BEATS = Array.from({ length: 7 }, (_, i) => 0.1 + i * BEAT);
const CV = 2.5;
const CHEV_LIFE = (L - 0.72) / CV;
const CHEV_SOL: Curve = [[0, 0.65], [0.06, 1.15], [0.12, 1], [0.82, 1], [0.92, 0.8], [1, 0.55]];
const chevrons = (id: string, r: number, inner: number, order: number): Emitter => em({
  id, lifetime: CHEV_LIFE, maxParticles: 8, color: [], bursts: BEATS.map((time) => ({ time, count: 1 })),
  velocity: [CV, 0, 0], shape: { type: 'point' }, sizeOverLifetime: CHEV_SOL, ...chev(r, inner, order),
});

/** The arrowhead at the far end: lands, kicks on every beat, kicks hard on the charge, shrinks away last. */
const CL = 0.05;
const TIP_AT = 0.3;
const TIP_LIFE = END - 0.02 - TIP_AT - CL;
const tl = (t: number) => (t - TIP_AT - CL) / TIP_LIFE;
const TIP_SOL: Curve = [[0, 0.3], [tl(TIP_AT + CL + 0.05), 1.25], [tl(TIP_AT + CL + 0.1), 1], [tl(TELEGRAPH) - 0.001, 1], [tl(TELEGRAPH + 0.04), 1.3], [tl(TELEGRAPH + 0.1), 1], [tl(IMPACT + 0.12), 0.85], [tl(IMPACT + 0.3), 0.45], [1, 0.1]];

const look = (p: Palette): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    tip_go: bandsAt([[0, p[0], 0]]),
    chev_back: bandsAt([[0, p[0], 1], [0.86, p[0], 0.55]]),
    // Chevrons brighten as they travel, so the front ones (the charge front) carry the near-white value.
    chev: bandsAt([[0, p[3], 1], [0.45, p[4], 1], [0.86, p[4], 0.55]]),
    kick_go: bandsAt([[0, p[0], 0]]),
    kick: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
    kick_back: bandsAt([[0, p[0], 0.95], [0.45, p[0], 0.7], [0.75, p[0], 0.35]]),
    tip_back: bandsAt([[0, p[0], 1], [tl(IMPACT + 0.12), p[0], 0.7]]),
    tip: bandsAt([[0, p[3], 1], [tl(TELEGRAPH), p[4], 1], [tl(TELEGRAPH + 0.14), p[3], 1], [tl(IMPACT + 0.12), p[2], 0.75]]),
    dot_back: bandsAt([[0, p[0], 0.95], [0.75, p[0], 0.6]]),
    dot: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.75, p[2], 0.6]]),
    flash: bandsAt([[0, p[4], 0.95], [0.35, p[3], 0.75], [0.7, p[2], 0.35]]),
    rush_back: bandsAt([[0, p[0], 1], [0.7, p[0], 0.7]]),
    rush: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 0.8]]),
  };
  for (const [suf] of GROW) {
    const id = (b: string) => (suf ? `${b}_${suf}` : b);
    out[id('lane_back')] = suf ? bandsAt([[0, p[0], 0.92]]) : fadeLane(p[0], 0.92);
    out[id('lane_edge')] = suf ? bandsAt([[0, p[2], 0.95]]) : fadeLane(p[2], 0.95);
    out[id('lane')] = suf ? bandsAt([[0, p[1], 0.9]]) : fadeLane(p[1], 0.9);
  }
  return out;
};

const DOT_LIFE = IMPACT + 0.3;
const dotSol: Curve = [[0, 0.4], [0.03, 1.15], [0.06, 1], [IMPACT / DOT_LIFE, 1], [(IMPACT + 0.12) / DOT_LIFE, 0.7], [1, 0.1]];
const emitters: Emitter[] = [
  ...laneLayers,
  // Charge flash: the lane body flashes near-white inside its dark outline.
  em({ id: 'flash', phase: 'impact', lifetime: 0.2, color: [], sizeOverLifetime: [[0, 1.1], [0.25, 1], [1, 0.8]], ...lane(0.42, L - 0.05) }),
  chevrons('chev_back', 0.34, 0, 1),
  chevrons('chev', 0.24, 0, 2),
  // The arrowhead at the far end (dark under light), placed by an unseen carrier.
  em({
    id: 'tip_go', lifetime: CL, size: 0.01, bursts: [{ time: TIP_AT, count: 1 }], color: [],
    velocity: carry([L - 0.35, 0, 0], CL), subEmitters: [{ trigger: 'death', emitter: 'tip_back' }, { trigger: 'death', emitter: 'tip' }],
  }),
  asSub(em({ id: 'tip_back', lifetime: TIP_LIFE, color: [], sizeOverLifetime: TIP_SOL, ...chev(0.56, 0, 1) })),
  asSub(em({ id: 'tip', lifetime: TIP_LIFE, color: [], sizeOverLifetime: TIP_SOL, ...chev(0.43, 0, 2) })),
  // The caster dot.
  em({ id: 'dot_back', lifetime: DOT_LIFE, bursts: [{ time: 0.02, count: 1 }], size: 0.44, color: [], sizeOverLifetime: dotSol }),
  em({ id: 'dot', lifetime: DOT_LIFE, bursts: [{ time: 0.02, count: 1 }], size: 0.31, color: [], sizeOverLifetime: dotSol }),
  // The hit end: a dust ring and clean sparks kick out where the charge lands (placed by an unseen carrier).
  em({
    id: 'kick_go', phase: 'impact', lifetime: CL, size: 0.01, bursts: [{ time: 0.06, count: 1 }], color: [],
    velocity: carry([L - 0.2, 0, 0], CL), subEmitters: [{ trigger: 'death', emitter: 'kick_back' }, { trigger: 'death', emitter: 'kick' }],
  }),
  asSub(em({
    id: 'kick_back', lifetime: 0.32, size: 1.1, color: [], sizeOverLifetime: [[0, 0.4], [0.3, 0.9], [1, 1.15]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  })),
  asSub(em({
    id: 'kick', lifetime: [0.24, 0.32], size: [0.1, 0.13], speed: [2.4, 3.2], maxParticles: 10, space: 'world', color: [],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'circle', radius: 0.12 }, sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
  })),
  // The charge: three big triangles race down the lane and past the end, shrinking away (dark under light).
  ...(['rush_back', 'rush'] as const).map((id, i) => em({
    id, phase: 'impact', lifetime: 0.32, maxParticles: 4, color: [], velocity: [9, 0, 0],
    bursts: [{ time: 0, count: 1 }, { time: 0.04, count: 1 }, { time: 0.08, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.12, 1.2], [0.6, 1], [1, 0.2]], ...chev(i ? 0.36 : 0.48, 0, i ? 4 : 3),
  })),
];

const BASE = look(NEUTRAL);

export default defineEffect({
  id: 'telegraph/charge_path',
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
