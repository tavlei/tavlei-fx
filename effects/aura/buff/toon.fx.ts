// aura/buff, toon: a buff on a unit (defensive intensity). Flat cel four-point stars pop big and rise through the
// body and pop away above the head, thin halo rings leave a flat waist ring and climb past the head, star sparkles
// twinkle upward, over a low body glow. It lands with a ring snap and a burst of arrows (intro), holds with one
// particle per steady layer per loop period, halos on the period and steady random streams (the loop is seamless),
// and ends with the waist ring shrinking away under a last puff of sparkles. No filled floor disc: a thin inner band.
// One look, recoloured per element; dark gets a light outline. Defensive tier: muted bands, low glow, the body stays visible. Rendered in the elevated rig view (flat rings). Numbers
// are art, tuned by eye; none is a target.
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

/** Element colours. Dark: a light lilac outline and rim around purple bands, so it does not sink into a dark ground.
 * Defensive tier: muted mid bands. */
const colours = (p: Palette, invert: boolean) => ({
  ink: invert ? mute(p[3], 0.1) : p[0],
  shade: invert ? p[1] : mute(p[1], 0.3),
  band: invert ? p[2] : mute(p[2], 0.3),
  hi: invert ? mute(p[3], 0.1) : mute(p[3], 0.2),
  core: p[4],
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

/** Flat ring lying around the unit (XZ plane), drawn flat by FLAT. */
const ring = (inner: number, outer: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
const sprite = (texture: 'crescent' | 'star' | 'soft_circle' | 'disc', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'billboard' as const, texture, blend, intensity: 1 } });

// Steady layers: a low body glow and a flat waist ring (outline band under a muted band).
const PIECES: PieceDef[] = [
  { id: 'glow', colour: (c) => flat(c.glow, 0.02), delay: 0.04, out: 0.36, em: { size: 2.0, ...sprite('soft_circle', 'additive') } },
  // Inner band: a thin translucent band inside the waist ring (no filled disc: the ground and the unit's feet show).
  { id: 'floor', colour: (c) => flat(c.band, 0.3), delay: 0, out: 0.3, em: { size: 1, ...ring(0.47, 0.58) } },
  { id: 'waist_ink', colour: (c) => flat(c.ink), delay: 0, out: 0.3, em: { size: 1, ...ring(0.6, 0.8) } },
  { id: 'waist', colour: (c) => flat(c.band), delay: 0, out: 0.3, em: { size: 1, ...ring(0.63, 0.77) } },
];

/** Rising buff star: a camera-facing four-point `star` sprite, upright, that pops big as it is born and settles while it
 * climbs, so it reads as a buff from any rig view, not as a shard. */
const chevronMesh = { render: { mode: 'billboard' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1 } };
const chevron = (id: string, size: [number, number], extra: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: [0.6, 0.7], speed: 0, size, rate: 7,
  bursts: [], rotation: 0, shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 1.5, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.2], [0.12, 1.45], [0.26, 0.92], [0.4, 1], [0.8, 1], [1, 0]], ...chevronMesh, ...extra,
});

const extras: Emitter[] = [
  // Up-arrows rise through the body and pop away above the head.
  chevron('arrows', [0.26, 0.34]),
  {
    // Rising halos: a thin ring leaves the waist ring four times per loop period, climbs past the head and shrinks.
    id: 'beat', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: 0.7, speed: 0, size: 1, rate: 0,
    bursts: [0, 1, 2, 3].map((k) => ({ time: (k * P) / 4, count: 1 })), shape: { type: 'point' }, space: 'world',
    velocity: [0, 1.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.2, 1.08], [1, 0.45]], ...ring(0.66, 0.74),
  },
  {
    // Sparkles twinkle up around the unit.
    id: 'sparkles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, lifetime: [0.5, 0.7], speed: [0.05, 0.2],
    size: [0.1, 0.14], rate: 12, bursts: [], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.8 }, space: 'world',
    velocity: [0, 0.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.4, 0.9], [1, 0]], ...sprite('star'),
  },
  {
    // Intro: the buff lands with a burst of arrows and a ring snapping out.
    id: 'in_ring', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.3, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 1.3], [1, 1.55]], ...ring(0.66, 0.74),
  },
  chevron('in_arrows', [0.34, 0.42], { phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0.04, count: 6 }], lifetime: [0.45, 0.55], velocity: [0, 2.6, 0] }),
  {
    // Outro: a last puff of sparkles goes up as the halo shrinks away.
    id: 'out_sparkles', phase: 'outro', anchor: 'source', loop: false, maxParticles: 12, lifetime: [0.35, 0.5], speed: [0.3, 0.7],
    size: [0.12, 0.16], rate: 0, bursts: [{ time: 0.04, count: 10 }], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.7 },
    space: 'world', velocity: [0, 1.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]], ...sprite('star'),
  },
];

const look = (p: Palette, invert: boolean): Record<string, Gradient> => {
  const c = colours(p, invert);
  const arrows = bandsAt([[0, c.core, 1], [0.12, c.hi, 1], [0.5, c.band, 1]]);
  return {
    ...pieceLooks(PIECES, c),
    arrows,
    in_arrows: arrows,
    beat: bandsAt([[0, c.hi, 1], [0.25, c.band, 1], [0.6, c.shade, 0.8]]),
    sparkles: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.7, c.band, 1]]),
    in_ring: bandsAt([[0, c.core, 1], [0.3, c.hi, 1], [0.65, c.band, 0.6]]),
    out_sparkles: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.7, c.band, 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.holy!;
const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'aura/buff',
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
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [{ id: 'aura_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.7], [1, 0.7]], range: 3 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  // The waist ring and the halos lie flat: the elevated view shows them as rings, the side view as lines.
  rigView: 'elevated',
});
