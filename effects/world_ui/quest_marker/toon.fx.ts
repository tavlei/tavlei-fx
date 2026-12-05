// world_ui/quest_marker, toon (holy, neutral; idle): a floating "!" over a quest giver. A tall rounded bar that
// narrows to a point (three flat bands: dark outline shell, muted body, thin pale core) and a round dot under it
// (outline and body). Once per loop the mark bobs: it lands on its lowest point squashed small (anticipation), pops past its size
// with a pale flash (the peak) while a ring of short rays (holy) / clean sparks (neutral) flicks out around it, then it
// floats up, hangs and sinks back down for the next landing; a few small sparkles drift up off it during the float.
// Idle tier: small and muted. The loop
// is seamless: the mark pieces live exactly one period and are reborn where and how they ended; rays and motes die
// before the period ends. Side rig view. Numbers are art, tuned by eye on the renders; none is a target.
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

/** Loop period (s): one bob per period, landing at the seam. */
const P = 1.5;
/** Bob height (m): a ballistic hop of one period (v = g P / 2, h = g P^2 / 8). */
const HOP = 0.3;
const G = (8 * HOP) / (P * P);
const V = (G * P) / 2;
/** Frame k (1..12) of the rig sheet as a fraction of the period (frameTime = duration * (i + 0.5) / 12). */
const F = (k: number) => (k - 0.5) / 12;

/** Mark scale: squashed small at the landing (both ends of the period), pops past its size, settles. */
const BOB: Curve = [[0, 0.84], [0.035, 1.18], [F(2), 1.03], [F(3), 1], [F(10.3), 1], [F(11.6), 0.9], [1, 0.84]];
/** The pale flash spans the first frame after the landing. */
const FLASH_OFF = F(1.6);

const roles = (p: Palette, holy: boolean) => ({
  ink: holy ? mute(p[1], 0.35) : p[1],
  body: holy ? mute(p[2], 0.35) : p[2],
  hi: holy ? mute(p[3], 0.25) : p[3],
  core: p[4],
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

type Piece = { id: string; colour: (c: Roles) => Gradient; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'> };
/** One mark piece: one particle per period that hops once and lands where it started (seamless). */
const hop = (d: Piece): Emitter => ({
  anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [0, V, 0], gravity: G,
  sizeOverLifetime: BOB, colorOverLifetime: [], ...d.em, id: d.id,
});
const flashing = (base: string, flash: string, a = 1): Gradient => bandsAt([[0, flash, a], [FLASH_OFF, base, a]]);

/** Bar: top edge, length, width (m); the dot sits at the particle. */
const TOP = 1.22, LEN = 0.8, WIDE = 0.38, PAD = 0.05;

// Back to front: bar outline/body/core, dot outline/body.
const PIECES: Piece[] = [
  { id: 'bar_ink', colour: (c) => bandsAt([[0, c.ink, 1]]), em: { size: 1, ...bar(TOP + PAD, LEN + 2.2 * PAD, WIDE + 2 * PAD) } },
  { id: 'bar', colour: (c) => flashing(c.body, c.hi), em: { size: 1, ...bar(TOP, LEN, WIDE) } },
  { id: 'bar_core', colour: (c) => flashing(c.hi, c.core), em: { size: 1, ...bar(TOP - 0.05, LEN * 0.55, WIDE * 0.32) } },
  { id: 'dot_ink', colour: (c) => bandsAt([[0, c.ink, 1]]), em: dot(0.41, 0) },
  { id: 'dot', colour: (c) => flashing(c.body, c.hi), em: dot(0.3, 1) },
];

const extras: Emitter[] = [
  {
    // Rays (holy) / clean sparks (neutral): a ring of short streaks flicks out around the mark on the landing pop.
    id: 'rays', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: 0.3, speed: [2.2, 2.6],
    size: [0.09, 0.11], rate: 0, bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.5 },
    space: 'local', velocity: [0, 0.45, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Motes: a few small sparks drift up off the mark while it floats, and pop away before the next landing.
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: [0.55, 0.7], speed: [0.05, 0.15],
    size: [0.13, 0.16], rate: 0, bursts: [{ time: F(3) * P, count: 2 }, { time: F(5) * P, count: 2 }, { time: F(7) * P, count: 2 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'local', velocity: [0, 0.9, 0], rotation: [-20, 20], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.2, 1.15], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette, holy: boolean): Record<string, Gradient> => {
  const c = roles(p, holy);
  return {
    ...Object.fromEntries(PIECES.map((d) => [d.id, d.colour(c)])),
    rays: bandsAt([[0, c.hi, 1], [0.35, c.body, 1], [0.7, c.ink, 0.8]]),
    motes: bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.body, 0.85]]),
  };
};

const ELEMENTS = { holy: look(HOLY, true), neutral: look(SLATE, false) };
const emitters: Emitter[] = [...PIECES.map(hop), ...extras];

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
