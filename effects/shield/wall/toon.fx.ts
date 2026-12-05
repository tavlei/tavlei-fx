// shield/wall, toon: a square energy pane standing in front of a unit (defensive intensity). A cel panel facing the
// camera: a faint pane with an inner frame and a small hub square, a dark outline band and a bright rim band; a thin scan frame runs
// out from the hub twice per loop (bursts on the loop period, so the loop is seamless) and sheds rising star motes. It grows
// out from the centre with an overshoot, takes a hit with a flash, a panel-shaped ripple frame and sparks (proc) and breaks into
// falling square chips in the outro. One look, recoloured per element from its taxonomy ramp. Defensive tier: muted bands.
// Numbers are art, tuned by eye on the factory renders; none is a target.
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
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s): every loop layer repeats exactly once per period, so frames one period apart match. */
const P = LOOP_END - INTRO;

const colours = (p: Palette) => ({
  ink: p[0],
  fill: mute(p[1], 0.3),
  shade: mute(p[1], 0.3),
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
const BREATH: Curve = [[0, 1], [0.25, 1.025], [0.5, 1], [0.75, 1.025], [1, 1]];
const OUT_LIFE = 0.28;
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


/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` is fully inside the disc, so the mesh is one flat
 * colour edge to edge (the mesh uvs would otherwise draw the disc's round edge over the mesh). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Square wall: corner distance O of the 4-segment ring mesh turned 45 degrees (side = O * sqrt 2, ~1.9 m). */
const O = 1.34;
const square = (inner: number, outer: number) => ({
  textureSheet: FLAT, rotation3d: [90, 45, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 4 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
const sprite = (texture: 'disc' | 'soft_circle' | 'star', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'billboard' as const, texture, blend, intensity: 1 } });

// Back to front: glow, the faint pane, the inner frame, the outline band, the rim band, the hub.
const IN = O * 0.875 / Math.SQRT2; // half side inside the frame (m)
const PIECES: PieceDef[] = [
  { id: 'glow', colour: (c) => flat(c.glow, 0.1), delay: 0.04, em: { size: 3.0, ...sprite('soft_circle', 'additive') } },
  { id: 'pane', colour: (c) => flat(c.fill, 0.28), delay: 0.03, em: { size: 1, ...square(0, O * 0.9) } },
  { id: 'inner', colour: (c) => flat(c.rim, 0.7), delay: 0.1, em: { size: 1, ...square(O * 0.6, O * 0.64) } },
  { id: 'outline', colour: (c) => flat(c.ink), delay: 0, em: { size: 1, ...square(O * 0.86, O * 1.04) } },
  { id: 'rim', colour: (c) => flat(c.rim), delay: 0, em: { size: 1, ...square(O * 0.885, O * 1.0) } },
  { id: 'hub', colour: (c) => flat(c.shade, 0.6), delay: 0.16, em: { size: 1, ...square(O * 0.22, O * 0.27) } },
];

const extras: Emitter[] = [
  {
    // Scan: a thin square frame runs out from the hub to the rim twice per loop period (bursts on the period: seamless).
    id: 'shimmer', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.5, speed: 0, size: 1, rate: 0,
    bursts: [0, 1].map((k) => ({ time: (k * P) / 2, count: 1 })), shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 3.1]], ...square(O * 0.27, O * 0.3),
  },
  {
    // Motes rise off the pane.
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: [0.6, 0.8], speed: 0, size: [0.1, 0.14],
    rate: 12, bursts: [], rotation: [-20, 20], shape: { type: 'circle', radius: IN }, space: 'local', velocity: [0, 0.7, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.4, 1], [1, 0]], ...sprite('star'),
  },
  // Proc (hit): a flash and a panel-shaped ripple frame at the hit, the pane flares.
  {
    id: 'hit_ripple', phase: 'proc', anchor: 'source', loop: false, maxParticles: 2, lifetime: 0.34, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }, { time: 0.09, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.45, 0.8], [1, 0.95]], ...square(O * 0.88, O * 0.96),
  },
  {
    id: 'hit_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.12, speed: 0, size: 0.8, rate: 0,
    bursts: [{ time: 0, count: 1 }], rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.2]], ...sprite('star'),
  },
  {
    id: 'hit_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8, lifetime: [0.25, 0.35], speed: [1.6, 2.4],
    size: [0.1, 0.14], rate: 0, bursts: [{ time: 0, count: 6 }], rotation: [-20, 20], shape: { type: 'circle', radius: 0.05 },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]], ...sprite('star'),
  },
  // Outro: the pane flashes bright (the break beat), then breaks into chips that drop.
  {
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: OUT_LIFE - 0.04, speed: 0, size: 1,
    rate: 0, bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.5, 1.06], [1, 1.02]], ...square(0, O * 0.92),
  },
  {
    id: 'chips', phase: 'outro', anchor: 'source', loop: false, maxParticles: 24, lifetime: [0.4, 0.5], speed: [0.4, 1.2],
    size: [0.9, 1.3], rate: 0, bursts: [{ time: OUT_LIFE - 0.02, count: 20 }], rotation3d: [[90, 90], [0, 90], [0, 0]],
    shape: { type: 'circle', radius: IN }, space: 'world', gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]], ...square(0, 0.12),
  },
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  const out: Record<string, Gradient> = {};
  for (const d of PIECES) for (const id of [`${d.id}_in`, d.id, `${d.id}_out`]) out[id] = d.colour(c);
  out.shimmer = bandsAt([[0, c.rim, 0.9], [0.6, c.rim, 0.45]]);
  out.break_flash = bandsAt([[0, c.hi, 0.9], [0.4, c.rim, 0.7], [0.75, c.hi, 0.9]]);
  out.motes = bandsAt([[0, c.hi, 1], [0.4, c.rim, 1], [0.75, c.mid, 1]]);
  out.hit_ripple = bandsAt([[0, c.hi, 1], [0.4, c.rim, 0.9], [0.75, c.mid, 0.6]]);
  out.hit_flash = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.hit_sparks = bandsAt([[0, c.hi, 1], [0.45, c.rim, 1], [0.8, c.mid, 1]]);
  out.chips = bandsAt([[0, c.hi, 1], [0.1, c.rim, 1], [0.5, c.mid, 1]]);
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
