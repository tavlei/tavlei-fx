// vortex/black_hole, toon (dark, void): a hole in space that holds its place and pulls. Intro: motes rush into a point,
// the hole pops open past full size and settles; loop: a near-black core ringed by hard bands (hot rim, bright band,
// dark outline: an inverted glow that reads on both backgrounds), a tilted accretion disc of spiral arms that turns
// once per loop cycle (no seam), crescents flicking round the rim, streaks and star specks falling in; the rim throbs
// twice per cycle. Outro: the hole squashes shut with a star pop, a ring snaps out and a few greyed puffs drift off.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  void: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Halfway from `a` to `b` in sRGB: smoke stays duller than the hole. */
function mix(a: string, b: string): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round((h(a, i) + h(b, i)) / 2).toString(16).padStart(2, '0')).join('');
}
const GREY = '#8a8690';

const INTRO = 0.4;
const PERIOD = 2;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 0.55;

const look = (p: Palette): Record<string, Gradient> => ({
  pull: bandsAt([[0, p[3], 0], [0.15, p[3], 1], [0.7, p[4], 1]]),
  disc_back: bandsAt([[0, p[1], 1]]),
  disc: bandsAt([[0, p[2], 1]]),
  disc_hot: bandsAt([[0, p[4], 1]]),
  streaks: bandsAt([[0, p[2], 0.9], [0.45, p[3], 1]]),
  specks: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  flicks: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  outline: bandsAt([[0, p[1], 1]]),
  band: bandsAt([[0, p[3], 1]]),
  rim: bandsAt([[0, p[4], 1]]),
  core: bandsAt([[0, p[0], 1]]),
  near_edge: bandsAt([[0, p[3], 1]]),
  open_outline: bandsAt([[0, p[1], 1]]),
  open_band: bandsAt([[0, p[3], 1]]),
  open_rim: bandsAt([[0, p[4], 1]]),
  open_core: bandsAt([[0, p[0], 1]]),
  open_disc: bandsAt([[0, p[2], 1]]),
  shut_rim: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  shut_core: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  snap: bandsAt([[0, p[3], 0.7], [0.3, p[2], 0.4], [0.65, p[2], 0.18]]),
  shut_disc: bandsAt([[0, p[2], 1]]),
  puffs: bandsAt([[0, mix(p[2], GREY), 0.75], [0.55, mix(p[1], GREY), 0.45]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.dark!;

/** Accretion disc: an annulus (u around, v across) under the whirlwind's spiral-stripe flipbooks, so each stripe is a
 * spiral arm; 64 frames per loop cycle turn it once per cycle with no seam. Tilted towards the camera. */
const STRIPES = (w: 'wide' | 'thin') => ({ file: `textures/procedural/whirl_${w}_up.png` });
const disc = { procedural: 'ring' as const, inner: 0.5, outer: 1.6, segments: 96 };
const TILT: [number, number, number] = [14, 0, 0];
const turning = { cols: 8, rows: 8, mode: 'fps' as const, fps: 64 / PERIOD, startFrame: 0 };
/** One particle per loop cycle (plus a little overlap); size 1 keeps mesh and sprite metres. */
const cycle = {
  phase: 'loop' as const, anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, loop: true,
  rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05,
};
/** Rim throb: two beats per cycle, a quick swell and a slow settle. */
const throb: [number, number][] = [[0, 1], [0.06, 1.08], [0.2, 1], [0.5, 1], [0.56, 1.08], [0.7, 1], [1, 1]];
const sprite = (texture: 'disc' | 'ring_hard' | 'crescent' | 'star', order: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const discLayer = (id: string, kind: 'wide' | 'thin', scale: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id, ...cycle, size: scale, rotation3d: TILT, textureSheet: turning, sizeOverLifetime: [[0, 1], [1, 1]],
  render: { mode: 'mesh', mesh: disc, texture: STRIPES(kind), blend: 'alpha', intensity: 1, cull: 'none' },
});
/** The hole, outside in: dark outline, bright band, hot rim, near-black core. Sizes are quad sizes (ring_hard spans
 * radii 0.36..0.45 of the quad, disc 0.45). */
const HOLE = { outline: 1.5, band: 1.25, rim: 1.08, core: 0.95 } as const;
const OPEN: [number, number][] = [[0, 0], [0.55, 0.05], [0.8, 1.3], [0.9, 0.92], [1, 1]];

// Draw order: 0 = disc and infall behind the hole, 1 = the hole and its rim flicks on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Anticipation: bright motes rush into the centre before the hole opens.
    id: 'pull', phase: 'intro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0, count: 14 }],
    maxParticles: 14, lifetime: [0.22, 0.26], speed: -7.5, size: [0.12, 0.16], shape: { type: 'sphere', radius: 1.9 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'open_disc', phase: 'intro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, lifetime: INTRO + 0.03, speed: 0, size: 1, shape: { type: 'point' }, rotation3d: TILT,
    textureSheet: turning, sizeOverLifetime: [[0, 0], [0.5, 0.1], [0.82, 1.12], [1, 1]],
    render: { mode: 'mesh', mesh: disc, texture: STRIPES('wide'), blend: 'alpha', intensity: 1, cull: 'none' },
  },
  discLayer('disc_back', 'wide', 1.02),
  discLayer('disc', 'wide', 1),
  discLayer('disc_hot', 'thin', 1),
  {
    // Streaks falling in along the pull, dying at the rim.
    id: 'streaks', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 22, bursts: [], maxParticles: 14,
    lifetime: [0.36, 0.42], speed: -2.6, size: [0.07, 0.1], shape: { type: 'sphere', radius: 1.65 },
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.8, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Star specks drifting in from further out.
    id: 'specks', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 14, bursts: [{ time: 0, count: 6 }],
    maxParticles: 16, lifetime: [0.8, 1], speed: -1.3, size: [0.09, 0.13], rotation: [0, 90],
    shape: { type: 'sphere', radius: 1.9 },
    sizeOverLifetime: [[0, 0], [0.12, 1.3], [0.25, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Crescents flicking round the rim (random angle, quick pop): the swirl right at the edge.
    id: 'flicks', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 9, bursts: [{ time: 0, count: 2 }],
    maxParticles: 4, lifetime: 0.24, speed: 0, size: [1.5, 1.7], rotation: [0, 360], shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.85], [0.25, 1.05], [1, 1.12]],
    render: sprite('crescent', 1),
  },
  { id: 'outline', ...cycle, size: HOLE.outline, sizeOverLifetime: throb, render: sprite('ring_hard', 1) },
  { id: 'band', ...cycle, size: HOLE.band, sizeOverLifetime: throb, render: sprite('ring_hard', 1) },
  { id: 'rim', ...cycle, size: HOLE.rim, sizeOverLifetime: throb, render: sprite('ring_hard', 1) },
  { id: 'core', ...cycle, size: HOLE.core, sizeOverLifetime: [[0, 1], [1, 1]], render: sprite('disc', 1) },
  {
    // The near edge of the disc passing in front of the hole: a thin bright arc over its lower part.
    id: 'near_edge', ...cycle, size: 1, rotation3d: [TILT[0], -90, 0], sizeOverLifetime: throb,
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: 0.94, width: 0.2, arc: 140, segments: 48 }, texture: 'disc',
      blend: 'alpha', intensity: 1, cull: 'none', order: 2,
    },
  },
  // Intro: the hole pops open past full size and settles.
  ...(['outline', 'band', 'rim', 'core'] as const).map((k) => ({
    id: `open_${k}`, phase: 'intro' as const, anchor: 'source' as const, space: 'local' as const, loop: false, rate: 0,
    bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: INTRO + 0.03, speed: 0, size: HOLE[k],
    shape: { type: 'point' as const }, sizeOverLifetime: OPEN, render: sprite(k === 'core' ? 'disc' : 'ring_hard', 1),
  })),
  // Outro: the hole squashes shut (rim first swells, then all collapse), a star pops, a ring snaps out, puffs drift.
  {
    id: 'shut_rim', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, lifetime: 0.22, speed: 0, size: HOLE.band, shape: { type: 'point' },
    sizeOverLifetime: [[0, 1], [0.3, 1.15], [1, 0]], render: sprite('ring_hard', 1),
  },
  {
    id: 'shut_core', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, lifetime: 0.22, speed: 0, size: HOLE.core, shape: { type: 'point' },
    sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 0]], render: sprite('disc', 1),
  },
  {
    // The disc winds into the hole.
    id: 'shut_disc', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, lifetime: 0.2, speed: 0, size: 1, shape: { type: 'point' }, rotation3d: TILT, textureSheet: turning,
    sizeOverLifetime: [[0, 1], [0.4, 0.75], [1, 0.05]],
    render: { mode: 'mesh', mesh: disc, texture: STRIPES('wide'), blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    id: 'pop', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0.18, count: 1 }],
    maxParticles: 1, lifetime: 0.16, speed: 0, size: 1.1, rotation: 45, shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.3], [0.3, 1.2], [1, 0]], render: sprite('star', 1),
  },
  {
    id: 'snap', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0.2, count: 1 }],
    maxParticles: 1, lifetime: 0.3, speed: 0, size: 2.4, shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.15], [0.35, 0.8], [1, 1]], render: sprite('ring_hard', 0),
  },
  {
    id: 'puffs', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0.2, count: 5 }],
    maxParticles: 5, lifetime: [0.3, 0.35], speed: [0.8, 1.2], size: [0.4, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'vortex/black_hole',
  style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
