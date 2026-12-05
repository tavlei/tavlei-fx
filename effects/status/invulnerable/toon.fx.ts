// status/invulnerable, toon (holy; basic): an untouchable unit inside a golden bubble. Intro: a golden flash (a
// four-point star and short rays) and the bubble pops out past full size and settles. Loop: a thin flat bubble round the
// whole body (brown-gold outline, gold rim, pale inner band; the inside stays clear, no plate) with curved white
// glints at the upper left and lower right; the bubble breathes, small gold sparkles rise inside it and thin light rays drift up.
// Outro: the bubble swells, flashes cream and pops into a last star and a scatter of sparkles. Basic tier: thin,
// muted bands.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Holy ramp of taxonomy/element.yaml, dark to light. */
const H = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'] as const;

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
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

const INK = mute(H[1], 0.15);
const GOLD = mute(H[2], 0.2);
const PALE = mute(H[3], 0.15);
const CORE = H[4];

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s). */
const P = LOOP_END - INTRO;
/** Bubble radius (m) round the body centre. */
const R = 1.0;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc (one flat colour). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Meshes lie in XZ; turned 90 deg about X they face the camera. */
const ring = (inner: number, outer: number) => ({
  textureSheet: FLAT, rotation3d: [90, 0, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});
const glintArc = (turn: number, radius: number, width: number, arc: number) => ({
  textureSheet: FLAT, rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 24 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});

type Piece = { id: string; colour: Gradient; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>; out: number };
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2 } as const;
/** Pop in past full size (white for the first frames), breathe in the loop, swell white and go in the outro. */
const POP: Curve = [[0, 0.25], [0.4, 1.14], [0.65, 0.95], [0.85, 1.02], [1, 1]];
const BREATH: Curve = [[0, 1], [0.25, 1.025], [0.5, 1], [0.75, 1.025], [1, 1]];
/** The same flat band, but white for the first `until` of life. */
const whiteFirst = (g: Gradient, until: number): Gradient => bandsAt([[0, CORE, g[0]!.a], [until, g[0]!.color, g[0]!.a]]);
function piece(d: Piece): Emitter[] {
  return [
    { ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO + 0.02, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: POP, colorOverLifetime: d.id.endsWith('_ink') ? d.colour : whiteFirst(d.colour, 0.2) } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P + 0.02, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BREATH, colorOverLifetime: d.colour } as Emitter,
    {
      ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: d.out, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 1], [1, 1.12]], colorOverLifetime: bandsAt([[0, d.colour[0]!.color, d.colour[0]!.a], [0.45, CORE, d.colour[0]!.a]]),
    } as Emitter,
  ];
}

const PIECES: Piece[] = [
  { id: 'rim_ink', colour: flat(INK), out: 0.16, em: { size: 1, ...ring(R - 0.02, R + 0.07) } },
  { id: 'rim', colour: flat(GOLD), out: 0.16, em: { size: 1, ...ring(R - 0.015, R + 0.03) } },
  { id: 'rim_pale', colour: flat(PALE, 0.8), out: 0.16, em: { size: 1, ...ring(R - 0.06, R - 0.015) } },
  // Glint: a curved white stroke and a dot at the upper left.
  { id: 'glint', colour: flat(CORE), out: 0.14, em: { size: 1, ...glintArc(135, R * 0.86, 0.08, 55) } },
  { id: 'glint_small', colour: flat(CORE), out: 0.14, em: { size: 1, ...glintArc(-45, R * 0.86, 0.05, 25) } },
];

const emitters: Emitter[] = [
  ...PIECES.flatMap(piece),
  // Pulse: twice per period a thin pale ring leaves the rim and fades: the bubble hums.
  {
    id: 'pulse', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.5, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0.3, count: 1 }, { time: 0.3 + P / 2, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, PALE, 0.9], [0.4, GOLD, 0.7], [0.75, GOLD, 0.35]]),
    sizeOverLifetime: [[0, 1], [1, 1.16]], ...ring(R - 0.01, R + 0.025),
  },
  // Sparkles: small gold four-point stars rise inside the bubble, pop big and shrink.
  {
    id: 'sparkles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, lifetime: [0.7, 0.9], speed: [0.05, 0.15],
    size: [0.13, 0.17], rate: 8, bursts: [], shape: { type: 'sphere', radius: 0.65 }, space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.25, PALE, 1], [0.6, GOLD, 1]]),
    sizeOverLifetime: [[0, 0.2], [0.12, 1.3], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // Rays: thin pale streaks drifting up inside the bubble.
  {
    id: 'rays', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: [0.6, 0.7], speed: 0,
    size: [0.05, 0.06], rate: 5, bursts: [], shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, 0.9, 0],
    colorOverLifetime: bandsAt([[0, PALE, 0.8], [0.6, GOLD, 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.4, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // Golden flash (proc = the start flare): a big four-point star and short rays.
  {
    id: 'flash_ink', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.3, speed: 0, size: 2.13, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: bandsAt([[0, GOLD, 1], [0.55, INK, 1], [0.75, INK, 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.3, speed: 0, size: 1.4, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.35, PALE, 1], [0.65, GOLD, 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash_rays', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10, lifetime: [0.22, 0.26], speed: [3.2, 3.8],
    size: [0.1, 0.12], rate: 0, bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.4, PALE, 1], [0.75, GOLD, 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // Outro: the bubble pops: a last star and sparkles scattered from the rim.
  {
    id: 'pop_ink', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.26, speed: 0, size: 1.57, rate: 0,
    bursts: [{ time: 0.14, count: 1 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: bandsAt([[0, GOLD, 1], [0.55, INK, 1], [0.75, INK, 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.26, speed: 0, size: 1.05, rate: 0,
    bursts: [{ time: 0.14, count: 1 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.4, PALE, 1], [0.7, GOLD, 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop_sparkles', phase: 'outro', anchor: 'source', loop: false, maxParticles: 14, lifetime: [0.4, 0.5], speed: [0.9, 1.3],
    size: [0.1, 0.14], rate: 0, bursts: [{ time: 0.14, count: 12 }], shape: { type: 'sphere', radius: R * 0.95 }, space: 'world',
    gravity: 1.2, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.3, PALE, 1], [0.6, GOLD, 0.9], [0.85, INK, 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'status/invulnerable',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: INTRO },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: {} } },
  emitters,
});
