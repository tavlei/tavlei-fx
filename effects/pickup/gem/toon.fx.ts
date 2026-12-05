// pickup/gem, toon: marks a gem to collect and confirms the collection. Loop (idle): a small faceted gem (an
// octahedron of two four-sided pyramids, edge on to the camera) in flat bands: a dark outline gem behind, a light crown
// over a saturated pavilion, and white facet strokes along the front edge and the girdle. It bobs in a hop every
// 0.8 s over a still, breathing two-band ring halo; a four-point glint pops and slides up across the crown on the same beat, small star sparkles pop around it between beats
// (the arcane sparkle field). Proc (collect): the gem scale-pops and is
// gone in its own shape, a six-ray flash, thin facet glints shoot out and the gem bursts into angular facet shards
// that tumble out and fall.
// Numbers are art, tuned by eye on the renders; none is a target.
// Perf tier pc, not mobile: the gem is a rare, high-value pickup drawn as faceted flat-band meshes, and every mesh
// layer is its own draw call (outline, crown, pavilion, four facet strokes, the collect pop and the shards: 13 at the
// collect peak, over the mobile guess of 6). The billboards already share batches (all stars in one, both flashes in
// one). Cutting the outline or the facets to fit mobile loses the read of a cut gem, on the light ground first.
// Fields of many cheap pickups use pickup/xp_orb or pickup/coin (mobile).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml arcane ramp, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;
const BEAT = 0.8; // one hop and one glint per beat
/** The hop: up at HOP m/s under HOP_G gravity lands back where it started after exactly one beat. */
const HOP = 1.1;
const HOP_G = (2 * HOP) / BEAT;

/** Girdle radius and the heights of the crown (up) and the pavilion (down), m. */
const R = 0.21, CROWN = 0.17, PAVILION = 0.34, RIM = 0.042;
const pyramid = (r: number, h: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: 0, height: h, segments: 4 });
/** Spin 90 puts a pyramid edge (the disc mask's full-length middle) towards the camera; x 180 points the pavilion down. */
const UP: [number, number, number] = [0, 90, 0];
const DOWN: [number, number, number] = [180, 90, 0];
const stroke = (r: number, len: number) => ({ procedural: 'cone' as const, radiusBottom: r, radiusTop: r * 0.5, height: len, segments: 8 });

/** One gem layer: every layer hops together (same spawn, life, velocity and gravity), so the gem holds together. */
const gemPart = (o: Pick<Emitter, 'id' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 3, lifetime: BEAT + 0.02, speed: 0, size: 1, rate: 1 / BEAT,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, HOP, 0], gravity: HOP_G, ...o,
});

const build = (p: Palette): Emitter[] => [
  // Halo: two low-alpha hard rings (two bands) behind the gem that stay put while the gem hops (so the hop reads
  // against them) and breathe on the beat: widest when the gem lands, tightest at the top of the hop. First in the
  // list, so their batch draws before the gem meshes. One copy per beat (bursts, so a
  // low-alpha copy never doubles up), hand-over at rest size.
  ...([['halo_outer', 1.22, p[1], 0.34], ['halo_inner', 1.0, p[2], 0.24]] as const).map(([id, size, c, a]): Emitter => ({
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 3, lifetime: BEAT + 0.02, speed: 0, size, rate: 0,
    bursts: [{ time: 0, count: 1 }, { time: BEAT, count: 1 }], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, c, a]]),
    sizeOverLifetime: [[0, 1], [0.5, 0.84], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  })),
  // Outline: the same gem a rim larger in the darkest band, behind the body.
  gemPart({
    id: 'outline_crown', rotation3d: UP, colorOverLifetime: bandsAt([[0, p[1], 1]]),
    render: { mode: 'mesh', mesh: pyramid(R + RIM * 1.4, CROWN + RIM * 1.4), texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  gemPart({
    id: 'outline_pavilion', rotation3d: DOWN, colorOverLifetime: bandsAt([[0, p[1], 1]]),
    render: { mode: 'mesh', mesh: pyramid(R + RIM * 1.4, PAVILION + RIM * 1.6), texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Body: a saturated pavilion and a light crown (the two-tone that reads as cut facets).
  gemPart({
    id: 'pavilion', rotation3d: DOWN, colorOverLifetime: bandsAt([[0, p[2], 1]]),
    render: { mode: 'mesh', mesh: pyramid(R, PAVILION), texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  gemPart({
    id: 'crown', rotation3d: UP, colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'mesh', mesh: pyramid(R, CROWN), texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Facet strokes: the front edge (up and down from the girdle centre) and the girdle line, near white on the crown.
  gemPart({
    id: 'edge_up', rotation3d: [0, 0, 0], colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'mesh', mesh: stroke(0.014, CROWN * 0.95), texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  gemPart({
    id: 'edge_down', rotation3d: [180, 0, 0], colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'mesh', mesh: stroke(0.012, PAVILION * 0.9), texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  gemPart({
    id: 'girdle_l', rotation3d: [-90, 0, 90], colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'mesh', mesh: stroke(0.012, R * 0.95), texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  gemPart({
    id: 'girdle_r', rotation3d: [90, 0, -90], colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'mesh', mesh: stroke(0.012, R * 0.95), texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Glint: the focal beat. A white four-point star pops on the crown at the top of the hop, holds and snaps shut.
  {
    id: 'glint', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: 0.3, speed: 0, size: 0.38, rate: 1 / BEAT, bursts: [{ time: 0.3, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [-0.25, 0.32, 0], rotation: [-6, 6],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Sparkle field: small stars pop in and out around the gem between the glints, stepping down in value.
  {
    id: 'sparkles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.28, 0.38], speed: 0, size: [0.1, 0.15], rate: 7, bursts: [{ time: 0.5, count: 1 }],
    shape: { type: 'sphere', radius: 0.38 }, space: 'world', velocity: [0, 0.12, 0], rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Collect: the gem scale-pops in its own shape (white crown, light pavilion) and shrinks to nothing.
  ...([['pop_crown', UP, CROWN, p[4]], ['pop_pavilion', DOWN, PAVILION, p[3]]] as const).map(([id, rot, h, c]): Emitter => ({
    id, phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.18, speed: 0, size: 1, rate: 0, bursts: [{ time: 0.04, count: 1 }],
    shape: { type: 'point' }, space: 'world', rotation3d: rot,
    colorOverLifetime: bandsAt([[0, c, 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.4], [1, 0]],
    render: { mode: 'mesh', mesh: pyramid(R, h), texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  })),
  // Collect: a six-ray flash (not the coin's star), on a dark backing so it reads on light ground.
  {
    id: 'flash_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.13, speed: 0, size: 1.25, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', rotation: [90, 90],
    colorOverLifetime: bandsAt([[0, p[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.12, speed: 0, size: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', rotation: [90, 90],
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Collect: thin facet glints shoot out radially and step down.
  {
    id: 'glints', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.16, 0.22], speed: [3.2, 4], size: [0.05, 0.065], rate: 0, bursts: [{ time: 0.02, count: 6 }],
    shape: { type: 'circle', radius: 0.08 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Collect: the gem breaks into angular facet shards (three-sided pyramids) that tumble out, fall and step down.
  {
    id: 'shards', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.5, 0.62], speed: [1.8, 2.6], size: [0.09, 0.15], rate: 0, bursts: [{ time: 0.05, count: 8 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 1.2, 0], gravity: 6,
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 1.3], [0.15, 1], [0.7, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.5, radiusTop: 0, height: 1, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 2 },
  },
  {
    id: 'motes', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.4, 0.55], speed: [0.4, 0.9], size: [0.06, 0.09], rate: 0, bursts: [{ time: 0.08, count: 6 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.1, 0], rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'pickup/gem',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: {} } },
  emitters: build(ARCANE),
});
