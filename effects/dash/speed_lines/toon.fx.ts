// dash/speed_lines, toon (wind; basic): a quick dash from `from` to `to` drawn only with wind lines. Anticipation: a
// swirl arc winds in round the start point. Travel: a small bow-wave arc leads; behind it curved speed lines (thin arcs
// wrapping over and under the path, bright when laid, then stepping darker and closing in on the path) stay in world
// space and mark the way, a few thin straight streaks cut through them and leaves tumble off. Impact: an arc swirls out
// round the end point with a little pop and the leaves scatter. Dissipation: lines and leaves step down and shrink, the
// oldest first. Low saturation, small, simple silhouette (basic tier). Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  gather: bandsAt([[0, p[1], 0.9], [0.5, p[2], 1]]),
  bow_back: bandsAt([[0, p[1], 1]]),
  bow: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  lines_over: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.5, p[1], 0.85]]),
  lines_under: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.5, p[1], 0.85]]),
  streaks: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.6]]),
  leaves: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[1], 0.6]]),
  swirl: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 0.8]]),
  pop_back: bandsAt([[0, p[1], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  scatter: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[1], 0.5]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.wind!;

/** A thin arc mesh (crescent: centred on +X in XZ, tapering to points at both tips). `rotation3d` [90, yaw, 0] spins it
 * in XZ by `yaw` first, then stands it up facing the camera, so yaw 90 puts the arc over the path (bulging up) and 270
 * under it, both running along the dash; yaw 0 puts it ahead, a ")" bow wave. */
const arc = (radius: number, width: number, deg: number) =>
  ({ mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, cull: 'none' as const });

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'projectile', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Anticipation: a swirl arc winds in round the start point.
  em({
    id: 'gather', phase: 'anticipation', anchor: 'source', lifetime: 0.18, size: 1, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }], rotation3d: [90, 200, 0],
    sizeOverLifetime: [[0, 1.3], [0.7, 0.55], [1, 0.3]], render: arc(0.55, 0.09, 220),
  }),
  // Travel: curved lines over and under the path, laid in world space as the body passes.
  ...(['lines_over', 'lines_under'] as const).map((id) => em({
    id, phase: 'travel', aim: true, loop: true, space: 'world', lifetime: [0.38, 0.46], size: [0.7, 1.15], rate: 26,
    maxParticles: 16, bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.06 },
    rotation3d: [90, id === 'lines_over' ? [70, 110] : [250, 290], 0],
    sizeOverLifetime: [[0, 1.12], [0.15, 1], [1, 0.62]], render: arc(0.42, 0.045, 64),
  })),
  em({
    // A few thin straight streaks cutting through the curved lines.
    id: 'streaks', phase: 'travel', aim: true, loop: true, space: 'world', lifetime: [0.18, 0.24], size: [0.04, 0.06],
    rate: 18, maxParticles: 8, bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.32 }, velocity: [-1.5, 0, 0],
    sizeOverLifetime: [[0, 1], [1, 0.4]], render: { mode: 'stretched', stretch: 0.35, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    // Leaves tumbling off the path.
    id: 'leaves', phase: 'travel', loop: true, space: 'world', lifetime: [0.5, 0.6], size: [0.13, 0.17], rate: 14,
    maxParticles: 10, bursts: [], shape: { type: 'sphere', radius: 0.25 }, speed: [0.3, 0.6], rotation: [0, 360],
    velocity: [0, 0.4, 0], gravity: 1.2, noise: { strength: 0.8, frequency: 2, scrollSpeed: 1.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'bow_back', phase: 'travel', aim: true, lifetime: 0.37, size: 1, maxParticles: 1, rotation3d: [90, 0, 0],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 0.9]], render: arc(0.325, 0.13, 118),
  }),
  em({
    // Bow wave: a small bright ")" ahead of the body; the brightest thing of the dash.
    id: 'bow', phase: 'travel', aim: true, lifetime: 0.37, size: 1, maxParticles: 1, rotation3d: [90, 0, 0],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 0.9]], render: arc(0.3, 0.08, 110),
  }),
  // Impact: an arc swirls out round the end point, a small pop, leaves scatter.
  // (the star has a dark backing first, so it keeps an outline on a light background)
  em({
    id: 'swirl', phase: 'impact', anchor: 'target', lifetime: 0.3, size: 1, rotation3d: [90, 40, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 1.35]], render: arc(0.38, 0.07, 230),
  }),
  em({
    id: 'pop_back', phase: 'impact', anchor: 'target', lifetime: 0.14, size: 0.62, rotation: 45,
    sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'pop', phase: 'impact', anchor: 'target', lifetime: 0.14, size: 0.45, rotation: 45,
    sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'scatter', phase: 'impact', anchor: 'target', lifetime: [0.45, 0.55], size: [0.13, 0.17], maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', speed: [0.9, 1.4],
    rotation: [0, 360], gravity: 1.5, noise: { strength: 0.6, frequency: 2, scrollSpeed: 1.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'dash/speed_lines',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'travel', start: 0.18, end: 0.55 },
    { name: 'impact', start: 0.55, end: 0.62 },
    { name: 'dissipation', start: 0.62, end: 1 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
