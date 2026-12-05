// screen/frost_edge, toon (ice; basic): frost growing in from the edges of the view, a cue for a chilled state.
// The frost body sits just outside the middle of each screen edge and fills the corners (a ring whose inner edge is a
// circle a little wider than the view: nothing at mid-edge, deep in the corners), in hard bands: a deep ice band in
// the far corners, the ice band nearer in, and crystal spikes that grow in from every edge and longest from the
// corners, their tips the lightest band. Spikes keep growing back (each pops in past full size, holds, goes; others
// overlap it, so the edge never opens), white facets glint near the tips and a few snowflakes drift through the
// view. Basic tier: the frost stays at the edges, the centre of the view is clear. Loop only (prewarmed at the start,
// so the first and the last frame match); stop() lets the frost go in a short outro. In a game the same layers sit on
// a camera-facing plane.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

/** A very short intro that only prewarms the loop (bursts that fill the frost at once), then the loop, then a short
 * outro after the last preview frame. */
const INTRO = 0.05;
const LOOP_END = 4.6;
const END = 4.8;
const P = LOOP_END - INTRO;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc`, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type Rot = [[number, number], [number, number], [number, number]];
/** Meshes lie in XZ: spin round their own normal (y), then stand up to face the camera (x 90). */
const STAND: Rot = [[90, 90], [0, 0], [0, 0]];
const SPIN: Rot = [[90, 90], [0, 360], [0, 0]];

/** The view at the effect plane is about 2.19 m from the centre to an edge and 3.1 m to a corner. */
const OUT = 3.6;

const ring = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** A crystal spike: a crescent on a ring of `radius` whose inner edge bulges `width` toward the centre, tapering to
 * its tips; a narrow `arc` makes it a spike. */
const spike = (radius: number, width: number, arc: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 24 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, speed: 0, textureSheet: FLAT };

/** A frost band ring: filled at once by the intro, held by one loop ring per period (a hair longer, alpha 1, so the
 * hand-over is invisible). */
const band = (id: string, inner: number, outer: number, color: string): Emitter[] => [
  { id: `${id}_in`, phase: 'intro', ...at, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: INTRO + 0.02, size: 1, rotation3d: STAND, colorOverLifetime: flat(color), render: ring(inner, outer) },
  { id, phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    lifetime: P + 0.02, size: 1, rotation3d: STAND, colorOverLifetime: flat(color), render: ring(inner, outer) },
];

/** Spikes pop in past full size (a small scale change only: a crescent scales round the centre of the view), hold and
 * go. The prewarm copy fills the frost at the start with lifetimes spread so they die off like the steady churn; the
 * loop copy keeps a steady churn. */
const POP: Curve = [[0, 0.97], [0.06, 1.02], [0.14, 1], [1, 1]];
const spikes = (id: string, o: { radius: number; width: number; arc: number; color: string; rate: number; count: number; max: number }): Emitter[] => {
  const base = { ...at, rotation3d: SPIN, size: [0.985, 1.0] as [number, number], colorOverLifetime: flat(o.color), render: spike(o.radius, o.width, o.arc) };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: o.count }], maxParticles: o.count, lifetime: [0.3, 1.6] },
    { ...base, id, phase: 'loop', loop: true, rate: o.rate, bursts: [], maxParticles: o.max, lifetime: [1.1, 1.5], sizeOverLifetime: POP },
  ];
};

// Draw order (one order, back to front): the corner band (darkest, deepest), the edge band, ice spikes, corner
// crystals, light spike tips, facets, snowflakes.
const emitters: Emitter[] = [
  ...band('band_corner', 2.75, OUT, I[1]),
  ...band('band_edge', 2.3, 2.75, I[2]),
  // Ice spikes along every edge (their base sits on the edge band).
  ...spikes('spikes', { radius: 2.4, width: 0.45, arc: 10, color: I[2], rate: 16, count: 22, max: 30 }),
  // Corner crystals: big ice spikes on a wider ring, only the corners reach into the view.
  ...spikes('crystals', { radius: 3.0, width: 0.95, arc: 13, color: I[2], rate: 8, count: 11, max: 16 }),
  // Light tips: long thin spikes over the ice ones, so the inward points are the lightest band.
  ...spikes('tips', { radius: 2.4, width: 0.62, arc: 4.5, color: I[3], rate: 10, count: 14, max: 20 }),
  ...spikes('crystal_tips', { radius: 3.0, width: 1.2, arc: 5, color: I[3], rate: 8, count: 11, max: 16 }),
  {
    // Glints: small white facets wink near the spike tips.
    id: 'facets', phase: 'loop', ...at, loop: true, rate: 6, bursts: [], maxParticles: 6,
    lifetime: [0.25, 0.35], rotation3d: SPIN, size: [0.98, 1.0],
    colorOverLifetime: bandsAt([[0, I[4], 1], [0.5, I[3], 1]]), render: spike(1.9, 0.06, 4),
  },
  {
    // Snowflakes drifting down through the view: few and small, so the playfield stays clear.
    id: 'snow', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 4, bursts: [{ time: 0, count: 5 }], maxParticles: 9,
    lifetime: [1.4, 1.8], speed: 0, size: [0.1, 0.13], shape: { type: 'circle', radius: 1.6 },
    velocity: [0, -0.3, 0], rotation: [0, 360], noise: { strength: 0.12, frequency: 0.7, scrollSpeed: 0.3, octaves: 1 },
    sizeOverLifetime: [[0, 0], [0.1, 1.15], [0.2, 1], [0.85, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, I[3], 1], [0.3, I[2], 1], [0.7, I[1], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'screen/frost_edge',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  emitters,
});
