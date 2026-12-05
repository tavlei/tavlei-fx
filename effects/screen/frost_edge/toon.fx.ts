// screen/frost_edge, toon (ice; basic): frost growing in from the edges of the view, a cue for a chilled state.
// The frost body is a ring whose inner edge is a circle a little wider than the view: nothing at mid-edge, deep in
// the corners. Crystal spikes grow in from every edge, a big one from each corner, their tips the lightest band.
// Every spike forms at the loop start and keeps its place the whole period, creeping in and melting back a little on
// its own cycle (sets half a cycle apart, so the edge never opens); a few snowflakes drift through the view.
// Basic tier: the centre of the view stays clear. Loop only (starts full, the growth cycles close on the period, so
// the first and the last frame match); stop() lets the frost go in a short outro. In a game the same layers sit on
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

/** The loop, then a short outro after the last preview frame. */
const LOOP_END = 4.6;
const END = 4.8;
const P = LOOP_END;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc`, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type Rot = [[number, number], [number, number], [number, number]];
/** Meshes lie in XZ: spin round their own normal (y), then stand up to face the camera (x 90). */
const STAND: Rot = [[90, 90], [0, 0], [0, 0]];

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

/** Growth cycle of one spike, as a scale of its crescent (a crescent scales round the centre of the view, so a
 * smaller scale pushes the point further in): it creeps in for 80% of the period and melts back a little for 20%.
 * `o` shifts the cycle so neighbours grow at different times and the edge never opens. f(0) = f(1): the loop is
 * seamless and frame 1 matches the last frame. */
const GROW = 0.8;
const growCurve = (o: number, out: number, inn: number): Curve => {
  const val = (x: number) => {
    const f = x - Math.floor(x);
    const g = f < GROW ? f / GROW : 1 - (f - GROW) / (1 - GROW);
    return out + (inn - out) * g;
  };
  const ts = [0, 1, (GROW - o + 1) % 1, (1 - o) % 1].filter((t) => t > 0.001 && t < 0.999);
  const all = [0, ...ts.sort((a, b) => a - b), 1];
  return all.map((t) => [t, +val(t + o).toFixed(4)] as [number, number]);
};

/** Spikes stay where they formed for the whole loop period (one burst at the loop start, lifetime = the period),
 * and grow on their own cycle; no spike re-spawns mid-loop. `angle` is a fixed angle or a [min, max] spread. */
type SpikeOpts = {
  radius: number; width: number; arc: number; color: string; angle: [number, number]; count: number; o: number; out: number; inn: number;
};
const spikeSet = (id: string, k: SpikeOpts): Emitter => ({
  ...at, id, phase: 'loop', loop: true, rate: 0, bursts: [{ time: 0, count: k.count }], maxParticles: 2 * k.count,
  lifetime: P + 0.02, rotation3d: [[90, 90], k.angle, [0, 0]], size: 1, sizeOverLifetime: growCurve(k.o, k.out, k.inn),
  colorOverLifetime: flat(k.color), render: spike(k.radius, k.width, k.arc),
});

/** Edge spikes: two sets spread round the view at half a cycle apart, so one creeps in while the other melts back;
 * light tips (long thin spikes) are their own sets, so the inward points are the lightest band. */
const EDGE = { radius: 2.4, out: 1.1, inn: 0.93, angle: [0, 360] as [number, number] };
const edges: Emitter[] = [0, 0.5].flatMap((o, i) => [
  spikeSet(`spikes${i}`, { ...EDGE, width: 0.45, arc: 10, color: I[2], count: 11, o }),
  spikeSet(`tips${i}`, { ...EDGE, width: 0.6, arc: 4.5, color: I[3], count: 8, o: o + 0.25 }),
]);
/** One big crystal per corner (corners at 45, 135, 225, 315 degrees) with its light tip at the same fixed angle. */
const corners: Emitter[] = [45, 135, 225, 315].map((c, i) => spikeSet(`crystal${i}`, {
  radius: 3.0, width: 0.95, arc: 14, color: I[2], angle: [c, c], count: 1, o: i * 0.27, out: 1.04, inn: 0.95,
}));
const cornerTips: Emitter[] = [45, 135, 225, 315].map((c, i) => spikeSet(`crystal_tip${i}`, {
  radius: 3.0, width: 1.25, arc: 5, color: I[3], angle: [c + 2, c + 2], count: 1, o: i * 0.27, out: 1.04, inn: 0.95,
}));

// Draw order (one order, back to front): the frost band, edge spikes and tips, corner crystals and tips,
// snowflakes.
const emitters: Emitter[] = [
  { id: 'band', phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    lifetime: P + 0.02, size: 1, rotation3d: STAND, colorOverLifetime: flat(I[2]), render: ring(2.2, OUT) },
  ...edges,
  ...corners,
  ...cornerTips,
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
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  emitters,
});
