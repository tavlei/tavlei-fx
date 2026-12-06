// sky_strike/lightning_strike, toon, lightning: a bolt falls on a marked spot. Telegraph: hard rings close in on the
// point. Strike: flat streak blades (random turns) fill a vertical line from the ground up to the frame top in a few
// frames and re-form 6 times, which reads as a flickering jagged bolt, in three flat bands (dark blue, blue, near-white).
// Impact: star flash, ring, sparks. Linger: a dark scorch mark and thin smoke. Alpha blended so the dark band reads on
// light backgrounds. Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of lightning, dark to light. */
const L: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/**
 * Bolt: one continuous zigzag built from streak blades chained tip to head. Segment k runs from vertex k to vertex k+1;
 * its blade's thin tip sits on vertex k and its round head on vertex k+1, where the next blade's tip starts, so the
 * pieces join with no gaps. Each blade is thrown up and pulled back by gravity to arrive at its station with no speed
 * left (height y = g * LIFE^2 / 2) and is hidden until the last stretch of its life, so the whole bolt shows at once.
 * Two bolt shapes (A, B) fire in turn, so the bolt flickers. Three stacked layers (dark blue outline, blue body,
 * near-white core) share the stations.
 */
const LIFE = 0.3;
const SHOW = 0.6; // a blade is hidden until this fraction of its life
const WINDOW = 0.1; // spacing of the waves; a blade shows for LIFE * (1 - SHOW) = 0.12 s, so neighbours overlap a little
/** Bolt vertices [x, y], ground to sky, 8 segments of 0.4 rise. */
type Pt = [x: number, y: number];
const vertsOf = (xs: number[]): Pt[] => xs.map((x, i) => [x, i * 0.4] as Pt);
const PATH_A = vertsOf([0, 0.28, -0.22, 0.34, -0.2, 0.3, -0.28, 0.14, -0.04]);
const PATH_B = vertsOf([0, -0.3, 0.26, -0.3, 0.3, -0.18, 0.32, -0.1, 0.08]);
const wavesAt = (times: number[]) => times.map((time) => ({ time, count: 1 }));
const WAVES_A = [0, 2 * WINDOW, 4 * WINDOW];
const WAVES_B = [WINDOW, 3 * WINDOW];
/** Streak mask: the tip is at u = -0.95 and the head centre at u = 0.6 of a quad of side `size`, 1.55 units apart. */
const bladeLayer = (set: string, path: Pt[], waves: number[], name: string, color: string, scale: number): Emitter[] =>
  path.slice(0, -1).map(([x0, y0], k) => {
    const [x1, y1] = path[k + 1]!;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const cx = x0 + 0.613 * dx;
    const cy = y0 + 0.613 * dy;
    const g = (2 * cy) / (LIFE * LIFE);
    const taper = 0.8 + 0.2 * (k / (path.length - 2));
    return {
      id: `${name}${set}_${k}`, phase: 'impact', anchor: 'target', loop: false, maxParticles: 6,
      lifetime: LIFE, speed: 0, size: ((2 * len) / 1.55) * taper * scale, rotation: (Math.atan2(dy, dx) * 180) / Math.PI,
      rate: 0, bursts: wavesAt(waves),
      shape: { type: 'point' }, space: 'world', velocity: [cx / (0.85 * LIFE), g * LIFE, 0], gravity: g,
      colorOverLifetime: bandsAt([[0, color, 1]]),
      sizeOverLifetime: [[0, 0], [SHOW - 0.01, 0], [SHOW, 1], [0.97, 1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    } as Emitter;
  });
const bolt = (name: string, color: string, scale: number): Emitter[] => [
  ...bladeLayer('a', PATH_A, WAVES_A, name, color, scale),
  ...bladeLayer('b', PATH_B, WAVES_B, name, color, scale),
];

const emitters: Emitter[] = [
  {
    // Telegraph: two hard rings close in on the point, one after the other; a flat dark disc marks the spot.
    id: 'mark', phase: 'telegraph', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.75, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: L[1], a: 0 }, { t: 0.1, color: L[1], a: 0.8 }, { t: 0.9, color: L[1], a: 0.8 }, { t: 1, color: L[1], a: 0 }],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'converge', phase: 'telegraph', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.26, speed: 0, size: 2.4, rate: 0, bursts: [{ time: 0, count: 1 }, { time: 0.22, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[2], 1], [0.6, L[3], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.45]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  ...bolt('out', L[1], 1.0),
  ...bolt('body', L[2], 0.72),
  ...bolt('core', L[4], 0.4),
  {
    // Branches: short blades fan off the bolt near the ground.
    id: 'forks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 30,
    lifetime: [0.1, 0.14], speed: [2, 6], size: [0.4, 0.55], rate: 0, bursts: [{ time: 0.18, count: 7 }, { time: 0.3, count: 7 }, { time: 0.45, count: 7 }],
    shape: { type: 'cone', angle: 60, radius: 0.1 }, space: 'world', rotation: [-60, 60],
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.7, L[2], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact: dark flash burst, light flash on top, ring on the ground, sparks.
    id: 'flash_dark', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.34, speed: 0, size: 2.3, rate: 0, bursts: [{ time: 0.18, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.5, 0],
    colorOverLifetime: bandsAt([[0, L[1], 1], [0.6, L[0], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.14, speed: 0, size: 1.4, rate: 0, bursts: [{ time: 0.18, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.5, 0],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.6, L[3], 0.9]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.34, speed: 0, size: 3.2, rate: 0, bursts: [{ time: 0.18, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[2], 1], [0.4, L[2], 0.9], [0.75, L[1], 0.6]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 1.1], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 20,
    lifetime: [0.3, 0.5], speed: [2, 3.6], size: [0.14, 0.22], rate: 0, bursts: [{ time: 0.18, count: 14 }],
    shape: { type: 'cone', angle: 70, radius: 0.1 }, space: 'world', gravity: 6, rotation: [-20, 20],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.4, L[3], 1], [0.75, L[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: a dark scorch mark with a jagged star on the ground, and thin smoke puffs.
    id: 'scorch', phase: 'linger', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.9, speed: 0, size: 2.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#2b2a78', a: 1 }, { t: 0.85, color: '#2b2a78', a: 1 }, { t: 1, color: '#2b2a78', a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.7, 0.9], speed: 0, size: [0.5, 0.7], rate: 0, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [0, 0.8, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, L[2], 1], [0.5, L[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [0.8, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'sky_strike/lightning_strike',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.45 },
    { name: 'impact', start: 0.45, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.7 },
    { name: 'dissipation', start: 1.7, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  emitters,
});
