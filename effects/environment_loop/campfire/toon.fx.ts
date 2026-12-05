// environment_loop/campfire, toon: a campfire on the ground. Intro: the kindling catches with a scale pop; loop: a bushy
// fire of several tongues in three flat bands (dense streams of hard discs from a small ring that shrink and stretch as
// they rise: orange with red tips, yellow, a cream core), a flat bed of embers on the ground, embers drifting up,
// a sparse column of lobed smoke and a flickering light; outro: the tongues die down to the ember bed and a few puffs
// roll up. Idle tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const SMOKE = ['#5e4c58', '#43343e'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.25;
const LOOP_END = 2.25;
const END = 3;

/** Light flicker over the loop phase (0..1): uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1.5], [0.08, 1.3], [0.15, 1.6], [0.24, 1.35], [0.32, 1.55], [0.41, 1.2], [0.5, 1.5], [0.58, 1.35],
  [0.66, 1.65], [0.74, 1.3], [0.83, 1.5], [0.91, 1.25], [1, 1.5],
];

export default defineEffect({
  id: 'environment_loop/campfire',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    flame: { nodes: [{ node: 'soft', distance: 0.15 }] },
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  // Draw order is emitter order: glow and smoke behind, the ember bed, then the flame from the outer band in.
  emitters: [
    {
      // Warm glow behind the fire: the only soft layer, low alpha.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.5, speed: 0, size: [1.0, 1.05], rate: 7, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [
        { t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.12 }, { t: 0.7, color: F[2], a: 0.12 }, { t: 1, color: F[2], a: 0 },
      ],
      sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
    {
      // Smoke column: lobed puffs hidden inside the flame for the first half of life, then rising above the tips.
      id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
      lifetime: [1.3, 1.5], speed: 0, size: [0.3, 0.36], rate: 4, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 1.05, 0], rotation: [0, 360],
      noise: { strength: 0.3, frequency: 0.8, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.72, SMOKE[1], 0.65]]),
      sizeOverLifetime: [[0, 0], [0.45, 0], [0.52, 0.9], [1, 1.5]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Going out: a few lobed puffs roll up from the dying fire.
      id: 'outro_smoke', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.7, 0.8], speed: 0, size: [0.34, 0.4], rate: 0, bursts: [{ time: 0.05, count: 2 }, { time: 0.18, count: 2 }],
      shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 1.1, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.65, SMOKE[1], 0.5]]),
      sizeOverLifetime: [[0, 0], [0.25, 0], [0.35, 1], [1, 1.35]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Ember bed: a flat, banded disc of coals on the ground (dark red rim, orange heart); outlives the flames.
      id: 'bed_rim', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2, speed: 0, size: 1.15, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, F[1], 1]]),
      render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 },
    },
    {
      id: 'bed', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2, speed: 0, size: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, F[2], 1]]),
      render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // Going out: the bed cools from orange to dark red and fades last.
      id: 'bed_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.75, speed: 0, size: 0.9, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, F[1], 1], [0.35, F[0], 0.9], [0.7, F[0], 0.5]]),
      sizeOverLifetime: [[0, 1], [1, 0.85]],
      render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // Logs: two crossed dark strokes lying flat under the fire,
      // one per loop cycle, living on through the outro (a repeat overlaps an identical log).
      id: 'log_a', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
      lifetime: 2.75, speed: 0, size: 1.35, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local', rotation: [35, 35],
      colorOverLifetime: bandsAt([[0, '#4a2c1e', 1]]),
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    },
    {
      id: 'log_b', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
      lifetime: 2.75, speed: 0, size: 1.35, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local', rotation: [-35, -35],
      colorOverLifetime: bandsAt([[0, '#5a3624', 1]]),
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    },
    {
      // Logs in the intro, so they are there from the first frame.
      id: 'log_a_in', phase: 'intro', anchor: 'source', loop: false, maxParticles: 2,
      lifetime: INTRO + 0.02, speed: 0, size: 1.35, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local', rotation: [35, 35],
      colorOverLifetime: bandsAt([[0, '#4a2c1e', 1]]),
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    },
    {
      id: 'log_b_in', phase: 'intro', anchor: 'source', loop: false, maxParticles: 2,
      lifetime: INTRO + 0.02, speed: 0, size: 1.35, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local', rotation: [-35, -35],
      colorOverLifetime: bandsAt([[0, '#5a3624', 1]]),
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    },
    {
      // Catch core: a cream heart inside the catch burst, so the pop reads in bands.
      id: 'ignite_core', phase: 'intro', anchor: 'source', loop: false, maxParticles: 12,
      lifetime: [0.24, 0.28], speed: 0, size: [0.28, 0.3], rate: 0,
      bursts: [{ time: 0, count: 3 }, { time: 0.07, count: 3 }, { time: 0.14, count: 3 }],
      shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.8, 0], gravity: -3,
      colorOverLifetime: bandsAt([[0, F[4], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.4, 0.9], [1, 0.1]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
    },
    {
      // Catch: a burst of tongues that overshoots the loop size (scale pop), cream first.
      id: 'ignite', phase: 'intro', anchor: 'source', loop: false, maxParticles: 24,
      lifetime: [0.3, 0.36], speed: 0, size: [0.5, 0.56], rate: 0,
      bursts: [{ time: 0, count: 4 }, { time: 0.06, count: 4 }, { time: 0.12, count: 4 }, { time: 0.18, count: 4 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.2, 0], gravity: -4,
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.12, F[3], 1], [0.5, F[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.4, 0.9], [1, 0.05]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Outer band: dense stream from a wide, low cluster; the discs shrink as they rise, so the fire reads as a few
      // tongues that taper to points; orange, red tips.
      id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 96,
      lifetime: [0.48, 0.58], speed: 0, size: [0.36, 0.42], rate: 170, bursts: [{ time: 0, count: 12 }],
      shape: { type: 'sphere', radius: 0.26 }, space: 'world', velocity: [0, 1.05, 0], gravity: -4,
      noise: { strength: 0.12, frequency: 1.1, scrollSpeed: 0.9, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.72, F[1], 1]]),
      sizeOverLifetime: [[0, 0.75], [0.1, 1], [1, 0.24]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Middle band: shorter yellow tongues inside.
      id: 'inner', phase: 'loop', anchor: 'source', loop: true, maxParticles: 64,
      lifetime: [0.36, 0.42], speed: 0, size: [0.27, 0.29], rate: 130, bursts: [{ time: 0, count: 8 }],
      shape: { type: 'sphere', radius: 0.17 }, space: 'world', velocity: [0, 0.9, 0], gravity: -3.4,
      noise: { strength: 0.12, frequency: 1.1, scrollSpeed: 0.9, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[3], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.08]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Hot core: a low cream heart, the brightest value of the effect.
      id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
      lifetime: [0.2, 0.24], speed: 0, size: [0.22, 0.24], rate: 70, bursts: [{ time: 0, count: 4 }],
      shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.55, 0], gravity: -2.5,
      colorOverLifetime: bandsAt([[0, F[4], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.1, 1], [1, 0.15]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Going out: shrinking tongues over the first part of the outro.
      id: 'dying', phase: 'outro', anchor: 'source', loop: false, maxParticles: 32,
      lifetime: [0.26, 0.3], speed: 0, size: [0.26, 0.3], rate: 0,
      bursts: [{ time: 0, count: 8 }, { time: 0.06, count: 6 }, { time: 0.12, count: 5 }, { time: 0.18, count: 4 }, { time: 0.24, count: 3 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.9, 0], gravity: -3,
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.6, F[1], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.06]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Embers: small hard stars drifting high above the fire.
      id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
      lifetime: [0.7, 0.95], speed: [0.2, 0.5], size: [0.07, 0.09], rate: 7, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'cone', angle: 25, radius: 0.2 }, space: 'world', velocity: [0, 1.4, 0],
      noise: { strength: 0.8, frequency: 2, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[3], 1], [0.35, F[2], 1], [0.75, F[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
  ],
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.3, 2.4], [1, 1.5]], range: 0.9 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker.map(([t, v]) => [t, v] as [number, number]), range: 0.9 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.5], [0.4, 0.5], [1, 0.2]], range: 0.9 },
  ],
});
