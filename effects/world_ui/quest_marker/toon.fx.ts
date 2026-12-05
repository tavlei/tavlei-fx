// world_ui/quest_marker, toon (holy, neutral; idle): a floating "!" over a quest giver. A tall rounded bar that
// narrows to a point (three flat bands: dark outline shell, muted body, thin pale core) and a round dot under it
// (outline and body), over a faint two-step halo. Once per loop the mark bobs: it rises from rest, slows and squashes
// small just under the top (anticipation), pops past its size at the top with a pale flash (the peak) while a ring of
// short rays (holy) / clean sparks (neutral) flicks out around it and the halo flares a step brighter and wider, then it
// settles and sinks back to rest; a few small sparkles drift up off it. Idle tier: small and muted.
// The loop is seamless: the mark pieces live exactly one period and end where and how they started (rest pose, full
// size); the halo steps in after the seam and steps out before it; rays and motes die before the period ends.
// Side rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml holy ramp, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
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

/** Loop period (s): one bob per period, at rest at the seam, popping at the top at mid-loop. */
const P = 1.5;
const HALF = P / 2;
/** Bob height (m): a ballistic hop of one period (v = g P / 2, h = g P^2 / 8). */
const HOP = 0.3;
const G = (8 * HOP) / (P * P);
const V = (G * P) / 2;

/** Mark scale: full size at rest (both ends), squashes small just under the top, pops past its size at the top
 * (render frame 7, life 0.54), settles. Frames 1 and 12 (life 0.04, 0.96) match. */
const BOB: Curve = [[0, 1], [0.3, 1], [0.46, 0.86], [0.5, 0.86], [0.53, 1.2], [0.6, 1.05], [0.68, 1], [1, 1]];
/** The pale flash spans render frame 7 only. */
const FLASH = [0.5, 0.58] as const;

const roles = (p: Palette, holy: boolean) => ({
  ink: holy ? mute(p[1], 0.35) : p[1],
  body: holy ? mute(p[2], 0.35) : p[2],
  hi: holy ? mute(p[3], 0.25) : p[3],
  core: p[4],
  /** Halo shade: the ramp's darkest step, so the outer halo tints a light ground and stays quiet on a dark one. */
  shade: p[0],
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
/** The dot: a flat disc billboard at the particle. */
const dot = (size: number, order: number) => ({
  size, render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) },
});

type Piece = { id: string; fill: keyof Roles; flash?: keyof Roles; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'> };
/** One mark piece: one particle per period that hops once and lands where it started (seamless). */
const hop = (d: Piece): Emitter => ({
  anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [0, V, 0], gravity: G,
  sizeOverLifetime: BOB, colorOverLifetime: [], ...d.em, id: d.id,
});
const flashing = (base: string, flash: string): Gradient => bandsAt([[0, base, 1], [FLASH[0], flash, 1], [FLASH[1], base, 1]]);

/** Bar: top edge, length, width (m); the dot sits at the particle. */
const TOP = 1.22, LEN = 0.8, WIDE = 0.38, PAD = 0.05;

// Back to front: bar outline/body/core, dot outline/body.
const PIECES: Piece[] = [
  { id: 'bar_ink', fill: 'ink', em: { size: 1, ...bar(TOP + PAD, LEN + 2.2 * PAD, WIDE + 2 * PAD) } },
  { id: 'bar', fill: 'body', flash: 'hi', em: { size: 1, ...bar(TOP, LEN, WIDE) } },
  { id: 'bar_core', fill: 'hi', flash: 'core', em: { size: 1, ...bar(TOP - 0.05, LEN * 0.55, WIDE * 0.32) } },
  { id: 'dot_ink', fill: 'ink', em: dot(0.41, 0) },
  { id: 'dot', fill: 'body', flash: 'hi', em: dot(0.3, 1) },
];

/** Halo centre (m above the source): about the middle of the "!" at its mean height. */
const HALO_AT = 0.64;
/** Seed flight (s): an unseen seed flies to a point and fires a sub emitter there. */
const SEED = 0.05;
/** Halo life fraction of the pop (the halo is born about SEED after the loop start). */
const POP = (HALF - SEED) / P;
/** Halo size: steps in over frames 2-3, steady, one step wider on the pop and back over three frames, steps down on
 * frame 11 and is gone by frame 12, so neither side of the seam shows it. */
const HALO_SIZE: Curve = [[0, 0.45], [0.07, 0.45], [0.075, 0.8], [0.15, 0.8], [0.155, 1], [POP, 1], [POP + 0.005, 1.22],
  [POP + 0.1, 1.22], [POP + 0.105, 1.1], [POP + 0.19, 1.1], [POP + 0.195, 1], [0.8, 1], [0.805, 0.7], [0.885, 0.7],
  [0.89, 0], [1, 0]];
const halo = (id: string, size: number, order: number): Emitter => ({
  id, anchor: 'source', sub: true, loop: false, maxParticles: 2, lifetime: P, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [], size,
  sizeOverLifetime: HALO_SIZE, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** An unseen seed that flies to `at` (m above the source) by `time` + SEED and fires `subs` there. */
const seed = (id: string, time: number, at: number, subs: string[]): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: SEED, speed: 0, size: 0.001, rate: 0,
  bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: carry([0, at, 0], SEED),
  colorOverLifetime: [], subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

const extras: Emitter[] = [
  // Unseen seeds: the halo at the loop start, the rays at the top of the hop on the pop.
  seed('halo_seed', 0, HALO_AT, ['halo_out', 'halo_in']),
  seed('ray_seed', HALF - SEED, HOP, ['rays']),
  // Halo behind the mark (two flat steps): a wide faint dark-shade disc that tints a light ground, and a smaller
  // body-tone disc that glows on a dark one.
  halo('halo_out', 1.45, -2),
  halo('halo_in', 0.95, -1),
  {
    // Rays (holy) / clean sparks (neutral): a ring of short streaks flicks out around the dot on the pop at the top.
    id: 'rays', sub: true, anchor: 'source', loop: false, maxParticles: 12, lifetime: 0.3, speed: [2.2, 2.6],
    size: [0.09, 0.11], rate: 0, bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.5 },
    space: 'local', velocity: [0, 0.45, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Motes: a few small sparks drift up off the mark while it floats, and pop away before the next landing.
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: [0.55, 0.7], speed: [0.05, 0.15],
    size: [0.13, 0.16], rate: 0, bursts: [{ time: 0.2, count: 2 }, { time: 0.8, count: 2 }, { time: 0.8 + 0.25, count: 1 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'local', velocity: [0, 0.9, 0], rotation: [-20, 20], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.2, 1.15], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette, holy: boolean): Record<string, Gradient> => {
  const c = roles(p, holy);
  return {
    ...Object.fromEntries(PIECES.map((d) => [d.id, d.flash ? flashing(c[d.fill], c[d.flash]) : bandsAt([[0, c[d.fill], 1]])])),
    halo_seed: bandsAt([[0, c.core, 0]]),
    ray_seed: bandsAt([[0, c.core, 0]]),
    halo_out: bandsAt([[0, c.shade, 0.18], [POP, c.shade, 0.26], [POP + 0.105, c.shade, 0.22], [POP + 0.195, c.shade, 0.18]]),
    halo_in: bandsAt([[0, c.body, 0.05], [POP, c.hi, 0.09], [POP + 0.105, c.body, 0.06], [POP + 0.195, c.body, 0.05]]),
    rays: bandsAt([[0, c.hi, 1], [0.35, c.body, 1], [0.7, c.ink, 0.8]]),
    motes: bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.body, 0.85]]),
  };
};

const ELEMENTS = { holy: look(HOLY, true), neutral: look(SLATE, false) };
const emitters: Emitter[] = [...extras.slice(0, 4), ...PIECES.map(hop), ...extras.slice(4)];

export default defineEffect({
  id: 'world_ui/quest_marker',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.holy[e.id]! })),
});
