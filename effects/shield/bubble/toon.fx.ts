// shield/bubble, toon: a cartoon soap-bubble barrier around a unit (defensive intensity). Drawn like a cel bubble:
// a faint flat fill, a darker shade band along the bottom, a thin bright rim over a dark outline ring, and a glossy
// highlight crescent at the upper left. It pops in with an overshoot, breathes while it holds (one breath per half
// loop, so the loop is seamless), wobbles and ripples when hit (proc: a ring spreading out from the hit, a rim flash,
// a few sparkles) and bursts in the outro (it swells, vanishes in one frame and throws droplets).
// One look, recoloured per element from its taxonomy ramp. Defensive tier: muted bands, a low fill so the unit
// stays visible. Numbers are art, tuned by eye on the factory renders; none is a target.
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
  fill: mute(p[1], 0.3),
  shade: mute(p[1], 0.3),
  rim: mute(p[3], 0.25),
  hi: p[4],
  mid: mute(p[2], 0.25),
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

/** Bubble radius (m); the unit stands at the effect point, so the bubble reaches the ground. */
const R = 0.98;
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

// Back to front: glow, fill, shade band, outline, rim, highlight.
const PIECES: PieceDef[] = [
  { id: 'glow', colour: (c) => flat(c.glow, 0.1), delay: 0.04, em: { size: D(R * 1.25), ...sprite('soft_circle', 'additive') } },
  { id: 'fill', colour: (c) => flat(c.fill, 0.34), delay: 0, em: { size: D(R * 0.97), ...sprite('disc') } },
  // Shade: a wide tapered arc hugging the bottom inside the rim.
  { id: 'shade', colour: (c) => flat(c.shade, 0.55), delay: 0.02, em: { size: 1, ...arcMesh(R * 0.95, R * 0.16, 150, -90) } },
  { id: 'outline', colour: (c) => flat(c.ink), delay: 0, em: { size: 1, ...ringMesh(R * 0.95, R * 1.04) } },
  { id: 'outline2', colour: (c) => flat(c.ink), delay: 0, em: { size: 1, ...ringMesh(R * 0.95, R * 1.04, 180) } },
  { id: 'rim', colour: (c) => flat(c.rim), delay: 0, em: { size: 1, ...ringMesh(R * 0.955, R * 1.0) } },
  { id: 'rim2', colour: (c) => flat(c.rim), delay: 0, em: { size: 1, ...ringMesh(R * 0.955, R * 1.0, 180) } },
  // Gloss: a crescent turned to the upper left, inside the rim.
  { id: 'gloss', colour: (c) => flat(c.hi, 0.9), delay: 0.08, em: { size: 1, ...arcMesh(R * 0.86, R * 0.13, 70, 135) } },
];

const extras: Emitter[] = [
  {
    // A glint twinkles on the shell now and then.
    id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: [0.35, 0.45], speed: 0,
    size: [0.12, 0.17], rate: 4, bursts: [], rotation: [-15, 15], shape: { type: 'circle', radius: R * 0.85 }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [0.2, 1.2], [0.45, 0.9], [1, 0]], ...sprite('star'),
  },
  // Proc (hit): the shell wobbles (a squashed copy of the rim), a ripple ring runs out from the hit, the rim flashes.
  {
    id: 'hit_ripple', phase: 'proc', anchor: 'source', loop: false, maxParticles: 2, lifetime: 0.36, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }, { time: 0.1, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.45, 0.75], [1, 0.97]], ...ringMesh(R * 0.88, R * 0.96),
  },
  {
    id: 'hit_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.12, speed: 0, size: 0.7, rate: 0,
    bursts: [{ time: 0, count: 1 }], rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.2]], ...sprite('star'),
  },
  {
    id: 'hit_rim', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.2, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.06], [0.35, 0.97], [0.7, 1.02], [1, 1]], ...ringMesh(R * 0.93, R * 1.02),
  },
  {
    id: 'hit_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8, lifetime: [0.25, 0.35], speed: [1.6, 2.4],
    size: [0.1, 0.14], rate: 0, bursts: [{ time: 0, count: 6 }], rotation: [-20, 20], shape: { type: 'circle', radius: 0.05 },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]], ...sprite('star'),
  },
  // Outro: the pop. A thin ring snaps out past the bubble, droplets fly and fall.
  {
    id: 'pop_ring', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.22, speed: 0, size: 1, rate: 0,
    bursts: [{ time: OUT_LIFE - 0.02, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.12], [0.4, 1.3], [1, 1.38]], ...ringMesh(R * 0.97, R * 1.02),
  },
  {
    id: 'droplets', phase: 'outro', anchor: 'source', loop: false, maxParticles: 20, lifetime: [0.35, 0.45], speed: [0.9, 1.6],
    size: [0.1, 0.16], rate: 0, bursts: [{ time: OUT_LIFE - 0.02, count: 16 }], shape: { type: 'sphere', radius: R * 1.05 },
    space: 'world', gravity: 5, colorOverLifetime: [], sizeOverLifetime: [[0, 1.1], [0.6, 0.9], [1, 0]], ...sprite('disc'),
  },
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  const out: Record<string, Gradient> = {};
  for (const d of PIECES) for (const id of [`${d.id}_in`, d.id, `${d.id}_out`]) out[id] = d.colour(c);
  out.glints = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.hit_ripple = bandsAt([[0, c.hi, 1], [0.4, c.rim, 0.9], [0.75, c.mid, 0.6]]);
  out.hit_flash = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.hit_rim = bandsAt([[0, c.hi, 1], [0.5, c.rim, 1]]);
  out.hit_sparks = bandsAt([[0, c.hi, 1], [0.45, c.rim, 1], [0.8, c.mid, 1]]);
  out.pop_ring = bandsAt([[0, c.hi, 1], [0.4, c.rim, 0.8], [0.75, c.mid, 0.4]]);
  out.droplets = bandsAt([[0, c.rim, 1], [0.5, c.mid, 1], [0.8, c.shade, 1]]);
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.arcane!;
const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'shield/bubble',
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
