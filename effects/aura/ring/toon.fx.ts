// aura/ring, toon: a flat cel ring around a unit's middle that shows an active buff (defensive intensity). A muted
// band over a dark outline band with a thin highlight band inside, three tapered rune arcs just outside it, a thin
// ring that runs out from the band four times per loop and star motes that rise off it and pop away. It switches on
// with a ring flash and an overshoot (layers one after another), breathes while it holds (one particle per layer per
// loop period, pulses on the period, steady random motes: the loop is seamless) and shrinks away in the outro with a
// last puff of motes. One look, recoloured per element; dark inverts the value order (dark band, light outline).
// Rendered in the elevated rig view (a ring lying flat). Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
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
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s): every loop layer repeats exactly once per period (or a whole number of times), and the random
 * streams are steady, so frames one period apart match. */
const P = LOOP_END - INTRO;

/** Element colours. Dark: inverted glow (dark bodies, a light outline and rim). Defensive tier: muted mid bands. */
const colours = (p: Palette, invert: boolean) => ({
  ink: invert ? mute(p[3], 0.2) : p[0],
  shade: invert ? p[0] : mute(p[1], 0.3),
  band: invert ? p[1] : mute(p[2], 0.3),
  hi: invert ? mute(p[2], 0.15) : mute(p[3], 0.2),
  core: invert ? p[3] : p[4],
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc, so a mesh draws one flat
 * colour edge to edge (its own uvs would draw the disc's round edge over it). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

type PieceDef = {
  id: string;
  colour: (c: Colours) => Gradient;
  em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>;
  /** intro start (s): layers pop in one after another */
  delay: number;
  /** outro: how long the layer takes to shrink away (s); layers leave at different times */
  out: number;
};
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2, colorOverLifetime: [] } as const;
/** Breath: two slow swells per loop period. */
const BREATH: Curve = [[0, 1], [0.25, 1.04], [0.5, 1], [0.75, 1.04], [1, 1]];

/** One layer as three emitters: pops in with an overshoot (intro), one particle per loop period (loop), shrinks away
 * after a small swell (outro). */
function piece(d: PieceDef): Emitter[] {
  return [
    {
      ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      sizeOverLifetime: [[0, 0.2], [0.45, 1.15], [0.7, 0.95], [0.85, 1.02], [1, 1]],
    } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BREATH } as Emitter,
    {
      ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: d.out, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 0]],
    } as Emitter,
  ];
}
const pieceLooks = (pieces: PieceDef[], c: Colours): Record<string, Gradient> =>
  Object.fromEntries(pieces.flatMap((d) => [`${d.id}_in`, d.id, `${d.id}_out`].map((id) => [id, d.colour(c)])));

/** Flat ring lying around the unit (XZ plane: the ring mesh as it is), drawn flat by FLAT. */
const ring = (inner: number, outer: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** Tapered arc lying in the ring plane, centred at `turn` degrees. */
const arc = (radius: number, width: number, deg: number, turn: number) => ({
  textureSheet: FLAT, rotation3d: [0, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});

/** Ring radius (m) around the unit's middle. */
const R = 0.95;

// Back to front: low glow, outline band, main band, inner highlight band, three rune arcs outside the band.
const PIECES: PieceDef[] = [
  {
    id: 'glow', colour: (c) => flat(c.glow, 0.14), delay: 0.06, out: 0.3,
    em: { size: 2.9 * R, render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1 } },
  },
  // Floor: a translucent shade disc inside the band, so the ring keeps a solid face on a light ground.
  { id: 'floor', colour: (c) => flat(c.shade, 0.3), delay: 0, out: 0.42, em: { size: 1, ...ring(0, R * 0.82) } },
  { id: 'outline', colour: (c) => flat(c.ink), delay: 0, out: 0.42, em: { size: 1, ...ring(R * 0.8, R * 1.06) } },
  { id: 'band', colour: (c) => flat(c.band), delay: 0, out: 0.42, em: { size: 1, ...ring(R * 0.83, R * 1.02) } },
  { id: 'band_hi', colour: (c) => flat(c.hi), delay: 0.04, out: 0.36, em: { size: 1, ...ring(R * 0.83, R * 0.88) } },
  ...[0, 120, 240].map((turn, i): PieceDef => ({
    id: `arc${i}`, colour: (c) => flat(c.hi), delay: 0.1 + 0.04 * i, out: 0.3 - 0.04 * i,
    em: { size: 1, ...arc(R * 1.22, R * 0.08, 70, turn + 30) },
  })),
];

const extras: Emitter[] = [
  {
    // Pulse: a thin ring runs out from the band four times per loop period and fades in bands.
    id: 'pulse', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 0.5, speed: 0, size: 1, rate: 0,
    bursts: [0, 1, 2, 3].map((k) => ({ time: (k * P) / 4, count: 1 })), shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.35, 1.25], [1, 1.45]], ...ring(R * 0.95, R * 1.02),
  },
  {
    // Motes: small stars rise off the ring and pop away.
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20, lifetime: [0.6, 0.8], speed: [0.05, 0.15],
    size: [0.1, 0.14], rate: 14, bursts: [], rotation: [-20, 20], shape: { type: 'sphere', radius: R }, space: 'local',
    velocity: [0, 0.9, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.45, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: one bright ring snaps out as the aura switches on.
    id: 'flash_ring', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.3, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0.05, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.3], [1, 1.55]], ...ring(R * 0.94, R * 1.02),
  },
  {
    // Outro: the motes go up in one last puff as the ring shrinks away.
    id: 'out_motes', phase: 'outro', anchor: 'source', loop: false, maxParticles: 14, lifetime: [0.35, 0.5], speed: [0.2, 0.5],
    size: [0.12, 0.16], rate: 0, bursts: [{ time: 0.05, count: 12 }], rotation: [-20, 20], shape: { type: 'sphere', radius: R },
    space: 'local', velocity: [0, 1.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette, invert: boolean): Record<string, Gradient> => {
  const c = colours(p, invert);
  return {
    ...pieceLooks(PIECES, c),
    pulse: bandsAt([[0, c.hi, 1], [0.3, c.band, 0.85], [0.65, c.band, 0.45]]),
    motes: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.7, c.band, 1]]),
    flash_ring: bandsAt([[0, c.core, 1], [0.3, c.hi, 1], [0.65, c.band, 0.6]]),
    out_motes: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.7, c.band, 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.arcane!;
const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'aura/ring',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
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
  lights: [{ id: 'aura_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.7], [1, 0.7]], range: 3 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  // A ring around the unit lies flat: the elevated view shows it as a ring, the side view would show a line.
  rigView: 'elevated',
});
