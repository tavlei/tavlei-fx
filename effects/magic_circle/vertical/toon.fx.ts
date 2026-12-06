// magic_circle/vertical, toon: an upright sigil standing at the caster (defensive intensity). Flat cel rings facing
// the camera: a fat outer ring with a dark outline band, three tapered rune arcs, an inner ring, a hexagram of two thin triangles and a four-point star
// at the centre. Rings pop in one after another (outer first) with a scale overshoot, breathe while the loop runs,
// pulse a thin ring outward twice per loop and shrink away in the outro with a star flash and a spray of sparkles.
// The disc stays open (no plate): the glyph lines carry the shape. Hexagram and star counter-rotate in steps against the
// rune band. One look, recoloured per element from its taxonomy ramp; dark gets a light lilac outline band.
// Defensive tier: muted mid bands, low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};

/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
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

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s): every loop layer repeats exactly once per period, so frames one period apart match. */
const P = LOOP_END - INTRO;
const OUTRO = END - LOOP_END;

/** Piece colours per element. Dark: a light lilac outline band around the purple rings, so the circle keeps its
 * edge on a dark background instead of sinking into it. */
const colours = (p: Palette, invert: boolean) => ({
  ink: invert ? mute(p[3], 0.1) : p[0],
  band: invert ? p[2] : mute(p[2], 0.3),
  hi: invert ? mute(p[3], 0.1) : mute(p[3], 0.2),
  core: p[4],
  glow: p[2],
});

/** Flat ring in the camera plane (the ring mesh lies in XZ; rotation3d x 90 stands it up). `turn` rotates it in its
 * own plane (degrees): a second copy at 180 covers the texture seam of the first. */
const ring = (inner: number, outer: number, segments = 64) => ({ procedural: 'ring' as const, inner, outer, segments });

type Look = Record<string, Gradient>;
type PieceDef = {
  id: string;
  /** colour key of the element look */
  colour: (c: ReturnType<typeof colours>) => Gradient;
  em: Omit<Emitter, 'id' | 'phase' | 'loop' | 'lifetime' | 'bursts' | 'rate' | 'colorOverLifetime' | 'anchor' | 'speed' | 'shape' | 'space' | 'maxParticles'>;
  /** intro start (s): layers pop in one after another */
  delay: number;
  /** outro: how long this layer takes to shrink away (s) */
  out: number;
  breathe?: boolean;
};

const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2, colorOverLifetime: [] } as const;

/** One layer as three emitters: pops in (intro), holds one particle per loop period (loop), shrinks away (outro). */
function piece(d: PieceDef): Emitter[] {
  return [
    {
      ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      sizeOverLifetime: [[0, 0], [0.5, 1.18], [0.75, 0.95], [1, 1]],
    },
    {
      ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: d.breathe ? [[0, 1], [0.25, 1.04], [0.5, 1], [0.75, 1.04], [1, 1]] : [[0, 1], [1, 1]],
    },
    {
      ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: d.out, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 0]],
    },
  ];
}

const S = 0.78; // whole sigil scale: the outer ring stays just above the ground
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
const meshR = (mesh: ReturnType<typeof ring>, turn = 0) => ({
  rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});

/** One rune arc: 100 degrees, tapering to points at both ends. */
const arc = { procedural: 'crescent' as const, radius: 0.99, width: 0.12, arc: 100, segments: 32 };

const PIECES: PieceDef[] = [
  {
    id: 'glow', colour: (c) => flat(c.glow, 0.035), delay: 0.1, out: 0.3,
    em: { size: 3.0 * S, render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 } },
  },
  // No seal plate: the disc interior stays open, so the glyph lines alone carry the shape (a glyph of light, not a coin).
  // Outer ring: dark outline band under a fat mid band; each drawn twice (turned 180) to hide the mesh texture seam.
  { id: 'outer_ink', colour: (c) => flat(c.ink), delay: 0, out: 0.42, breathe: true, em: { size: S, ...meshR(ring(1.02, 1.22)) } },
  { id: 'outer_ink2', colour: (c) => flat(c.ink), delay: 0, out: 0.42, breathe: true, em: { size: S, ...meshR(ring(1.02, 1.22), 180) } },
  { id: 'outer', colour: (c) => flat(c.band), delay: 0, out: 0.42, breathe: true, em: { size: S, ...meshR(ring(1.06, 1.17)) } },
  { id: 'outer2', colour: (c) => flat(c.band), delay: 0, out: 0.42, breathe: true, em: { size: S, ...meshR(ring(1.06, 1.17), 180) } },
  // Rune band: three tapered arcs (crescent meshes) between the outer and the inner ring.
  ...[30, 150, 270].map((turn, i): PieceDef => ({
    id: `arc${i}`, colour: (c) => flat(c.hi), delay: 0.06 + 0.03 * i, out: 0.36, breathe: true,
    em: { size: S, ...meshR(arc, turn) },
  })),
  { id: 'inner', colour: (c) => flat(c.band), delay: 0.12, out: 0.3, breathe: true, em: { size: S, ...meshR(ring(0.7, 0.77)) } },
  { id: 'inner2', colour: (c) => flat(c.band), delay: 0.12, out: 0.3, breathe: true, em: { size: S, ...meshR(ring(0.7, 0.77), 180) } },
  // Hexagram: two thin triangles (a 3-segment ring), point up and point down.
  { id: 'tri_up', colour: (c) => flat(c.hi), delay: 0.16, out: 0.24, em: { size: S, ...meshR(ring(0.6, 0.66, 3), 90) } },
  { id: 'tri_down', colour: (c) => flat(c.hi), delay: 0.2, out: 0.24, em: { size: S, ...meshR(ring(0.6, 0.66, 3), -90) } },
  {
    id: 'core', colour: (c) => flat(c.core), delay: 0.22, out: 0.18, breathe: true,
    em: { size: 0.5 * S, rotation: 45, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 } },
  },
];

const extras: Emitter[] = [
  {
    // Pulse: a thin ring leaves the outer ring twice per loop and fades in bands.
    id: 'pulse', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 0.6, speed: 0, size: S, rate: 0,
    bursts: [{ time: 0.1, count: 1 }, { time: 0.1 + P / 2, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.3, 1.12], [1, 1.22]], ...meshR(ring(1.12, 1.18)),
  },
  {
    // Sparkles: small stars pop on the sigil and drift out.
    id: 'sparks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: [0.5, 0.7], speed: [0.15, 0.35],
    size: [0.1, 0.14], rate: 7, bursts: [], rotation: [-20, 20], shape: { type: 'circle', radius: 0.95 * S }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro flash: the centre star flares as the rings collapse into it.
    id: 'flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.22, speed: 0, size: 1.2 * S, rate: 0,
    bursts: [{ time: 0.16, count: 1 }], rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'burst', phase: 'outro', anchor: 'source', loop: false, maxParticles: 12, lifetime: [0.3, 0.4], speed: [1.6, 2.4],
    size: [0.1, 0.15], rate: 0, bursts: [{ time: 0.18, count: 10 }], rotation: [-20, 20], shape: { type: 'circle', radius: 0.1 },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

/** Rune band turn in the loop: the three arcs step clockwise in STEPS stepped beats (cel "on twos" motion, no smooth
 * spin); 120 degrees per loop period, so with three arcs 120 degrees apart the band looks the same one period later
 * (seamless). One emitter per arc and step, each held for one step (a hair longer, so no frame falls between). */
const STEPS = 6;
const ARC_TURNS = [30, 150, 270];
const steppedArcs: Emitter[] = ARC_TURNS.flatMap((turn, i) =>
  Array.from({ length: STEPS }, (_, k): Emitter => ({
    ...one, size: S, ...meshR(arc, turn - (120 / STEPS) * k), id: `arc${i}_s${k}`, phase: 'loop', loop: true,
    lifetime: P / STEPS + 0.002, bursts: [{ time: (k * P) / STEPS, count: 1 }], sizeOverLifetime: [[0, 1], [1, 1]],
  } as Emitter)),
);
/** Hexagram and centre star turn the other way, also stepped: 60 degrees per loop period for the hexagram (its own
 * symmetry, so seamless) and 90 for the four-point star. Two motions against each other keep the hold alive. */
const COUNTER: { id: string; turn: number; per: number }[] = [
  { id: 'tri_up', turn: 90, per: 60 },
  { id: 'tri_down', turn: -90, per: 60 },
];
const triMesh = ring(0.6, 0.66, 3);
const steppedTris: Emitter[] = COUNTER.flatMap((t) =>
  Array.from({ length: STEPS }, (_, k): Emitter => ({
    ...one, size: S, ...meshR(triMesh, t.turn + (t.per / STEPS) * k), id: `${t.id}_s${k}`, phase: 'loop', loop: true,
    lifetime: P / STEPS + 0.002, bursts: [{ time: (k * P) / STEPS, count: 1 }], sizeOverLifetime: [[0, 1], [1, 1]],
  } as Emitter)),
);
const steppedCore: Emitter[] = Array.from({ length: STEPS }, (_, k): Emitter => ({
  ...one, size: 0.5 * S, rotation: 45 - (90 / STEPS) * k, id: `core_s${k}`, phase: 'loop', loop: true,
  lifetime: P / STEPS + 0.002, bursts: [{ time: (k * P) / STEPS, count: 1 }],
  sizeOverLifetime: [[0, 1], [0.5, 1.08], [1, 1]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
} as Emitter));
const STEPPED = /^(arc\d|tri_up|tri_down|core)$/;
const look = (p: Palette, invert: boolean): Look => {
  const c = colours(p, invert);
  const out: Look = {};
  for (const d of PIECES) {
    const g = d.colour(c);
    out[`${d.id}_in`] = g;
    if (!STEPPED.test(d.id)) out[d.id] = g; // rune arcs, hexagram and core loop as stepped emitters
    out[`${d.id}_out`] = g;
  }
  for (const e of steppedArcs) out[e.id] = flat(c.hi);
  for (const e of steppedTris) out[e.id] = flat(c.hi);
  for (const e of steppedCore) out[e.id] = flat(c.core);
  out.pulse = bandsAt([[0, c.hi, 1], [0.35, c.band, 0.8], [0.7, c.band, 0.4]]);
  out.sparks = bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.band, 1]]);
  out.flash = bandsAt([[0, c.core, 1], [0.5, c.hi, 1]]);
  out.burst = bandsAt([[0, c.core, 1], [0.45, c.hi, 1], [0.8, c.band, 1]]);
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.arcane!;
const emitters: Emitter[] = [...PIECES.flatMap(piece).filter((e) => !STEPPED.test(e.id)), ...steppedArcs, ...steppedTris, ...steppedCore, ...extras];

export default defineEffect({
  id: 'magic_circle/vertical',
  style: 'toon',
  taxonomy: { role: 'magic_circle', attach: ['caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [{ id: 'sigil_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [1, 0.8]], range: 3 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'side',
});
