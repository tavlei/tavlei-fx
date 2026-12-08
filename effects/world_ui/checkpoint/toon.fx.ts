// world_ui/checkpoint, toon (fire, neutral; idle): a post with a pennant flag that lights up when reached. The post
// (dark outline shell, muted body, thin pale stripe) stands on a flat base; the flag hangs dark and dull until the
// pop. On the pop the flag flips to its lit bands with a pale one-frame flash and an overshoot, a beacon (three
// stacked puffs: outline, body, pale core; fire: the flame, neutral: a clean lamp) pops in on top of the post and
// flickers on twos, a hard ring snaps up the post, a ground ring pulses out, and a few short sparks flick up. Motes
// (fire: embers) climb the post while it holds. A two-step orange halo sits behind the fire beacon (neutral has none: clean sparks and rings only) (the one soft-looking
// part, for the idle tier's blurry read). It leaves with a small hop and two steps down. Idle tier: small and muted.
// Elevated rig view (the rings lie flat). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
/** Neutral as a cool slate ramp (not pure grey): dark slate outline, mid body, near-white core. */
const SLATE: Palette = ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'];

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

/** Whole effect (s). */
const END = 1.6;
/** The pop: the flag lights at T_POP (s). */
const T_POP = 0.14;
/** Exit: hop up, then three steps down (0.7, 0.4, gone at T_X2); the hold is short so the outro gets the time. */

const SEED = 0.05;

/** A curve written in seconds of the effect, for a particle born at `birth` s that lives `life` s. */
const cv = (birth: number, life: number, pts: [number, number][]): Curve => {
  const f = pts.map(([t, v]): [number, number] => [Math.min(1, Math.max(0, (t - birth) / life)), v]);
  if (f[0]![0] > 0) f.unshift([0, f[0]![1]]);
  if (f[f.length - 1]![0] < 1) f.push([1, f[f.length - 1]![1]]);
  return f;
};
/** Pop in at `t`: a small squashed seed, past its size, settle. */
const appear = (t: number, from = 0.35): [number, number][] => [
  [t - 0.004, 0], [t, from], [t + 0.03, 1.22], [t + 0.07, 0.93], [t + 0.1, 1.04], [t + 0.14, 1],
];
/** The exit: a hop up, two steps down, gone. */
const exitAt = (t: number, hop = 1.12): [number, number][] => [[t, 1], [t + 0.03, hop], [t + 0.06, hop], [t + 0.065, 0.7], [t + 0.12, 0.7], [t + 0.125, 0.4], [t + 0.18, 0.4], [t + 0.185, 0]];
/** The outro is staggered: glow first, then flower and flag, then the post, the base last. */
const X_HALO = 1.0, X_TOP = 1.14, X_POST = 1.26, X_BASE = 1.36;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A crescent wedge turned upright (+X to +Y): outer edge `top` m above the particle, narrowing to a point `len` below. */
const wedge = (top: number, len: number, wide: number, rot: [number, number, number]) => ({
  textureSheet: FLAT, rotation3d: rot,
  render: {
    mode: 'mesh' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
    mesh: { procedural: 'crescent' as const, radius: top, width: len, arc: (2 * Math.asin(Math.min(1, wide / 2 / top)) * 180) / Math.PI, segments: 14 },
  },
});
const UP: [number, number, number] = [90, 90, 0];
/** The flag points to +X from the post: the wide end is on the post, the point is the particle. */
const FLAGROT: [number, number, number] = [90, 180, 0];

type Look = {
  ink: string; body: string; hi: string; core: string; shade: string; spark: string; sparkTail: string;
  dimInk: string; dimBody: string;
};
const roles = (p: Palette, fire: boolean): Look => ({
  ink: fire ? mute(p[0], 0.1) : p[1],
  body: fire ? mute(p[2], 0.3) : p[2],
  hi: fire ? mute(p[3], 0.25) : p[3],
  core: p[4],
  shade: p[0],
  spark: fire ? mute(p[3], 0.2) : p[3],
  sparkTail: fire ? mute(p[2], 0.3) : p[2],
  dimInk: fire ? mute(p[0], 0.1) : p[0],
  dimBody: fire ? mute(p[1], 0.45) : mute(p[1], 0.2),
});

const base = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'render' | 'size'>): Emitter => ({
  anchor: 'source', phase: 'anticipation', loop: false, maxParticles: 1, lifetime: END, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
});
const flatDisc = (size: number, order = 0) => ({
  size, render: { mode: 'horizontal' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) },
});
const puff = (size: number, order: number) => ({
  size, render: { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) },
});

/** Post: top edge (m), length, width. Planted in the ground, narrowing to a stake. */
const TOP = 1.15, PW = 0.09, PAD = 0.04;
/** Flag: length (m), height at the post; its tip sits at (FX, FY); the pole end is at x = 0. */
const FL = 0.55, FH = 0.4, FX = 0.58, FY = 1.0;
/** Beacon centre height (m). */
const BY = 1.25;

/** Seed life: an unseen carrier that flies to a spot and fires its subs on death. */
const seed = (id: string, phase: 'anticipation' | 'impact', time: number, at: [number, number, number], subs: string[]): Emitter =>
  base({
    id, phase, size: 0.001, lifetime: SEED, bursts: [{ time, count: 1 }], velocity: carry(at, SEED),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  });
const SL = END - SEED;
/** A piece born from a seed at SEED s: lives to the end. */
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'render' | 'size'>): Emitter => {
  const { phase: _p, ...e } = base({ ...o, sub: true, lifetime: o.lifetime ?? SL });
  return e as Emitter;
};

const flicker = (t0: number, t1: number, lo: number, hi: number, step = 0.1, ph = 0): [number, number][] => {
  const out: [number, number][] = [];
  let k = ph;
  for (let t = t0; t < t1; t += step, k++) out.push([t, k % 2 ? hi : lo], [Math.min(t + step - 0.004, t1), k % 2 ? hi : lo]);
  return out;
};

const POP: [number, number][] = [[T_POP - 0.004, 0], [T_POP, 0.4], [T_POP + 0.03, 1.3], [T_POP + 0.07, 0.9], [T_POP + 0.1, 1.05], [T_POP + 0.14, 1]];
/** Beacon and halo are carried by seeds that die at T_POP, so they are born at T_POP and live to the end. */
const BL = END - T_POP;
const beaconSize = (jit: number): Curve =>
  cv(T_POP, BL, [...POP.slice(1), [T_POP + 0.26, 1], ...flicker(T_POP + 0.26, X_TOP - 0.02, 1 - jit, 1 + jit, 0.1, 0), ...exitAt(X_TOP)]);
const haloSize = cv(T_POP, BL, [[T_POP, 0], [T_POP + 0.005, 1.15], [T_POP + 0.14, 1.15], [T_POP + 0.145, 1], ...exitAt(X_HALO, 1)]);

/** The flag does not scale out (it would drift off the post): its layers end in order, core, body, outline. */
const FLAG_END = { flag_core: X_TOP + 0.02, flag: X_TOP + 0.09, flag_ink: X_TOP + 0.16 };
const flagSize = (end: number) => cv(SEED, end - SEED, [
  [0, 0], [0.06, 0], [0.065, 0.55], [0.1, 1], [T_POP - 0.004, 1], [T_POP, 0.9], [T_POP + 0.03, 1.14], [T_POP + 0.07, 0.96], [T_POP + 0.11, 1.03], [T_POP + 0.15, 1],
  [T_POP + 0.3, 1], ...flicker(T_POP + 0.3, X_TOP - 0.04, 1, 1.07, 0.18, 0),
]);

const POST: Curve = cv(0, END, [[0, 0], [0.005, 0.4], [0.05, 1.08], [0.09, 0.97], [0.12, 1], [T_POP, 1], [T_POP + 0.03, 1.07], [T_POP + 0.08, 0.98], [T_POP + 0.12, 1], ...exitAt(X_POST, 1)]);
const BASE: Curve = cv(0, END, [[0, 0], [0.005, 0.5], [0.05, 1.1], [0.1, 1], [T_POP, 1], [T_POP + 0.03, 1.12], [T_POP + 0.1, 1], ...flicker(T_POP + 0.3, X_POST - 0.02, 1, 1.06, 0.3, 1), ...exitAt(X_BASE, 1)]);

const post = (id: string, top: number, len: number, wide: number): Emitter => base({ id, size: 1, sizeOverLifetime: POST, ...wedge(top, len, wide, UP) });

const emitters: Emitter[] = [
  seed('halo_seed', 'anticipation', T_POP - SEED, [0, BY, 0], ['halo_out', 'halo_in']),
  sub({ id: 'halo_out', lifetime: BL, size: 0.6, sizeOverLifetime: haloSize, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 } }),
  sub({ id: 'halo_in', lifetime: BL, size: 0.38, sizeOverLifetime: haloSize, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 } }),
  // Ground: base disc (outline, body) and a ground ring that pulses out on the pop.
  base({ id: 'ground_ring', phase: 'impact', size: 0.7, lifetime: 0.34, sizeOverLifetime: [[0, 0.45], [0.3, 1.05], [1, 1.25]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 } }),
  base({ id: 'base_ink', sizeOverLifetime: BASE, ...flatDisc(0.62, -1) }),
  base({ id: 'base', sizeOverLifetime: BASE, ...flatDisc(0.46, -1) }),
  // The post: outline shell, body, pale stripe.
  post('post_ink', TOP + PAD, TOP + 2 * PAD, PW + 2 * PAD),
  post('post', TOP, TOP, PW),
  post('post_core', TOP - 0.1, TOP * 0.55, PW * 0.3),
  // The flag, carried to its tip (outline shell, body, pale stripe).
  seed('flag_seed', 'anticipation', 0, [FX, FY, 0], ['flag_ink', 'flag', 'flag_core']),
  sub({ id: 'flag_ink', size: 1, lifetime: FLAG_END.flag_ink - SEED, sizeOverLifetime: flagSize(FLAG_END.flag_ink), ...wedge(FL + 0.03, FL + 0.03, FH + 0.06, FLAGROT) }),
  sub({ id: 'flag', size: 1, lifetime: FLAG_END.flag - SEED, sizeOverLifetime: flagSize(FLAG_END.flag), ...wedge(FL, FL, FH, FLAGROT) }),
  sub({ id: 'flag_core', size: 1, lifetime: FLAG_END.flag_core - SEED, sizeOverLifetime: flagSize(FLAG_END.flag_core), ...wedge(FL * 0.8, FL * 0.55, FH * 0.3, FLAGROT) }),
  // The beacon, carried above the post: three stacked puffs.
  seed('beacon_seed', 'anticipation', T_POP - SEED, [0, BY, 0], ['b_ink', 'b_body', 'b_hi']),
  sub({ id: 'b_ink', lifetime: BL, ...puff(0.34, 0), sizeOverLifetime: beaconSize(0.07) }),
  sub({ id: 'b_body', lifetime: BL, ...puff(0.25, 0), sizeOverLifetime: beaconSize(0.1) }),
  sub({ id: 'b_hi', lifetime: BL, ...puff(0.13, 0), sizeOverLifetime: beaconSize(0.14) }),
  // The ring snaps up the post twice (second one smaller and weaker).
  base({ id: 'ring_up', phase: 'impact', size: 0.9, lifetime: 0.42, velocity: [0, 2.2, 0], bursts: [{ time: 0.02, count: 1 }], sizeOverLifetime: [[0, 0.7], [0.3, 1.05], [1, 0.8]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 } }),
  base({ id: 'ring_up2', phase: 'impact', size: 0.75, lifetime: 0.34, velocity: [0, 2.2, 0], bursts: [{ time: 0.12, count: 1 }], sizeOverLifetime: [[0, 0.7], [0.3, 1.05], [1, 0.8]], render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 } }),
  seed('spark_seed', 'anticipation', T_POP - SEED, [0, BY, 0], ['sparks']),
  {
    ...sub({ id: 'sparks', size: [0.14, 0.17], lifetime: 0.3, speed: [1.6, 2.1], maxParticles: 8, bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 0.6, 0],
      sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.7, 0.8], [1, 0]], render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 } }),
  },
  // Motes (fire: embers) climb the post while it holds.
  base({ id: 'motes', phase: 'impact', size: [0.12, 0.16], lifetime: [0.7, 0.8], speed: [0.05, 0.12], maxParticles: 6, velocity: [0, 0.9, 0], rotation: [-20, 20],
    bursts: [{ time: 0.08, count: 2 }, { time: 0.4, count: 2 }, { time: 0.7, count: 2 }], shape: { type: 'sphere', radius: 0.28 },
    sizeOverLifetime: [[0, 0.2], [0.2, 1.15], [0.5, 1], [1, 0]], render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 } }),
];

const look = (p: Palette, fire: boolean): Record<string, Gradient> => {
  const c = roles(p, fire);
    const lit = (dim: string, on: string, hot: string, end: number, t0 = T_POP) => { const L = end - SEED; return bandsAt([[0, dim, 1], [(t0 - SEED) / L, on, 1], [(t0 + 0.06 - SEED) / L, hot, 1], [(t0 + 0.12 - SEED) / L, on, 1]]); };
  const pop = (t: number) => (t - T_POP) / BL;
  const s = (id: string) => [id, bandsAt([[0, c.core, 0]])] as const;
  return {
    halo_seed: bandsAt([[0, c.core, 0]]), beacon_seed: bandsAt([[0, c.core, 0]]), flag_seed: bandsAt([[0, c.core, 0]]), spark_seed: bandsAt([[0, c.core, 0]]),
    ...Object.fromEntries([s('halo_seed')]),
    halo_out: bandsAt([[0, c.body, fire ? 0.24 : 0], [pop(T_POP + 0.15), c.body, fire ? 0.18 : 0]]),
    halo_in: bandsAt([[0, c.hi, fire ? 0.2 : 0], [pop(T_POP + 0.15), c.hi, fire ? 0.14 : 0]]),
    ground_ring: bandsAt([[0, c.hi, 0.7], [0.4, c.body, 0.5], [0.7, c.body, 0.22]]),
    base_ink: bandsAt([[0, c.dimInk, 1]]),
    base: bandsAt([[0, c.dimBody, 1], [T_POP / END, c.body, 1]]),
    post_ink: bandsAt([[0, c.dimInk, 1]]),
    post: bandsAt([[0, c.dimBody, 1], [T_POP / END, c.body, 1]]),
    post_core: bandsAt([[0, c.dimBody, 1], [T_POP / END, c.core, 1], [(T_POP + 0.07) / END, c.hi, 1]]),
    flag_ink: bandsAt([[0, c.dimInk, 1]]),
    flag: lit(c.dimBody, c.body, c.hi, FLAG_END.flag),
    flag_core: lit(c.dimInk, c.hi, c.core, FLAG_END.flag_core),
    b_ink: bandsAt([[0, c.ink, 1]]),
    b_body: bandsAt([[0, c.body, 1], [pop(T_POP + 0.05), c.body, 1]]),
    b_hi: bandsAt([[0, c.core, 1], [pop(T_POP + 0.07), c.hi, 1]]),
    ring_up: bandsAt([[0, c.hi, 0.9], [0.45, c.body, 0.7], [0.75, c.body, 0.3]]),
    ring_up2: bandsAt([[0, c.body, 0.7], [0.5, c.body, 0.4], [0.75, c.ink, 0.2]]),
    sparks: bandsAt([[0, c.spark, 1], [0.3, c.sparkTail, 1], [0.65, c.ink, 0.8]]),
    motes: bandsAt([[0, c.core, 1], [0.4, c.spark, 1], [0.75, c.sparkTail, 0.85]]),
  };
};

const ELEMENTS = { fire: look(FIRE, true), neutral: look(SLATE, false) };

export default defineEffect({
  id: 'world_ui/checkpoint',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_POP },
    { name: 'impact', start: T_POP, end: T_POP + 0.15 },
    { name: 'dissipation', start: T_POP + 0.15, end: END },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
});
