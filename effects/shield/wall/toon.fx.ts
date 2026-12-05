// shield/wall, toon: an energy barrier standing in front of a unit (defensive intensity). Rebuilt from scratch after the
// 2026-12-06 audit, then reworked on its critic notes. A cel panel facing the camera with an open face: a dark outline
// band under a bright rim, a mid band and a faint inner glow that step toward a clear middle (fresnel-like), bright
// studs on the corners, a sparse curtain of rising streaks and one scan sweep per loop (seamless). It snaps in corners
// first with an overshoot; a hit (proc) flares a six-ray flash, a hard ring and sparks. The outro is the break, built
// up: the face cracks (a jagged crack, a flash and a ripple), the crack spreads in steps, the rim heats up band by band
// and shudders, then a ray flash with a coloured outer band, and the frame splits into bars that fly out and fall,
// with triangle shards and falling streaks. One look, recoloured per element from its taxonomy ramp. Defensive tier:
// muted bands. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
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
const LOOP_END = 1.3;
const END = 3.0;
/** Loop period (s): every loop layer repeats exactly once per period, so frames one period apart match. */
const P = LOOP_END - INTRO;
/** The outro is the break: the face cracks at its start, the crack spreads, the rim heats up, and at BREAK (s into the
 * outro) the frame splits into falling bars. The frame layers live until BREAK. */
const OUT_LIFE = 1.22;
const BREAK = OUT_LIFE;
const HEAT = 0.55;

const colours = (p: Palette) => ({
  ink: p[0],
  rim: mute(p[3], 0.25),
  hi: p[4],
  mid: mute(p[2], 0.25),
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

type PieceDef = {
  id: string;
  colour: (c: Colours) => Gradient;
  em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>;
  delay: number;
};
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2, colorOverLifetime: [] } as const;
/** Breath: two slow swells per loop period. */
const BREATH: Curve = [[0, 1], [0.25, 1.02], [0.5, 1], [0.75, 1.02], [1, 1]];
/** Outro: the frame swells before it cracks and is gone at the end of the particle. */
const SWELL: Curve = [[0, 1], [0.86, 1], [0.94, 1.04], [1, 1.07]];

/** One frame layer as three emitters: snaps in (intro), one particle per loop period (loop), swells and goes (outro). */
function piece(d: PieceDef): Emitter[] {
  return [
    {
      ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      sizeOverLifetime: [[0, 0.3], [0.4, 1.12], [0.65, 0.96], [0.85, 1.01], [1, 1]],
    } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BREATH } as Emitter,
    { ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: OUT_LIFE, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: SWELL } as Emitter,
  ];
}

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` is fully inside the disc, so the mesh is one flat
 * colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Square pane: corner distance O of the 4-segment ring mesh turned 45 degrees (side = O * sqrt 2, ~1.9 m). */
const O = 1.34;
const square = (inner: number, outer: number) => ({
  textureSheet: FLAT, rotation3d: [90, 45, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 4 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** Additive square band: light added to the scene (a glow band on a dark ground, nothing on a light one). */
const glowSquare = (inner: number, outer: number) => ({ ...square(inner, outer), render: { ...square(inner, outer).render, blend: 'additive' as const } });
/** A short thick arc (crescent mesh) centred `turn` degrees round the centre at distance `r`: a stud on the frame. */
const stud = (turn: number) => ({
  textureSheet: FLAT, rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius: O * 0.945, width: 0.2, arc: 9, segments: 4 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
const sprite = (texture: 'disc' | 'star' | 'flash' | 'ring_hard', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'billboard' as const, texture, blend, intensity: 1 } });
/** Half side inside the frame (m). */
const IN = (O * 0.8) / Math.SQRT2;

// Back to front: face tint, a mid-colour band at 0.6 alpha (reads on a light ground too), a faint additive inner glow band, outline, rim, a hot line, corner studs. The face is an additive tint so faint it
// only lifts a dark background a little and adds nothing on a light one: the pane is open, never a plate.
const PIECES: PieceDef[] = [
  { id: 'face', colour: (c) => flat(c.glow, 0.005), delay: 0.03, em: { size: 1, ...square(0, O * 0.88), render: { ...square(0, O * 0.88).render, blend: 'additive' } } },
  { id: 'band_in', colour: (c) => flat(c.glow, 0.03), delay: 0.08, em: { size: 1, ...glowSquare(O * 0.76, O * 0.85) } },
  { id: 'band_out', colour: (c) => flat(c.mid, 0.6), delay: 0.05, em: { size: 1, ...square(O * 0.85, O * 0.92) } },
  { id: 'outline', colour: (c) => flat(c.ink), delay: 0.03, em: { size: 1, ...square(O * 0.905, O * 1.025) } },
  { id: 'rim', colour: (c) => flat(c.rim), delay: 0.03, em: { size: 1, ...square(O * 0.92, O * 1.0) } },
  { id: 'line', colour: (c) => flat(c.hi), delay: 0.06, em: { size: 1, ...square(O * 0.95, O * 0.975) } },
  ...[45, 135, 225, 315].map((turn, i): PieceDef => ({ id: `stud${i}`, colour: (c) => flat(c.hi), delay: 0, em: { size: 1, ...stud(turn) } })),
];

/** The crack spreads in held steps (it jumps, as ice cracks). */
const CRACK: Curve = [[0, 0.35], [0.12, 0.35], [0.13, 0.68], [0.36, 0.68], [0.37, 0.88], [0.66, 0.88], [0.67, 1], [1, 1]];
/** Frame bars: eight short straight-ish pieces of the frame (crescent meshes on the frame line) fly out and fall. */
const BARS: Emitter[] = Array.from({ length: 8 }, (_, i): Emitter => {
  const turn = i * 45 + 22.5;
  const a = (turn * Math.PI) / 180;
  return {
    id: `bar${i}`, phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: [0.4, 0.48], speed: 0, size: 1, rate: 0,
    bursts: [{ time: BREAK - 0.02, count: 1 }], shape: { type: 'point' }, space: 'world', gravity: 12,
    velocity: [Number((0.75 * Math.cos(a)).toFixed(3)), Number((0.6 * Math.sin(a) + 0.8).toFixed(3)), 0],
    rotation3d: [[84, 96], [turn - 6, turn + 6], [0, 0]], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    textureSheet: FLAT,
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: O * 0.82, width: 0.09, arc: 34, segments: 6 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  };
});

/** Curtain streak: a tapered `streak` stretched along its upward run (head on top). */
const streak = { render: { mode: 'stretched' as const, stretch: 0.28, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 } };

const extras: Emitter[] = [
  {
    // Energy curtain: tapered streaks run up the pane, all the time (steady random stream: seamless loop).
    id: 'curtain', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, lifetime: [0.24, 0.34], speed: 0, size: [0.14, 0.18],
    rate: 14, bursts: [], shape: { type: 'sphere', radius: IN * 0.8 }, space: 'local', velocity: [0, 0.8, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.75, 1], [1, 0]], ...streak,
  },
  {
    // Sweep: once per loop period a row of bright streaks crosses the pane from bottom to top (a scan band).
    id: 'sweep', phase: 'loop', anchor: 'source', loop: true, maxParticles: 28, lifetime: 0.36, speed: 0, size: 0.09, rate: 0,
    bursts: [{ time: 0.42, count: 13 }], shape: { type: 'circle', radius: IN * 0.95 }, space: 'local',
    velocity: [0, 2.4, 0], gravity: -0.1, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]], ...streak,
  },
  {
    // Sweep start: a burst moving down from the centre, so the band begins at the foot of the pane.
    id: 'sweep_low', phase: 'loop', anchor: 'source', loop: true, maxParticles: 28, lifetime: 0.3, speed: 0, size: 0.09, rate: 0,
    bursts: [{ time: 0.24, count: 13 }], shape: { type: 'circle', radius: IN * 0.95 }, space: 'local',
    velocity: [0, -2.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]], ...streak,
  },
  // Proc (hit): a six-ray flash, a hard ring running out, sparks, and the rim flares.
  {
    id: 'hit_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.14, speed: 0, size: 1.1, rate: 0,
    bursts: [{ time: 0, count: 1 }], rotation: 0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]], ...sprite('flash'),
  },
  {
    id: 'hit_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.3, speed: 0, size: 1.4, rate: 0,
    bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.5, 0.85], [1, 1]], ...sprite('ring_hard'),
  },
  {
    id: 'hit_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8, lifetime: [0.22, 0.32], speed: [1.8, 2.6],
    size: [0.1, 0.14], rate: 0, bursts: [{ time: 0, count: 7 }], rotation: [-20, 20], shape: { type: 'circle', radius: 0.05 },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]], ...sprite('star'),
  },
  {
    id: 'hit_rim', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.2, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.05], [0.35, 0.98], [1, 1]], ...square(O * 0.88, O * 1.02),
  },
  // Outro, build: the face cracks (a jagged crack from the centre, a flash and a ripple), the crack spreads in steps,
  // then the rim heats up band by band until the break.
  {
    id: 'crack_rim', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: BREAK, speed: 0, size: 1.9, rate: 0,
    bursts: [{ time: 0, count: 1 }], rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: CRACK, render: { mode: 'billboard', texture: { file: 'textures/toon/crack_rim.png' }, blend: 'alpha', intensity: 1 },
  },
  {
    id: 'crack_core', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: BREAK, speed: 0, size: 1.9, rate: 0,
    bursts: [{ time: 0, count: 1 }], rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: CRACK, render: { mode: 'billboard', texture: { file: 'textures/toon/crack_core.png' }, blend: 'alpha', intensity: 1 },
  },
  {
    id: 'crack_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.14, speed: 0, size: 0.7, rate: 0,
    bursts: [{ time: 0, count: 1 }], rotation: 0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]], ...sprite('star'),
  },
  {
    id: 'crack_ripple', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.42, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.6, 0.8], [1, 0.95]], ...square(O * 0.84, O * 0.93),
  },
  {
    id: 'heat_rim', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: BREAK - HEAT, speed: 0, size: 1, rate: 0,
    bursts: [{ time: HEAT, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.86, 1], [0.94, 1.04], [1, 1.07]], ...square(O * 0.9, O * 1.0),
  },
  {
    id: 'heat_glow', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: BREAK - HEAT, speed: 0, size: 1, rate: 0,
    bursts: [{ time: HEAT, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.86, 1], [0.94, 1.04], [1, 1.07]], ...glowSquare(O * 0.78, O * 0.9),
  },
  // Break: a ray flash with a coloured outer band (reads on a light ground too); the frame splits into bars that fly
  // out and fall, with tumbling triangle shards and falling streaks.
  {
    id: 'break_band', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.22, speed: 0, size: 2.6, rate: 0,
    bursts: [{ time: BREAK - 0.03, count: 1 }], rotation: 15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.2]], ...sprite('flash'),
  },
  {
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.2, speed: 0, size: 2.0, rate: 0,
    bursts: [{ time: BREAK - 0.03, count: 1 }], rotation: 15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.2]], ...sprite('flash'),
  },
  ...BARS,
  {
    id: 'shards', phase: 'outro', anchor: 'source', loop: false, maxParticles: 24, lifetime: [0.36, 0.46], speed: [0.9, 1.7],
    size: [1, 1.5], rate: 0, bursts: [{ time: OUT_LIFE - 0.02, count: 20 }], rotation3d: [[60, 120], [0, 360], [0, 40]],
    shape: { type: 'circle', radius: IN }, space: 'world', gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    textureSheet: FLAT,
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0, outer: 0.13, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'fall', phase: 'outro', anchor: 'source', loop: false, maxParticles: 16, lifetime: [0.3, 0.4], speed: 0, size: 0.09, rate: 0,
    bursts: [{ time: OUT_LIFE - 0.01, count: 12 }], shape: { type: 'sphere', radius: IN * 0.8 }, space: 'world',
    velocity: [0, -2.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0]], ...streak,
  },
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  const out: Record<string, Gradient> = {};
  for (const d of PIECES) for (const id of [`${d.id}_in`, d.id, `${d.id}_out`]) out[id] = d.colour(c);
  out.curtain = bandsAt([[0, c.rim, 0.9], [0.25, c.mid, 0.85], [0.7, c.mid, 0.55]]);
  out.sweep = bandsAt([[0, c.hi, 1], [0.3, c.mid, 0.95]]);
  out.sweep_low = out.sweep;
  out.hit_flash = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.hit_ring = bandsAt([[0, c.hi, 1], [0.4, c.rim, 0.9], [0.75, c.mid, 0.6]]);
  out.hit_sparks = bandsAt([[0, c.hi, 1], [0.45, c.rim, 1], [0.8, c.mid, 1]]);
  out.hit_rim = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.break_flash = bandsAt([[0, c.hi, 1], [0.45, c.rim, 0.9], [0.8, c.mid, 0.6]]);
  out.break_band = bandsAt([[0, c.mid, 1], [0.5, c.mid, 0.8]]);
  out.crack_rim = flat(c.mid);
  out.crack_core = bandsAt([[0, c.hi, 1], [0.55, c.hi, 1], [0.56, c.rim, 1]]);
  out.crack_flash = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.crack_ripple = bandsAt([[0, c.hi, 1], [0.4, c.rim, 0.9], [0.75, c.mid, 0.6]]);
  out.heat_rim = bandsAt([[0, c.rim, 0.6], [0.35, c.rim, 1], [0.65, c.hi, 1]]);
  out.heat_glow = bandsAt([[0, c.glow, 0.04], [0.35, c.glow, 0.08], [0.65, c.glow, 0.14]]);
  for (let i = 0; i < 8; i++) out[`bar${i}`] = bandsAt([[0, c.hi, 1], [0.2, c.rim, 1], [0.6, c.mid, 1]]);
  out.shards = bandsAt([[0, c.hi, 1], [0.15, c.rim, 1], [0.55, c.mid, 1]]);
  out.fall = bandsAt([[0, c.rim, 0.9], [0.5, c.mid, 0.6]]);
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.arcane!;
const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'shield/wall',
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
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [
    { id: 'shield_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [1, 0.8]], range: 3 },
    { id: 'hit_light', anchor: 'source', phase: 'proc', color: 'element', intensity: [[0, 2], [1, 0]], range: 3 },
  ],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
