// world_ui/alert, toon (fire, neutral; idle): an alert "!" pops above a unit that spotted the player. The mark is a tall
// bar narrowing to a point over a round dot, in three flat bands (dark outline shell, muted body, thin pale core). It
// starts as a small squashed seed (anticipation), pops past its size with a pale flash on its core while a
// thin ring snaps out and short sparks (neutral: clean slate sparks; fire: amber flame licks) flick out round it, then
// settles, gives one small nod halfway, and leaves with a little hop up and two steps down. A faint two-step halo sits
// behind it (the one soft-looking part, for the idle tier's blurry read); a few small motes (fire: embers) drift up.
// Idle tier: small and muted. Side rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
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

/** Whole effect (s); the mark lives all of it. */
const END = 1.6;
/** The pop: the seed squashes small, then the mark pops past its size at T_POP (s). */
const T_POP = 0.1;
const POP = T_POP / END;
/** Mark scale over its life: small squashed seed, pop past size, settle, a small nod halfway, a hop up and two
 * steps down at the end. */
const MARK: Curve = [
  [0, 0], [0.01, 0.42], [0.045, 0.32], [POP - 0.005, 0.3], [POP + 0.02, 1.28], [POP + 0.06, 0.92], [POP + 0.1, 1.04],
  [POP + 0.14, 1], [0.48, 1], [0.51, 1.07], [0.55, 1], [0.8, 1], [0.83, 1.12], [0.86, 1.12], [0.865, 0.62],
  [0.92, 0.62], [0.925, 0], [1, 0],
];
/** The pale flash: one frame on the pop. */
const FLASH = [POP, POP + 0.06] as const;

const roles = (p: Palette, fire: boolean) => ({
  ink: fire ? mute(p[0], 0.1) : p[1],
  body: fire ? mute(p[2], 0.3) : p[2],
  hi: fire ? mute(p[3], 0.25) : p[3],
  core: p[4],
  /** Halo shade: the ramp's darkest step, so the outer halo tints a light ground and stays quiet on a dark one. */
  shade: p[0],
  /** Spark accent: amber licks (fire), pale slate sparks (neutral). */
  spark: fire ? mute(p[3], 0.2) : p[3],
  sparkTail: fire ? mute(p[2], 0.3) : p[2],
});
type Roles = ReturnType<typeof roles>;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** The "!" bar: a crescent turned upright (+X to +Y) facing the camera; its outer edge is `top` m above the particle,
 * it narrows along a smooth curve to a point `len` m below that, and is `wide` m across at the top. */
const bar = (top: number, len: number, wide: number) => ({
  textureSheet: FLAT, rotation3d: [90, 90, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
    mesh: { procedural: 'crescent' as const, radius: top, width: len, arc: (2 * Math.asin(wide / 2 / top) * 180) / Math.PI, segments: 14 },
  },
});
const dot = (size: number, order: number) => ({
  size, render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) },
});

type Piece = { id: string; fill: keyof Roles; flash?: keyof Roles; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'> };
const piece = (d: Piece): Emitter => ({
  anchor: 'source', phase: 'anticipation', loop: false, maxParticles: 1, lifetime: END, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', sizeOverLifetime: MARK, colorOverLifetime: [],
  ...d.em, id: d.id,
});
const flashing = (base: string, flash: string): Gradient => bandsAt([[0, base, 1], [FLASH[0], flash, 1], [FLASH[1], base, 1]]);

/** Bar: top edge, length, width (m); the dot sits at the particle. Smaller than the quest marker (idle alert). */
const TOP = 1.05, LEN = 0.68, WIDE = 0.34, PAD = 0.045;
const PIECES: Piece[] = [
  { id: 'bar_ink', fill: 'ink', em: { size: 1, ...bar(TOP + PAD, LEN + 2.2 * PAD, WIDE + 2 * PAD) } },
  { id: 'bar', fill: 'body', flash: 'hi', em: { size: 1, ...bar(TOP, LEN, WIDE) } },
  { id: 'bar_core', fill: 'hi', flash: 'core', em: { size: 1, ...bar(TOP - 0.05, LEN * 0.55, WIDE * 0.32) } },
  { id: 'dot_ink', fill: 'ink', em: dot(0.36, 0) },
  { id: 'dot', fill: 'body', flash: 'hi', em: dot(0.26, 1) },
];

/** Where the halo and the flare centre sit (m above the source): about the middle of the "!". */
const MID = 0.55;
const SEED = 0.05;
/** An unseen seed that flies to `at` (m above the source) and fires `subs` there on death, `time` s into its phase. */
const seed = (id: string, phase: 'anticipation' | 'impact' | 'dissipation', time: number, subs: string[]): Emitter => ({
  id, phase, anchor: 'source', loop: false, maxParticles: 1, lifetime: SEED, speed: 0, size: 0.001, rate: 0,
  bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: carry([0, MID, 0], SEED),
  colorOverLifetime: [], subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** Halo life: born SEED into the effect; steps in on the pop, one step wider on the pop, steps out with the mark. */
const HL = END - SEED;
const hp = (t: number) => (t - SEED) / HL;
const HALO_SIZE: Curve = [[0, 0], [hp(T_POP), 0], [hp(T_POP) + 0.005, 1.25], [hp(T_POP + 0.14), 1.25], [hp(T_POP + 0.145), 1],
  [hp(0.86 * END), 1], [hp(0.865 * END), 0.6], [hp(0.92 * END), 0.6], [hp(0.925 * END), 0], [1, 0]];
const halo = (id: string, size: number, order: number): Emitter => ({
  id, anchor: 'source', sub: true, loop: false, maxParticles: 1, lifetime: HL, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [], size,
  sizeOverLifetime: HALO_SIZE, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

const extras: Emitter[] = [
  seed('halo_seed', 'anticipation', 0, ['halo_out', 'halo_in']),
  // The flare seed fires SEED before the pop, so the ring and sparks are born on it.
  seed('flare_seed', 'anticipation', T_POP - SEED, ['ring', 'sparks']),
  // Halfway, with the nod, a second, quieter ring pings out to keep the eye on the mark.
  seed('ping_seed', 'dissipation', 0.51 * END - T_POP - 0.15 - SEED, ['ping']),
  halo('halo_out', 1.3, -2),
  halo('halo_in', 0.85, -1),
  {
    id: 'ping', sub: true, anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.3, speed: 0, size: 1.35,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.35, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // A thin ring snaps out round the mark on the pop and is the first thing gone.
    id: 'ring', sub: true, anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.26, speed: 0, size: 1.7,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 1.05], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Short sparks (neutral) / flame licks (fire) flick out round the mark on the pop, tilted up a little.
    id: 'sparks', sub: true, anchor: 'source', loop: false, maxParticles: 10, lifetime: 0.3, speed: [2.0, 2.4],
    size: [0.14, 0.17], rate: 0, bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.45 },
    space: 'local', velocity: [0, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Motes (fire: embers) drift up off the mark while it holds, gone before it leaves.
    id: 'motes', phase: 'impact', anchor: 'source', loop: false, maxParticles: 6, lifetime: [0.5, 0.6], speed: [0.05, 0.15],
    size: [0.14, 0.18], rate: 0, bursts: [{ time: 0.05, count: 2 }, { time: 0.45, count: 2 }, { time: 0.8, count: 2 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'local', velocity: [0, 0.8, 0], rotation: [-20, 20], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.2, 1.15], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette, fire: boolean): Record<string, Gradient> => {
  const c = roles(p, fire);
  const hp0 = hp(T_POP), hp1 = hp(T_POP + 0.14);
  return {
    ...Object.fromEntries(PIECES.map((d) => [d.id, d.flash ? flashing(c[d.fill], c[d.flash]) : bandsAt([[0, c[d.fill], 1]])])),
    halo_seed: bandsAt([[0, c.core, 0]]),
    flare_seed: bandsAt([[0, c.core, 0]]),
    ping_seed: bandsAt([[0, c.core, 0]]),
    ping: bandsAt([[0, c.hi, 0.8], [0.4, c.body, 0.55], [0.7, c.body, 0.25]]),
    halo_out: bandsAt([[0, c.shade, 0.26], [hp1, c.shade, 0.16]]),
    halo_in: bandsAt([[0, c.hi, 0.06], [hp0 + 0.001, c.hi, 0.06], [hp1, c.body, 0.03]]),
    ring: bandsAt([[0, c.body, 1], [0.45, c.body, 0.9], [0.75, c.ink, 0.6]]),
    sparks: bandsAt([[0, c.spark, 1], [0.3, c.sparkTail, 1], [0.65, c.ink, 0.8]]),
    motes: bandsAt([[0, c.core, 1], [0.4, c.spark, 1], [0.75, c.sparkTail, 0.85]]),
  };
};

const ELEMENTS = { fire: look(FIRE, true), neutral: look(SLATE, false) };
// Back to front: halos, ring, the mark (bar outline/body/core, dot outline/body), sparks and motes on top.
const emitters: Emitter[] = [...extras.slice(0, 7), ...PIECES.map(piece), ...extras.slice(7)];

export default defineEffect({
  id: 'world_ui/alert',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_POP },
    { name: 'impact', start: T_POP, end: T_POP + 0.15 },
    { name: 'dissipation', start: T_POP + 0.15, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
});
