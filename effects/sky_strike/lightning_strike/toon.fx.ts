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
 * Bolt: a zigzag of flat streak blades, one emitter per station (an emitter spawns at the ground, so its blade is thrown
 * up and pulled back by gravity to arrive at its station with no speed left: height y = g * LIFE^2 / 2). A blade is
 * hidden until the last stretch of its life, so each wave shows the whole bolt for ~3 frames at once; waves repeat and
 * the bolt flickers. Three stacked layers (dark blue outline, blue body, near-white core) share the stations, so they
 * line up. Segment k runs between (0.25 * (-1)^k, 0.4 k) and the next point; its blade sits on the midpoint (x = 0).
 */
const LIFE = 0.15;
/** One bolt path per set: [x offset, angle (deg), length scale] per segment, ground to sky. Irregular on purpose; the
 * bolt thins toward the ground. The two sets fire on alternate waves, so consecutive frames show different bolts. */
type Seg = [x: number, angle: number, len: number];
const PATH_A: Seg[] = [[0.1, 128, 0.95], [-0.2, 52, 0.7], [0.3, 150, 1.05], [-0.15, 33, 0.8], [0.25, 118, 1.15], [-0.3, 62, 0.75], [0.05, 142, 1.1]];
const PATH_B: Seg[] = [[-0.15, 48, 0.85], [0.25, 140, 0.8], [-0.3, 38, 1.1], [0.2, 125, 0.7], [-0.1, 58, 1.05], [0.3, 147, 0.85], [-0.2, 40, 1.0]];
const STEP_Y = 0.46;
const wavesAt = (times: number[]) => times.map((time) => ({ time, count: 1 }));
const WAVES_A = [0.06, 0.17, 0.28];
const WAVES_B = [0.115, 0.225, 0.335];
/** A blade is thrown up and pulled back by gravity so it arrives at its station with no speed left; x drifts to the
 * station over the visible stretch. */
const bladeLayer = (set: string, path: Seg[], waves: number[], name: string, color: string, size: number): Emitter[] =>
  path.map(([x, ang, len], k) => {
    const y = STEP_Y * k + STEP_Y / 2;
    const g = (2 * y) / (LIFE * LIFE);
    const taper = 0.7 + 0.3 * (k / (path.length - 1));
    return {
      id: `${name}${set}_${k}`, phase: 'impact', anchor: 'target', loop: false, maxParticles: 6,
      lifetime: LIFE, speed: 0, size: size * len * taper, rotation: ang, rate: 0, bursts: wavesAt(waves),
      shape: { type: 'point' }, space: 'world', velocity: [x / (0.85 * LIFE), g * LIFE, 0], gravity: g,
      colorOverLifetime: bandsAt([[0, color, 1]]),
      sizeOverLifetime: [[0, 0], [0.64, 0], [0.66, 1], [0.9, 1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    } as Emitter;
  });
const bolt = (name: string, color: string, size: number): Emitter[] => [
  ...bladeLayer('a', PATH_A, WAVES_A, name, color, size),
  ...bladeLayer('b', PATH_B, WAVES_B, name, color, size),
];

const emitters: Emitter[] = [
  {
    // Telegraph: two hard rings close in on the point, one after the other; a flat dark disc marks the spot.
    id: 'mark', phase: 'telegraph', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.5, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: L[1], a: 0 }, { t: 0.15, color: L[1], a: 0.55 }, { t: 0.85, color: L[1], a: 0.55 }, { t: 1, color: L[1], a: 0.2 }],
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
  ...bolt('out', L[1], 1.15),
  ...bolt('body', L[2], 0.9),
  ...bolt('core', L[4], 0.5),
  {
    // Branches: short blades fan off the bolt near the ground.
    id: 'forks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 30,
    lifetime: [0.1, 0.14], speed: [2, 6], size: [0.4, 0.55], rate: 0, bursts: [{ time: 0.1, count: 7 }, { time: 0.18, count: 7 }, { time: 0.26, count: 7 }],
    shape: { type: 'cone', angle: 60, radius: 0.1 }, space: 'world', rotation: [-60, 60],
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.7, L[2], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact: dark flash burst, light flash on top, ring on the ground, sparks.
    id: 'flash_dark', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.34, speed: 0, size: 2.3, rate: 0, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.5, 0],
    colorOverLifetime: bandsAt([[0, L[1], 1], [0.6, L[0], 0.7]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.14, speed: 0, size: 1.4, rate: 0, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.5, 0],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.6, L[3], 0.9]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.34, speed: 0, size: 3.2, rate: 0, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[2], 1], [0.4, L[2], 0.9], [0.75, L[1], 0.6]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 1.1], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 20,
    lifetime: [0.3, 0.5], speed: [2, 3.6], size: [0.14, 0.22], rate: 0, bursts: [{ time: 0.1, count: 14 }],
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
    colorOverLifetime: [{ t: 0, color: L[0], a: 0.8 }, { t: 0.6, color: L[0], a: 0.6 }, { t: 1, color: L[0], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.7, 0.9], speed: 0, size: [0.5, 0.7], rate: 0, bursts: [{ time: 0, count: 3 }, { time: 0.15, count: 2 }],
    shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [0, 0.8, 0], rotation: [0, 360],
    colorOverLifetime: [{ t: 0, color: L[2], a: 0 }, { t: 0.2, color: L[2], a: 0.75 }, { t: 0.6, color: L[1], a: 0.6 }, { t: 1, color: L[1], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.3]],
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
    { name: 'telegraph', start: 0, end: 0.5 },
    { name: 'impact', start: 0.5, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.7 },
    { name: 'dissipation', start: 1.7, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  emitters,
});
