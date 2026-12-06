// shield/hex, toon: a hexagonal energy panel standing around a unit (defensive intensity). Flat cel layers facing the
// camera: a dark outline hexagon under a bright rim, two inner rim bands stepping down toward an open face (fresnel-like,
// no opaque fill), a faint inner panel line; once per loop a ripple hex runs out and the rim flares (an absorbed hit);
// single honeycomb cells light up, pop and go out all over the panel while it holds (random cells, so the loop has no
// seam to show). It snaps in with an overshoot, flares a cluster of cells and a ripple at the hit (proc) and shatters
// into falling hex chips in the outro. One look, recoloured per element from its taxonomy ramp. Defensive tier: muted
// bands, an open face so the unit stays visible. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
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
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s): every loop layer repeats exactly once per period, so frames one period apart match. */
const P = LOOP_END - INTRO;

const colours = (p: Palette) => ({
  ink: p[0],
  rim: mute(p[3], 0.25),
  hi: p[4],
  mid: mute(p[2], 0.25),
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

/** Billboard size whose `disc` / `crescent` mask (radius 0.9 of the half size) has radius `r`. */
const D = (r: number) => (2 * r) / 0.9;
/** Thin flat ring in the camera plane (ring mesh in XZ stood up); `turn` 180 is the seam-hiding second copy. */
const ringMesh = (inner: number, outer: number, turn = 0) => ({
  rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** Tapered arc (crescent mesh) in the camera plane, centred at `turn` degrees (0 = right, 90 = top). */
const arcMesh = (radius: number, width: number, arc: number, turn: number) => ({
  rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 32 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
const sprite = (texture: 'disc' | 'crescent' | 'soft_circle' | 'star', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'billboard' as const, texture, blend, intensity: 1 } });

type PieceDef = {
  id: string;
  colour: (c: Colours) => Gradient;
  em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>;
  delay: number;
};
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2, colorOverLifetime: [] } as const;
/** Breath: two slow swells per loop period. */
const BREATH: Curve = [[0, 1], [0.25, 1.025], [0.5, 1], [0.75, 1.025], [1, 1]];
const OUT_LIFE = 0.16;
/** Burst: the bubble swells and is gone at the end of the particle (one frame), as a bubble pops. */
const POP: Curve = [[0, 1], [0.6, 1.1], [1, 1.16]];

/** One bubble layer as three emitters: pops in (intro), one particle per loop period (loop), swells and pops (outro). */
function piece(d: PieceDef): Emitter[] {
  return [
    {
      ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      sizeOverLifetime: [[0, 0.2], [0.45, 1.14], [0.7, 0.95], [0.85, 1.02], [1, 1]],
    } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BREATH } as Emitter,
    { ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: OUT_LIFE, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: POP } as Emitter,
  ];
}


/** Hex radius (m, centre to corner). Flat top and bottom (the ring mesh with 6 segments, stood up). */
const RH = 1.05;
const hex = (inner: number, outer: number, turn = 0) => ({
  rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 6 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so the mesh draws one flat colour
 * edge to edge (no texture seam, no round edge). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const hexFlat = (inner: number, outer: number) => ({ ...hex(inner, outer), textureSheet: FLAT });
/** Additive flat band: light added to the scene (a glow band on a dark ground, nothing on a light one). */
const hexGlow = (inner: number, outer: number) => ({ ...hexFlat(inner, outer), render: { ...hex(inner, outer).render, blend: 'additive' as const } });

// Back to front: face tint, fresnel-like inner bands, outline, rim. The face is open: an additive tint (no dark fill,
// so it never reads as a plate and adds nothing on a light background) and two inner bands that step down in alpha
// toward the centre, so the panel is bright at the edge and clear in the middle. The outer band is the mid colour at 0.6 alpha (it also reads on a light ground); the inner one is a faint additive glow.
const PIECES: PieceDef[] = [
  { id: 'face', colour: (c) => flat(c.glow, 0.005), delay: 0.02, em: { size: 1, ...hexFlat(0, RH * 0.9), render: { ...hexFlat(0, RH * 0.9).render, blend: 'additive' } } },
  { id: 'band_in', colour: (c) => flat(c.glow, 0.03), delay: 0.06, em: { size: 1, ...hexGlow(RH * 0.68, RH * 0.8) } },
  { id: 'band_out', colour: (c) => flat(c.mid, 0.6), delay: 0.03, em: { size: 1, ...hexFlat(RH * 0.8, RH * 0.9) } },
  { id: 'panel', colour: (c) => flat(c.mid, 0.55), delay: 0.1, em: { size: 1, ...hexFlat(RH * 0.4, RH * 0.425) } },
  { id: 'outline', colour: (c) => flat(c.ink), delay: 0, em: { size: 1, ...hex(RH * 0.9, RH * 1.06) } },
  { id: 'outline2', colour: (c) => flat(c.ink), delay: 0, em: { size: 1, ...hex(RH * 0.9, RH * 1.06, 180) } },
  { id: 'rim', colour: (c) => flat(c.rim), delay: 0, em: { size: 1, ...hex(RH * 0.925, RH * 1.0) } },
  { id: 'rim2', colour: (c) => flat(c.rim), delay: 0, em: { size: 1, ...hex(RH * 0.925, RH * 1.0, 180) } },
];

/** One honeycomb cell: a small hex outline. */
const cell = (scale = 1) => hex(0.085 * scale, 0.125 * scale);
const extras: Emitter[] = [
  {
    // Honeycomb shimmer: single cells light up, pop and go out all over the panel.
    id: 'cells', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.3, 0.4], speed: 0, size: [0.9, 1.2],
    rate: 14, bursts: [], shape: { type: 'circle', radius: RH * 0.72 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.4, 1], [1, 0.85]], ...cell(),
  },
  // Hold reaction: once per loop period a ripple hex runs from the centre out to the rim (an absorbed hit), and the
  // rim answers with a short bright band when it arrives.
  {
    id: 'ripple', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.42, speed: 0, size: 1, rate: 0,
    bursts: [{ time: P * 0.45, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.12], [0.6, 0.8], [1, 0.97]], ...hex(RH * 0.86, RH * 0.95),
  },
  {
    id: 'rim_flare', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.16, speed: 0, size: 1, rate: 0,
    bursts: [{ time: P * 0.45 + 0.38, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.0], [0.4, 1.03], [1, 1]], ...hex(RH * 0.9, RH * 1.03),
  },
  // Proc (hit): a cluster of cells flares at the hit, the rim flashes, a ring runs out.
  {
    id: 'hit_cells', phase: 'proc', anchor: 'source', loop: false, maxParticles: 12, lifetime: [0.3, 0.42], speed: [0.2, 0.5],
    size: [1, 1.4], rate: 0, bursts: [{ time: 0, count: 10 }], shape: { type: 'circle', radius: RH * 0.35 }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [1, 0.8]], ...cell(),
  },
  {
    id: 'hit_ripple', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.3, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.5, 0.75], [1, 0.95]], ...hex(RH * 0.85, RH * 0.93),
  },
  {
    id: 'hit_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.12, speed: 0, size: 0.7, rate: 0,
    bursts: [{ time: 0, count: 1 }], rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.2]], ...sprite('star'),
  },
  {
    id: 'hit_rim', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.2, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.06], [0.35, 0.97], [0.7, 1.02], [1, 1]], ...hex(RH * 0.92, RH * 1.02),
  },
  // Outro: the panel shatters into hex chips that fly out and fall.
  {
    id: 'shards', phase: 'outro', anchor: 'source', loop: false, maxParticles: 24, lifetime: [0.4, 0.5], speed: [0.8, 1.6],
    size: [1.2, 1.7], rate: 0, bursts: [{ time: OUT_LIFE - 0.02, count: 18 }], shape: { type: 'circle', radius: RH * 0.85 },
    space: 'world', gravity: 5, rotation3d: [[80, 100], [0, 60], [0, 0]], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.07, outer: 0.125, segments: 6 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.2, speed: 0, size: 1, rate: 0,
    bursts: [{ time: OUT_LIFE - 0.02, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.1], [0.4, 1.25], [1, 1.32]], ...hex(RH * 0.96, RH * 1.02),
  },
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  const out: Record<string, Gradient> = {};
  for (const d of PIECES) for (const id of [`${d.id}_in`, d.id, `${d.id}_out`]) out[id] = d.colour(c);
  out.ripple = bandsAt([[0, c.hi, 0.9], [0.4, c.rim, 0.8], [0.8, c.mid, 0.5]]);
  out.rim_flare = bandsAt([[0, c.hi, 1], [0.5, c.rim, 0.8]]);
  out.cells = bandsAt([[0, c.hi, 1], [0.25, c.rim, 1], [0.6, c.mid, 0.8]]);
  out.hit_cells = bandsAt([[0, c.hi, 1], [0.3, c.rim, 1], [0.7, c.mid, 0.8]]);
  out.hit_ripple = bandsAt([[0, c.hi, 1], [0.4, c.rim, 0.9], [0.75, c.mid, 0.6]]);
  out.hit_flash = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.hit_rim = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.shards = bandsAt([[0, c.hi, 1], [0.2, c.rim, 1], [0.6, c.mid, 1]]);
  out.break_flash = bandsAt([[0, c.hi, 1], [0.4, c.rim, 0.8], [0.75, c.mid, 0.4]]);
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.tech!;
const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'shield/hex',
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
  defaultElement: 'tech',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [
    { id: 'shield_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [1, 0.8]], range: 3 },
    { id: 'hit_light', anchor: 'source', phase: 'proc', color: 'element', intensity: [[0, 2], [1, 0]], range: 3 },
  ],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
