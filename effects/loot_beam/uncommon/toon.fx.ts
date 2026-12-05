// loot_beam/uncommon, toon (neutral, idle): a green spire of light over a dropped item, a step taller than common.
// Same family anatomy as common (tapered cel column in three flat bands: a green edge band that keeps the silhouette on a
// light ground, a translucent green body, a pale core; a hard ring at the item, a pulse ring, rising rings, star motes).
// Its own detail: a tip glint. Twice per period a small star shoots up the column, slows at the tip and pops into a
// four-point glint there, so the spire blinks at the top like a lamp. Intro: base star pop and the column grows with an
// overshoot; loop: one breath per period (seamless); outro: the column sinks back. Numbers are art, tuned by eye.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Uncommon tier: a soft green ramp, dark to light (the usual rarity ladder: grey, green, blue, purple, gold;
 * docs/research/taxonomy/02-game-abilities-statuses.md). Idle tier: kept at low saturation. */
const TIER: Palette = ['#1a2c1e', '#3f7a4a', '#72b87a', '#b6e0b4', '#f2fff0'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const INTRO = 0.35;
const LOOP_END = 2.35;
const END = 2.8;
/** Loop period (s): every loop layer repeats a whole number of times per period, random streams are steady. */
const P = LOOP_END - INTRO;

/** Column height and base radius (m): the tier's main read. */
const H = 1.1;
const R = 0.14;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Tapered cone along +Y from the item. Outer bands draw only their far (inside) faces, so the inner bands in front of
 * them are not hidden by depth and each band shows as a flat stripe beside the next. */
const spire = (radius: number, height: number, top: number, cull: 'back' | 'front' = 'back', order = 0) => ({
  textureSheet: FLAT,
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius * top, height, segments: 24 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull, ...(order ? { order } : {}),
  },
});

type PieceDef = { id: string; look: Gradient; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>; delay: number; out: number };
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2 } as const;
/** Breath: one swell per loop period. */
const BREATH: Curve = [[0, 1], [0.5, 1.05], [1, 1]];

/** One layer as three emitters: grows out of the item with an overshoot (intro), one particle per loop period (loop),
 * sinks back after a small swell (outro). */
function piece(d: PieceDef): Emitter[] {
  return [
    {
      ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      colorOverLifetime: d.look, sizeOverLifetime: [[0, 0.1], [0.5, 1.18], [0.75, 0.96], [1, 1]],
    } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P, bursts: [{ time: 0, count: 1 }], colorOverLifetime: d.look, sizeOverLifetime: BREATH } as Emitter,
    {
      ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: d.out, bursts: [{ time: 0, count: 1 }],
      colorOverLifetime: d.look, sizeOverLifetime: [[0, 1], [0.25, 1.08], [1, 0]],
    } as Emitter,
  ];
}

const c = {
  edge: TIER[1], body: TIER[2], hi: TIER[3], core: TIER[4],
};

// Back to front: base ring, edge band, body, socket, core.
const PIECES: PieceDef[] = [
  {
    id: 'base_ring', look: flat(c.edge, 0.85), delay: 0, out: 0.42,
    em: { size: 0.68, render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 } },
  },
  { id: 'edge', look: flat(c.edge, 0.8), delay: 0.04, out: 0.36, em: { size: 1, ...spire(R, H, 0.22, 'front') } },
  { id: 'body', look: flat(c.body, 0.7), delay: 0.06, out: 0.33, em: { size: 1, ...spire(R * 0.78, H * 0.97, 0.22, 'front') } },
  // Socket: a flat disc where the column meets the item; hides the far rim of the cone bases.
  {
    id: 'socket', look: flat(c.body, 0.95), delay: 0.04, out: 0.3,
    em: { size: R * 2.5, render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 } },
  },
  { id: 'core', look: flat(c.core, 0.92), delay: 0.08, out: 0.28, em: { size: 1, ...spire(R * 0.36, H * 0.86, 0.3, 'back', 1) } },
];

const extras: Emitter[] = [
  {
    // Outline under the pop star: a mid-grey star a bit bigger, so the white star keeps its shape on a light ground.
    id: 'pop_back', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.22, speed: 0, size: 0.66, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation: 0,
    colorOverLifetime: bandsAt([[0, c.edge, 1], [0.75, c.edge, 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1.25], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: a star pops at the item as the beam switches on (the brightest frame).
    id: 'pop', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.22, speed: 0, size: 0.55, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation: 0,
    colorOverLifetime: bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.body, 0.7]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1.25], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Pulse: a thin ring runs out from the base once per period.
    id: 'pulse', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.6, speed: 0, size: 0.68, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, c.hi, 0.95], [0.3, c.body, 0.8], [0.7, c.body, 0.35]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.45], [1, 1.75]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Outline under the climbing ring (same path, a little wider), for the light ground.
    id: 'climb_back', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.9, speed: 0, size: 0.38, rate: 0,
    bursts: [{ time: 1.0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [0, H / 0.9, 0],
    colorOverLifetime: bandsAt([[0, c.edge, 0.9], [0.8, c.edge, 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [1, 0.35]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // A small ring rides up the column once per period, between the glints and shrinks toward the tip.
    id: 'climb', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.9, speed: 0, size: 0.34, rate: 0,
    bursts: [{ time: 1.0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [0, H / 0.9, 0],
    colorOverLifetime: bandsAt([[0, c.core, 1], [0.5, c.hi, 0.9], [0.8, c.body, 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [1, 0.35]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Outline under the glint (same path, a little bigger, green edge colour) for the light ground.
    id: 'glint_back', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.52, speed: 0, size: 0.54, rate: 0,
    bursts: [{ time: 0.07, count: 1 }, { time: 1.0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation: 0,
    velocity: [0, (2 * H) / 0.4, 0], gravity: (2 * H) / (0.4 * 0.4),
    colorOverLifetime: bandsAt([[0, c.edge, 0.9]]),
    sizeOverLifetime: [[0, 0.2], [0.62, 0.3], [0.77, 1.3], [0.88, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Tip glint: a small star shoots up the column twice per period, slows to a stop at the tip (gravity brakes it:
    // apex = H at 0.4 s) and pops there into a four-point glint.
    id: 'glint', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.52, speed: 0, size: 0.46, rate: 0,
    bursts: [{ time: 0.07, count: 1 }, { time: 1.0, count: 1 }], shape: { type: 'point' }, space: 'local', rotation: 0,
    velocity: [0, (2 * H) / 0.4, 0], gravity: (2 * H) / (0.4 * 0.4),
    colorOverLifetime: bandsAt([[0, c.hi, 1], [0.68, c.core, 1], [0.88, c.hi, 1]]),
    sizeOverLifetime: [[0, 0.2], [0.62, 0.3], [0.77, 1.3], [0.88, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Motes: a few small stars drift up beside the column and pop away.
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8, lifetime: [0.7, 0.9], speed: 0,
    size: [0.07, 0.09], rate: 8, bursts: [], rotation: [-20, 20], shape: { type: 'circle', radius: R * 1.9 }, space: 'local',
    velocity: [0, 0.6, 0], colorOverLifetime: bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.edge, 0.8]]),
    sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: a last little puff of motes as the column sinks.
    id: 'out_motes', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8, lifetime: [0.3, 0.4], speed: [0.2, 0.4],
    size: [0.07, 0.09], rate: 0, bursts: [{ time: 0.05, count: 6 }], rotation: [-20, 20], shape: { type: 'sphere', radius: R * 2 },
    space: 'local', velocity: [0, 1, 0], colorOverLifetime: bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.body, 0.8]]),
    sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'loot_beam/uncommon',
  style: 'toon',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  // The base rings lie flat: the elevated view shows them as rings and still shows the column's height.
  rigView: 'elevated',
});
