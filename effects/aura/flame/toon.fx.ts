// aura/flame, toon: a unit wrapped in a flame aura of its element (defensive intensity). Three streams of flat flame
// tongues (cones seen as triangles, popping up and shrinking away) burn around the body from the outside in: a darker
// outer band that holds the silhouette, a mid band and a small hot core; embers drift up, a few lobed puffs rise off
// the tips, over a low glow. It catches with a flare of big tongues (intro), holds as steady random streams (the loop is
// seamless) and dies into dark puffs (outro). One look, recoloured per element; dark inverts the value order (dark
// flames, light core). Defensive tier: muted bands, small tongues, the body shows between them. Numbers are art, tuned
// by eye; none is a target.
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

const sprite = (texture: 'disc' | 'star' | 'soft_circle' | 'puff', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'billboard' as const, texture, blend, intensity: 1 } });

// Steady layer: a low body glow (the only soft layer).
const PIECES: PieceDef[] = [
  { id: 'glow', colour: (c) => flat(c.glow, 0.05), delay: 0, out: 0.4, em: { size: 2.3, ...sprite('soft_circle', 'additive') } },
];

/** A stream of flame tongues around the body: flat cones (a triangle from the side, unlit and flat by FLAT) with
 * their base on a disc around the unit (facing the camera), tilted a little, rising, popping up past full size and
 * shrinking away: a crown of cel flame teeth that flickers as tongues come and go. */
const tongues = (id: string, o: { radius: number; size: [number, number]; life: [number, number]; rate: number; lift: number; max: number }): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: o.max, lifetime: o.life, speed: 0, size: o.size, rate: o.rate,
  bursts: [], shape: { type: 'circle', radius: o.radius }, space: 'world', velocity: [0, o.lift, 0],
  rotation3d: [[-14, 14], [0, 0], [-14, 14]], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.15], [0.18, 1.12], [0.4, 1], [1, 0]], textureSheet: FLAT,
  render: {
    mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.26, radiusTop: 0, height: 1, segments: 12 },
    texture: 'disc', blend: 'alpha', intensity: 1,
  },
});

/** Intro copy of a loop stream: stepped bursts late in the intro, so the flames already burn when the loop starts
 * (no empty frame between the intro flare and the loop). */
const warm = (e: Emitter, times: number[], count: number): Emitter =>
  ({ ...e, id: `${e.id}_warm`, phase: 'intro', loop: false, rate: 0, bursts: times.map((time) => ({ time, count })) });
const OUTER = tongues('outer', { radius: 0.6, size: [0.75, 1.0], life: [0.4, 0.5], rate: 30, lift: 0.8, max: 24 });
const MID = tongues('mid', { radius: 0.48, size: [0.55, 0.72], life: [0.32, 0.4], rate: 26, lift: 0.7, max: 16 });
const CORE = tongues('core', { radius: 0.32, size: [0.36, 0.48], life: [0.24, 0.3], rate: 20, lift: 0.6, max: 10 });

const extras: Emitter[] = [
  {
    // Lobed puffs rise off the flame tips now and then (flat, alpha, banded).
    id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: [0.7, 0.9], speed: 0, size: [0.22, 0.3],
    rate: 4, bursts: [], rotation: [0, 360], shape: { type: 'circle', radius: 0.35 }, space: 'world', velocity: [0, 1.6, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0], [0.45, 0], [0.52, 0.9], [1, 1.3]], ...sprite('puff'),
  },
  // Flame bands from the outside in: a dark outer band (the outline of the silhouette), the mid band, the hot core.
  OUTER, MID, CORE,
  warm(OUTER, [0.16, 0.22, 0.28, 0.34], 4), warm(MID, [0.2, 0.27, 0.34], 3), warm(CORE, [0.24, 0.3, 0.36], 2),
  {
    // Embers: small stars drift up and away, twinkling out.
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 14, lifetime: [0.6, 0.9], speed: [0.2, 0.4],
    size: [0.07, 0.1], rate: 10, bursts: [], rotation: [-20, 20], shape: { type: 'circle', radius: 0.55 }, space: 'world',
    velocity: [0, 1.3, 0], noise: { strength: 0.6, frequency: 2, scrollSpeed: 1, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], ...sprite('star'),
  },
  {
    // Intro: the aura catches with a flare of big tongues that pop past full size.
    ...tongues('flare', { radius: 0.5, size: [0.5, 0.95], life: [0.26, 0.34], rate: 0, lift: 1.2, max: 12 }),
    phase: 'intro', loop: false, bursts: [{ time: 0.02, count: 4 }, { time: 0.07, count: 3 }],
  },
  {
    // Outro: the flames die and leave a few dark puffs.
    id: 'out_smoke', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8, lifetime: [0.45, 0.55], speed: 0, size: [0.28, 0.34],
    rate: 0, bursts: [{ time: 0.02, count: 4 }, { time: 0.12, count: 2 }], rotation: [0, 360], shape: { type: 'circle', radius: 0.4 },
    space: 'world', velocity: [0, 1.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0], [0.2, 1], [1, 1.3]], ...sprite('puff'),
  },
];

const look = (p: Palette, invert: boolean): Record<string, Gradient> => {
  const c = colours(p, invert);
  const smoke = invert ? p[0] : mute(p[0], 0.5);
  return {
    ...pieceLooks(PIECES, c),
    smoke: bandsAt([[0, smoke, 0.8], [0.7, smoke, 0.55]]),
    outer: bandsAt([[0, c.band, 1], [0.6, c.shade, 1]]),
    mid: bandsAt([[0, c.hi, 1], [0.35, c.band, 1]]),
    core: bandsAt([[0, c.core, 1]]),
    outer_warm: bandsAt([[0, c.band, 1], [0.6, c.shade, 1]]),
    mid_warm: bandsAt([[0, c.hi, 1], [0.35, c.band, 1]]),
    core_warm: bandsAt([[0, c.core, 1]]),
    embers: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.75, c.band, 0.8]]),
    flare: bandsAt([[0, c.hi, 1], [0.3, c.band, 1], [0.7, c.shade, 1]]),
    out_smoke: bandsAt([[0, smoke, 0.75], [0.65, smoke, 0.5]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.fire!;
const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'aura/flame',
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
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [{ id: 'aura_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [1, 0.8]], range: 3 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
