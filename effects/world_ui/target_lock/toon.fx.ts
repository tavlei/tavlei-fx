// world_ui/target_lock, toon (tech, neutral; idle): a pair of facing brackets, "[ ]", closes in on the target from both
// sides and locks; together they hold the four lock corners. Each bracket is three sides of a square with right-angle
// corners and arms that taper to points, a muted body over a dark outline shell, facing the camera. Anticipation: the
// brackets pop in wide, past their size. Close: they slide in together. Lock: they squash past their size with a pale
// click flash on the first frames, a bold outlined ring lands wide and snaps inward onto the brackets, then fades in bands
// (tech: a cyan hexagon; neutral: a round ring), and a hexagon pip (dark rim, cyan band, near-white core: the brightest
// held value) lights at the centre (tech) or a few clean sparks flick out (neutral). Hold: two small idle pulses. Exit: a
// small pop, then an even shrink with alpha steps over the last three sampled frames. Idle tier: small and muted.
// Side rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
// Placement: unseen carriers (spec/src/bands.ts `carry`) drop each sliding bracket wide out and each resting bracket on
// its lock point; the slider is aimed with `carry` to land there as the resting one appears (same mesh, so the handover
// is seamless). Outline shells share their body's particle and centre, so they stay concentric.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const TECH: Palette = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
type El = 'tech' | 'neutral';

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Whole effect, close-in time and lock time (s). */
const END = 1.8;
const T_IN = 0.05;
const T_LOCK = 0.3;
const SLIDE = T_LOCK - T_IN;
const HOLD = END - T_LOCK;

/** Height of the lock centre above the source (m), half the gap between the brackets' closed sides at lock, and how
 * far out they start (times that). */
const MID = 0.6;
const D = 0.66;
const START = 1.8;
/** Bracket: a three-segment 270-degree crescent is three sides of a square, "]" (a right angle at each corner, the arms
 * tapering to points): one bracket carries two of the four lock corners. Its closed side sits `r cos 45` out from its
 * particle, its arm tips the same distance back. */
const r = 0.38;
const W = 0.12;
const PAD = 0.04;
const HALF = r * Math.SQRT1_2;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>, order = 0) => ({
  mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  ...(order ? { order } : {}),
});
const bracket = (radius: number, width: number) => meshRender({ procedural: 'crescent', radius, width, arc: 270, segments: 3 });

/** The two brackets, facing the camera: right "]" (closed side +X) and left "[" (closed side -X). */
const SIDES = [
  { sign: 1, rot: [90, 0, 0] as [number, number, number] },
  { sign: -1, rot: [90, 180, 0] as [number, number, number] },
];
/** Particle position of a bracket whose closed side lies `dist` m out from the lock centre. */
const at = (sign: number, dist: number): [number, number, number] => [sign * (dist - HALF), MID, 0];

/** Slide-in bracket size: pops in from nothing past its size, settles before it lands. */
const IN_SIZE: Curve = [[0, 0], [0.12, 1.2], [0.3, 1], [1, 1]];
/** Resting bracket size: squash past size on the lock, settle, one small nod mid-hold, pop out and shrink away. */
const lk = (t: number) => (t - T_LOCK) / HOLD;
const REST_SIZE: Curve = [
  [0, 1.16], [lk(T_LOCK + 0.05), 0.95], [lk(T_LOCK + 0.1), 1.02], [lk(T_LOCK + 0.15), 1],
  [lk(0.72), 1], [lk(0.8), 1.05], [lk(0.88), 1], [lk(1.02), 1], [lk(1.1), 1.05], [lk(1.18), 1],
  // Exit: a small pop, then an even shrink over the last three sampled frames (with alpha steps in the gradient).
  [lk(1.25), 1], [lk(1.32), 1.08], [lk(1.45), 0.86], [lk(1.6), 0.62], [lk(1.75), 0.34], [1, 0],
];
/** Exit alpha steps (life fractions of the resting bracket). */
const FADE1 = lk(1.5);
const FADE2 = lk(1.65);
/** The click flash: the first two frames of the resting bracket. */
const FLASH = 0.035 / HOLD;

const roles = (p: Palette) => ({
  ink: p[0], line: mute(p[1], 0.25), body: mute(p[2], 0.35), hi: mute(p[3], 0.3), core: p[4], cyan: mute(p[2], 0.12),
});

/** Unseen carrier life (s): it flies from the target to a point and fires its sub emitters there. */
const CARRY = 0.05;
const STEP = 1 / 60;
/** An unseen carrier (top level) that fires `subs` at `to`, `time` s into the anticipation. */
const carrier = (id: string, time: number, to: [number, number, number], subs: string[]): Emitter => ({
  id, phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1, lifetime: CARRY, speed: 0, size: 0.001,
  rate: 0, bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: carry(to, CARRY),
  colorOverLifetime: [], subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** One bracket: a carrier drops the sliding bracket (outline + body) wide out; it slides in to its lock point, where a
 * second carrier drops the resting bracket one frame before the slider ends (same mesh, so the handover is seamless). */
const side = ({ sign, rot }: (typeof SIDES)[number], i: number): Emitter[] => {
  const from = at(sign, D * START);
  const to = at(sign, D);
  const v = carry([to[0] - from[0], 0, 0], SLIDE);
  const base = {
    anchor: 'source' as const, loop: false, maxParticles: 1, speed: 0, rate: 0, size: 1, sub: true,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [],
    textureSheet: FLAT, rotation3d: rot,
  };
  const slide = (id: string, render: Emitter['render']): Emitter => ({
    ...base, id, lifetime: SLIDE, velocity: v, sizeOverLifetime: IN_SIZE, render,
  });
  const rest = (id: string, render: Emitter['render']): Emitter => ({
    ...base, id, lifetime: HOLD, sizeOverLifetime: REST_SIZE, render,
  });
  const ink = bracket(r + PAD, W + 2 * PAD);
  const body = bracket(r, W);
  return [
    carrier(`go_in${i}`, T_IN - CARRY, from, [`in_ink${i}`, `in${i}`]),
    carrier(`go_rest${i}`, T_LOCK - CARRY - STEP, to, [`ink${i}`, `br${i}`]),
    slide(`in_ink${i}`, ink), slide(`in${i}`, { ...body, order: 1 }),
    rest(`ink${i}`, ink), rest(`br${i}`, { ...body, order: 1 }),
  ];
};

/** An unseen seed at the centre that fires the lock extras on the lock frame. */
const seed: Emitter = {
  id: 'lock_seed', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.05, speed: 0,
  size: 0.001, rate: 0, bursts: [{ time: T_LOCK - 0.05, count: 1 }], shape: { type: 'point' }, space: 'local',
  velocity: carry([0, MID, 0], 0.05), colorOverLifetime: [], subEmitters: ['snap_round_ink', 'snap_round', 'snap_hex_ink', 'snap_hex', 'pip_ink', 'pip', 'pip_core', 'sparks'].map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
};
const ring = (id: string, inner: number, outer: number, segments: number, life: number, size: Curve, turn = 0, order = 0): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 1, lifetime: life, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [], textureSheet: FLAT,
  rotation3d: [90, turn, 0], sizeOverLifetime: size, render: meshRender({ procedural: 'ring', inner, outer, segments }, order),
});
/** Snap ring: lands wide on the lock and snaps inward onto the brackets over ~2 frames, then holds while it fades. */
const SNAP: Curve = [[0, 1.55], [0.35, 1], [0.5, 0.97], [1, 0.95]];
const SNAP_LIFE = 0.46;
/** Centre pip: steps in on the lock, holds, steps out with the brackets. */
const PIP_LIFE = HOLD - 0.02;
const pk = (t: number) => (t - T_LOCK) / PIP_LIFE;
const PIP: Curve = [
  [0, 0.3], [pk(T_LOCK + 0.05), 1.2], [pk(T_LOCK + 0.1), 1],
  [pk(0.72), 1], [pk(0.8), 1.12], [pk(0.88), 1], [pk(1.02), 1], [pk(1.1), 1.12], [pk(1.18), 1],
  [pk(1.32), 1.1], [pk(1.45), 0.86], [pk(1.6), 0.62], [pk(1.75), 0.34], [1, 0],
];

const extras: Emitter[] = [
  seed,
  // Snap rings: a bold band over a dark outline ring a step wider on both sides, so it reads on light and dark.
  ring('snap_round_ink', D * 0.64, D * 0.82, 48, SNAP_LIFE, SNAP, 0, -2),
  ring('snap_round', D * 0.68, D * 0.78, 48, SNAP_LIFE, SNAP, 0, -1),
  ring('snap_hex_ink', D * 0.6, D * 0.86, 6, SNAP_LIFE, SNAP, 30, -2),
  ring('snap_hex', D * 0.64, D * 0.82, 6, SNAP_LIFE, SNAP, 30, -1),
  // Centre pip: a dark hexagon, a cyan (neutral: grey) band and a near-white core, the brightest held value.
  ring('pip_ink', 0, 0.2, 6, PIP_LIFE, PIP, 30),
  ring('pip', 0, 0.155, 6, PIP_LIFE, PIP, 30, 1),
  ring('pip_core', 0, 0.085, 6, PIP_LIFE, PIP, 30, 2),
  {
    // Clean sparks (neutral): a few short streaks jump up off the snap ring on the lock.
    id: 'sparks', sub: true, anchor: 'source', loop: false, maxParticles: 6, lifetime: [0.26, 0.32],
    size: [0.06, 0.075], rate: 0, bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: D * 0.6 },
    space: 'local', speed: [1.4, 1.8], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
];

const hidden = (g: Gradient): Gradient => g.map((k) => ({ ...k, a: 0 }));

const look = (el: El): Record<string, Gradient> => {
  const c = roles(el === 'tech' ? TECH : NEUTRAL);
  const only = (want: El, g: Gradient) => (el === want ? g : hidden(g));
  const g: Record<string, Gradient> = {
    lock_seed: bandsAt([[0, c.core, 0]]),
    snap_round_ink: only('neutral', bandsAt([[0, c.ink, 1], [0.55, c.ink, 0.6], [0.8, c.ink, 0.25]])),
    snap_round: only('neutral', bandsAt([[0, c.body, 1], [0.3, c.line, 1], [0.55, c.line, 0.6], [0.8, c.line, 0.25]])),
    snap_hex_ink: only('tech', bandsAt([[0, c.ink, 1], [0.55, c.ink, 0.6], [0.8, c.ink, 0.25]])),
    snap_hex: only('tech', bandsAt([[0, c.core, 1], [0.05, c.cyan, 1], [0.55, c.cyan, 0.6], [0.8, c.cyan, 0.25]])),
    // The pip in both looks: the held near-white core is the brightest value (neutral: on a grey band, dark rim).
    pip_ink: bandsAt([[0, c.ink, 1]]),
    pip: bandsAt([[0, c.core, 1], [FLASH * 2, el === 'tech' ? c.cyan : c.body, 1]]),
    pip_core: bandsAt([[0, c.core, 1]]),
    sparks: only('neutral', bandsAt([[0, c.hi, 1], [0.3, c.body, 1], [0.65, c.line, 0.8]])),
  };
  SIDES.forEach((_, i) => {
    g[`go_in${i}`] = bandsAt([[0, c.core, 0]]);
    g[`go_rest${i}`] = bandsAt([[0, c.core, 0]]);
    g[`in_ink${i}`] = bandsAt([[0, c.ink, 0.9]]);
    g[`in${i}`] = bandsAt([[0, c.body, 1]]);
    g[`ink${i}`] = bandsAt([[0, c.ink, 0.9], [FADE1, c.ink, 0.7], [FADE2, c.ink, 0.45]]);
    g[`br${i}`] = bandsAt([[0, c.core, 1], [FLASH, c.body, 1], [FADE1, c.body, 0.75], [FADE2, c.body, 0.5]]);
  });
  return g;
};

const ELEMENTS = { tech: look('tech'), neutral: look('neutral') };
// Back to front: the seed and the snap rings, the brackets (shells, then bodies by order), the pip and sparks on top.
const emitters: Emitter[] = [...extras.slice(0, 5), ...SIDES.flatMap(side), ...extras.slice(5)];

export default defineEffect({
  id: 'world_ui/target_lock',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_LOCK },
    { name: 'impact', start: T_LOCK, end: T_LOCK + 0.15 },
    { name: 'dissipation', start: T_LOCK + 0.15, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.tech[e.id]! })),
  rigView: 'side',
});
