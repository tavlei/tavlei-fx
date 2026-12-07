// shield/handheld, toon (lightning, neutral; defensive): an energy barrier held in front of a unit. A tall standing
// crescent curving round the holder's front (thick in the middle, tapering to points top and bottom, turned a little):
// a dark outline band, a banded fill (a darker inner band, a lighter band along the outer edge), a bright rim line on
// the outer edge and a small gloss stroke up high. Intro: it sweeps out of the hand with an overshoot. Loop: it
// breathes, and twice a period a hit lands on it: a four-point flare over a darker backing star, then a small ripple
// ring and sparks. Lightning: short arcs crackle along the outer edge at new places, each with a jagged zap and a
// spray of crackle stars. Neutral: clean sparks and rings only (the ripples and spark stars). Proc (a big hit): a
// bigger flare, a ripple and sparks. Outro (the break): it swells, the rim flashes, then it shrinks away in steps while
// a flash pops and triangle shards tumble down. Defensive tier: medium size, the lightning ramp muted toward grey.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The barrier is a set of crescent meshes about one centre C on the holder's side. Each is laid in the camera plane,
// turned in that plane, then yawed about the vertical by TILT (`pane`); `euler` turns that into FXIR rotation3d.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};
/** Defensive tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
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
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));
const HIDDEN = flat('#ffffff', 0);

// ---- Rotations.
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
type M3 = number[][];
const mul = (a: M3, b: M3): M3 => a.map((r) => [0, 1, 2].map((j) => r[0]! * b[0]![j]! + r[1]! * b[1]![j]! + r[2]! * b[2]![j]!));
const rx = (d: number): M3 => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const ry = (d: number): M3 => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
/** FXIR rotation3d (three.js Euler XYZ, degrees) of a rotation matrix. */
function euler(m: M3): [number, number, number] {
  const r = (v: number) => +deg(v).toFixed(3);
  const y = Math.asin(Math.max(-1, Math.min(1, m[0]![2]!)));
  if (Math.abs(m[0]![2]!) < 0.9999999) return [r(Math.atan2(-m[1]![2]!, m[2]![2]!)), r(y), r(Math.atan2(-m[0]![1]!, m[0]![0]!))];
  return [r(Math.atan2(m[2]![1]!, m[1]![1]!)), r(y), 0];
}
/** Yaw of the barrier about the vertical (degrees): a slight turn so the crescent reads as curving round the holder. */
const TILT = 18;
/** A ring / crescent mesh (in XZ) stood up in the camera plane, turned `turn` degrees there (0 = right, 90 = top), then
 * yawed by TILT. */
const pane = (turn = 0): [number, number, number] => euler(mul(ry(TILT), mul(rx(90), ry(turn))));
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringR = (inner: number, outer: number, order?: number) => ({
  textureSheet: FLAT, rotation3d: pane(),
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order === undefined ? {} : { order }) },
});
const arcR = (radius: number, width: number, arc: number, turn: number, order?: number) => ({
  textureSheet: FLAT, rotation3d: pane(turn),
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 16 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order === undefined ? {} : { order }) },
});
type Tex = 'disc' | 'star' | 'puff' | 'flash';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

// ---- Timing.
const INTRO = 0.3;
const LOOP_END = 1.5;
const END = 2.4;
/** Loop period (s): every loop layer repeats exactly once per period. */
const P = LOOP_END - INTRO;
/** Outro: the pane lives OUT_LIFE, swells, flashes and shrinks away in steps over its last part. */
const OUT_LIFE = 0.62;
const BREAK = 0.42;
const DT = 1 / 60;
const CL = 0.04;

/** The barrier: a tall standing crescent, the arc of a circle of radius R round the holder's front (its centre C is
 * behind the barrier, on the holder's side), W thick in the middle and tapering to points, spanning ARC degrees. */
const W = 0.36;
const ARC = 118;
/** Radius (m). */
const R = 1.0;
/** Where the shield sits relative to the unit's chest: a little forward-left of centre. */
const C: Vec3 = [0.55, 0.05, 0];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [], ...o,
});

// ---- The pane: one layer = intro (snaps up), loop (one particle a period, breathing), outro (swells, shrinks away).
/** Loop hits (loop time, s; screen angle on the barrier). */
const LOOP_HITS: { time: number; a: number }[] = [
  { time: 0.18, a: 160 },
  { time: 0.78, a: 202 },
];
/** Loop-layer life fraction where a loop hit lands (the layers are born one carrier life into the period). */
const HIT_T = LOOP_HITS.map((h) => (h.time + CL - CL) / (P + DT));
/** A short beat after a hit lands (s): the body is pushed back (a squash) and the rim flashes light. */
const KICK = 0.06;
/** Breathing, with a squash on each hit: the body snaps in, then springs back past its size. */
const BREATH: Curve = [[0, 1], ...HIT_T.flatMap((t) => [[t, 1], [t + 0.004, 0.93], [t + KICK / (P + DT), 0.95], [t + (KICK * 2) / (P + DT), 1.02], [t + (KICK * 3) / (P + DT), 1]] as [number, number][]), [1, 1]];
const POP_IN: Curve = [[0, 0.2], [0.3, 1.2], [0.55, 0.9], [0.78, 1.04], [1, 1]];
const b = BREAK / OUT_LIFE;
const GO: Curve = [[0, 1], [b * 0.8, 1.03], [b, 1.07], [b + 0.08, 0.8], [b + 0.16, 0.8], [b + 0.24, 0.5], [b + 0.32, 0.5], [1, 0]];
type Layer = { id: string; shape: Partial<Emitter> & Pick<Emitter, 'render'>; delay: number };
const LAYERS: Layer[] = [
  { id: 'outline', shape: arcR(R + 0.07, W + 0.15, ARC + 10, 180), delay: 0 },
  { id: 'face', shape: arcR(R, W, ARC, 180), delay: 0.02 },
  { id: 'band', shape: arcR(R, W * 0.55, ARC - 6, 180), delay: 0.03 },
  { id: 'rim', shape: arcR(R, 0.07, ARC - 14, 180), delay: 0.04 },
  { id: 'gloss', shape: arcR(R - 0.1, 0.06, 26, 150), delay: 0.06 },
];
/** A hidden carrier that lifts the pane layers of one phase to the shield's place and fires them there. */
const lift = (id: string, phase: 'intro' | 'loop' | 'outro', subs: string[], bursts: { time: number; count: number }[]): Emitter => em({
  id, phase, loop: phase === 'loop', space: 'world', lifetime: CL, size: 0.01, bursts, velocity: carry(C, CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
});
const paneEmitters: Emitter[] = [
  lift('lift_in', 'intro', LAYERS.map((l) => `${l.id}_in`), [{ time: 0, count: 1 }]),
  lift('lift_loop', 'loop', LAYERS.map((l) => l.id), [{ time: 0, count: 1 }]),
  lift('lift_out', 'outro', LAYERS.map((l) => `${l.id}_out`), [{ time: 0, count: 1 }]),
  ...LAYERS.flatMap((l) => [
    em({ ...l.shape, id: `${l.id}_in`, sub: true, space: 'world', size: 1, lifetime: INTRO - CL - l.delay + DT, bursts: [{ time: l.delay, count: 1 }], sizeOverLifetime: POP_IN }),
    em({ ...l.shape, id: l.id, sub: true, space: 'world', size: 1, maxParticles: 3, lifetime: P + DT, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BREATH }),
    em({ ...l.shape, id: `${l.id}_out`, sub: true, space: 'world', size: 1, lifetime: OUT_LIFE, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: GO }),
  ]),
];

// ---- Hits on the face (loop, twice a period) and the proc hit: a hidden carrier flies to the hit point and fires a
// flare (a light four-point star over a darker backing star), a small oval ripple and sparks there.
/** A point on the barrier at screen angle `a` (degrees, 180 = its middle) and radius `r`, with the TILT yaw. */
const onArc = (a: number, r = R - W * 0.4): Vec3 => {
  const x = r * Math.cos(rad(a)), y = r * Math.sin(rad(a));
  return [C[0] + x * Math.cos(rad(TILT)), C[1] + y, C[2] - x * Math.sin(rad(TILT))];
};
const HIT_SUBS = ['hit_back', 'hit', 'ripple_o', 'ripple', 'hit_sparks'];
const hits: Emitter[] = [
  ...LOOP_HITS.map((h, i) => em({
    id: `hit${i}_c`, phase: 'loop', loop: true, space: 'world', lifetime: CL, size: 0.01, bursts: [{ time: h.time, count: 1 }],
    velocity: carry(onArc(h.a), CL), subEmitters: HIT_SUBS.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
  })),
  em({
    id: 'hit_back', sub: true, space: 'world', maxParticles: 3, lifetime: 0.14, size: 0.62, rotation: 0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.6, 0.8], [1, 0]], render: sprite('star', 2),
  }),
  em({
    id: 'hit', sub: true, space: 'world', maxParticles: 3, lifetime: 0.13, size: 0.42, rotation: 0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.6, 0.8], [1, 0]], render: sprite('star', 2),
  }),
  // A fat crescent flash on the face at the hit point, bulging out the way the blow came: a dark band under a light
  // core with a white first frame; it pops past its size, then shrinks out.
  ...([['ripple_o', 0.3, 0.26, 150], ['ripple', 0.29, 0.15, 130]] as const).map(([id, r, w, arc]) => em({
    id, sub: true, space: 'world', maxParticles: 3, lifetime: 0.17, size: 1, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.25], [0.5, 1], [1, 0]], ...arcR(r, w, arc, 180, 2),
  })),
  em({
    id: 'hit_sparks', sub: true, space: 'world', maxParticles: 12, lifetime: [0.22, 0.32], size: [0.08, 0.11], speed: [1.4, 2.2],
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.03 }, gravity: 3, rotation: [0, 360],
    sizeOverLifetime: [[0, 1.2], [0.5, 1], [1, 0]], render: sprite('star', 2),
  }),
];

// ---- Lightning: short arcs crackle on along the rim, a few at a time, each at its own place and beat; small crackle
// stars pop on the face (a steady stream plus a seed burst at steady-state ages).
const ARCS: { turn: number; times: number[] }[] = [
  { turn: 140, times: [0.05, 0.62] },
  { turn: 172, times: [0.32, 0.95] },
  { turn: 198, times: [0.14, 0.7] },
  { turn: 225, times: [0.45, 1.05] },
];
const ARC_LIFE = 0.14;
const crackle: Emitter[] = [
  ...ARCS.map((a, i) => em({
    id: `fl_arc${i}_c`, phase: 'loop', loop: true, space: 'world', lifetime: CL, size: 0.01,
    bursts: a.times.map((time) => ({ time, count: 1 })), velocity: carry(C, CL),
    subEmitters: [{ trigger: 'death', emitter: `fl_arc${i}_o` }, { trigger: 'death', emitter: `fl_arc${i}` }], render: sprite('disc'),
  })),
  ...ARCS.map((a, i) => em({
    id: `fl_arc${i}_o`, sub: true, space: 'world', maxParticles: 3, lifetime: ARC_LIFE, size: 1, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.97], [0.3, 1.04], [1, 1.02]], ...arcR(R + 0.13, 0.15, 28, a.turn),
  })),
  ...ARCS.map((a, i) => em({
    id: `fl_arc${i}`, sub: true, space: 'world', maxParticles: 3, lifetime: ARC_LIFE, size: 1, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.97], [0.3, 1.04], [1, 1.02]], ...arcR(R + 0.11, 0.08, 24, a.turn),
  })),
  // Crackle sparks: at each arc a hidden carrier fires a few small stars off the rim.
  ...ARCS.map((a, i) => em({
    id: `fl_spark${i}_c`, phase: 'loop', loop: true, space: 'world', lifetime: CL, size: 0.01,
    bursts: a.times.map((time) => ({ time, count: 1 })), velocity: carry(onArc(a.turn, R + 0.12), CL),
    subEmitters: [{ trigger: 'death', emitter: 'fl_zap' }, { trigger: 'death', emitter: 'fl_crackle' }], render: sprite('disc'),
  })),
  // A jagged six-ray zap where the arc strikes, two frames.
  em({
    id: 'fl_zap', sub: true, space: 'world', maxParticles: 4, lifetime: 0.12, size: 0.5, rotation: [0, 60], bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0]], render: sprite('flash', 2),
  }),
  em({
    id: 'fl_crackle', sub: true, space: 'world', maxParticles: 16, lifetime: [0.14, 0.22], size: [0.13, 0.19], speed: [1.0, 1.8],
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.05 }, rotation: [0, 90],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0]], render: sprite('star', 2),
  }),
];

// ---- Proc (a big hit), and the break at the end of the outro.
const PROC_HIT = onArc(182);
const proc: Emitter[] = [
  em({
    id: 'proc_c', phase: 'proc', space: 'world', lifetime: CL, size: 0.01, bursts: [{ time: 0, count: 1 }], velocity: carry(PROC_HIT, CL),
    subEmitters: ['big_back', 'big', 'ripple_o', 'ripple', 'hit_sparks'].map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
  }),
  em({
    id: 'big_back', sub: true, space: 'world', lifetime: 0.15, size: 0.95, rotation: 0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.6, 0.8], [1, 0]], render: sprite('star', 2),
  }),
  em({
    id: 'big', sub: true, space: 'world', lifetime: 0.14, size: 0.66, rotation: 0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.6, 0.8], [1, 0]], render: sprite('star', 2),
  }),
];
const brk: Emitter[] = [
  em({
    id: 'break_c', phase: 'outro', space: 'world', lifetime: CL, size: 0.01, bursts: [{ time: BREAK - CL, count: 1 }], velocity: carry(onArc(180), CL),
    subEmitters: ['break_back', 'break_flash', 'shards'].map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
  }),
  em({
    id: 'break_back', sub: true, space: 'world', lifetime: 0.2, size: 1.7, rotation: 15, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0]], render: sprite('puff', 3),
  }),
  em({
    id: 'break_flash', sub: true, space: 'world', lifetime: 0.2, size: 1.42, rotation: 15, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0]], render: sprite('puff', 3),
  }),
  em({
    id: 'shards', sub: true, space: 'world', maxParticles: 16, lifetime: [0.36, 0.48], speed: [0.9, 1.6], size: [1, 1.4],
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.45 }, gravity: 6, velocity: [0, 0.6, 0],
    rotation3d: [[60, 120], [0, 360], [0, 40]], textureSheet: FLAT, sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0, outer: 0.12, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 3 },
  }),
];

const emitters: Emitter[] = [...paneEmitters, ...crackle, ...hits, ...proc, ...brk];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const layer: Record<string, Gradient> = {
    face: flat(p[1], 0.3),
    band: flat(p[1], 0.5),
    outline: flat(p[0]),
    rim: flat(p[3]),
    gloss: flat(p[4]),
  };
  const g: Record<string, Gradient> = {
    hit_back: flat(p[1]),
    hit: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    ripple_o: flat(p[1]),
    ripple: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
    hit_sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    big_back: flat(p[1]),
    big: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    break_back: flat(p[0]),
    break_flash: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    shards: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.55, p[1], 1]]),
    fl_zap: only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.45, p[3], 1]])),
    fl_crackle: only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
  };
  for (const l of LAYERS) {
    g[`${l.id}_in`] = layer[l.id]!;
    g[l.id] = l.id === 'rim'
      // Rim flash: snaps to white as each hit lands and settles back (8 keys, the engine limit).
      ? [{ t: 0, color: p[3], a: 1 }, ...HIT_T.flatMap((t) => [
        { t, color: p[3], a: 1 }, { t: t + 0.004, color: p[4], a: 1 }, { t: t + (KICK * 2) / (P + DT), color: p[3], a: 1 },
      ]), { t: 1, color: p[3], a: 1 }]
      : layer[l.id]!;
    // Outro: the rim and gloss flash light just before the break.
    g[`${l.id}_out`] = l.id === 'rim' || l.id === 'gloss'
      ? bandsAt([[0, layer[l.id]![0]!.color, 1], [b * 0.7, p[4], 1]])
      : layer[l.id]!;
  }
  ARCS.forEach((_, i) => {
    g[`fl_arc${i}_o`] = only(el, ['lightning'], flat(p[1]));
    g[`fl_arc${i}`] = only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]));
  });
  for (const e of emitters) if (/_c$/.test(e.id) || e.id.startsWith('lift_')) g[e.id] = HIDDEN;
  return g;
};

/** Defensive tier: lightning muted 30 % toward grey; neutral is grey already. */
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(k === 'neutral' ? p : (p.map((c) => mute(c, 0.3)) as unknown as Palette), k)]));
const BASE = ELEMENTS.lightning!;

export default defineEffect({
  id: 'shield/handheld',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
