// environment_loop/candle, toon: a small candle flame. Intro: the wick catches with a tiny scale pop; loop: one slim
// teardrop in three flat bands (dense streams of hard discs that shrink and stretch as they rise: orange with a red
// tip, yellow, a cream core), a slow sway, a faint warm halo and a calm flicker of light; outro: the flame shrinks to
// the wick and lets off one thin rising trail of grey puffs (the snuffed-candle wisp). Idle tier: small and quiet.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const SMOKE = ['#6a5c66', '#4a3e48'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 3;

/** Light flicker over the loop phase (0..1): a calm candle, small uneven beats, same value at both ends (no seam). */
const flicker: [number, number][] = [
  [0, 1], [0.1, 0.92], [0.22, 1.05], [0.35, 0.95], [0.5, 1.04], [0.62, 0.9], [0.75, 1.02], [0.88, 0.94], [1, 1],
];

export default defineEffect({
  id: 'environment_loop/candle',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    flame: { nodes: [{ node: 'soft', distance: 0.02 }] },
    smoke: { nodes: [{ node: 'soft', distance: 0.1 }] },
  },
  // Draw order is emitter order: halo and smoke behind, then the flame from the outer band in.
  emitters: [
    {
      // Faint warm halo: the only soft layer, low alpha, a little wider than the flame.
      id: 'halo', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.6, speed: 0, size: [0.5, 0.55], rate: 6, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'point' }, space: 'local', velocity: [0, 0, 0],
      colorOverLifetime: [
        { t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.12 }, { t: 0.7, color: F[2], a: 0.12 }, { t: 1, color: F[2], a: 0 },
      ],
      sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
    {
      // A rare wisp: a thin grey puff leaves the tip now and then (hidden inside the flame for the first half of life).
      id: 'wisp', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, lifetime: [0.9, 1], speed: 0,
      size: [0.08, 0.1], rate: 1.5, bursts: [], shape: { type: 'point' }, space: 'world', velocity: [0, 0.8, 0], rotation: [0, 360],
      noise: { strength: 0.12, frequency: 1.2, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: bandsAt([[0, SMOKE[0], 1], [0.7, SMOKE[1], 1]]),
      sizeOverLifetime: [[0, 0], [0.4, 0], [0.45, 0.8], [0.8, 1.3], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Snuffed: a thin trail of small grey puffs rising from the wick, hidden for the first frames.
      id: 'snuff', phase: 'outro', anchor: 'source', loop: false, maxParticles: 16, lifetime: [0.6, 0.7], speed: 0,
      size: [0.09, 0.12], rate: 18, bursts: [], shape: { type: 'point' }, space: 'world', velocity: [0, 0.75, 0], rotation: [0, 360],
      noise: { strength: 0.12, frequency: 1.2, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.6, SMOKE[1], 0.6]]),
      sizeOverLifetime: [[0, 0], [0.12, 0.8], [1, 1.6]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Wick: a short dark stalk under the flame (a fast stream of dark discs stretched downward from the flame base).
      id: 'wick', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: 0.15, speed: 0, size: 0.04, rate: 60,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'point' }, space: 'world', velocity: [0, -0.8, 0],
      colorOverLifetime: bandsAt([[0, '#4a3026', 1], [0.5, '#2a1610', 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.8]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Wick: a short dark stalk under the flame (a fast stream of dark discs stretched downward from the flame base).
      id: 'wick_in', phase: 'intro', anchor: 'source', loop: true, maxParticles: 12, lifetime: 0.15, speed: 0, size: 0.04, rate: 60,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'point' }, space: 'world', velocity: [0, -0.8, 0],
      colorOverLifetime: bandsAt([[0, '#4a3026', 1], [0.5, '#2a1610', 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.8]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Wick: a short dark stalk under the flame (a fast stream of dark discs stretched downward from the flame base).
      id: 'wick_out', phase: 'outro', anchor: 'source', loop: true, maxParticles: 12, lifetime: 0.15, speed: 0, size: 0.04, rate: 60,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'point' }, space: 'world', velocity: [0, -0.8, 0],
      colorOverLifetime: bandsAt([[0, '#4a3026', 1], [0.5, '#2a1610', 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.8]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Catch: a short cream-to-yellow burst on the wick that overshoots the loop flame, then hands over.
      id: 'ignite', phase: 'intro', anchor: 'source', loop: false, maxParticles: 12,
      lifetime: [0.24, 0.28], speed: 0, size: [0.28, 0.31], rate: 0,
      bursts: [{ time: 0, count: 2 }, { time: 0.05, count: 2 }, { time: 0.1, count: 2 }, { time: 0.15, count: 2 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.7, 0], gravity: -2.8,
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.15, F[3], 1], [0.55, F[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.1, 1.45], [0.35, 0.9], [1, 0.05]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Catch core: a cream heart inside the catch burst, so the pop reads in bands.
      id: 'ignite_core', phase: 'intro', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.2, 0.22], speed: 0, size: [0.12, 0.13], rate: 0,
      bursts: [{ time: 0, count: 2 }, { time: 0.06, count: 2 }, { time: 0.12, count: 2 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.5, 0], gravity: -2,
      colorOverLifetime: bandsAt([[0, F[4], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.4, 0.9], [1, 0.1]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Flicker: a tongue jumps off the tip a few times a second (stepped height change of the flame).
      id: 'flick', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [0.22, 0.26], speed: 0, size: [0.13, 0.15], rate: 4, bursts: [],
      shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [0, 1.25, 0], gravity: -1,
      colorOverLifetime: bandsAt([[0, F[3], 1], [0.35, F[2], 1], [0.75, F[1], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Outer band: a dense stream that tapers into one slim teardrop; orange, red tip. Slow low-frequency noise sways it.
      id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 48,
      lifetime: [0.5, 0.54], speed: 0, size: [0.21, 0.22], rate: 80, bursts: [{ time: 0, count: 6 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.75, 0], gravity: -2.2,
      noise: { strength: 0.09, frequency: 0.9, scrollSpeed: 1.2, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.84, F[1], 1]]),
      sizeOverLifetime: [[0, 0.7], [0.12, 1], [1, 0.22]],
      render: { mode: 'stretched', stretch: 0.16, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Middle band: a shorter yellow stream inside it.
      id: 'inner', phase: 'loop', anchor: 'source', loop: true, maxParticles: 32,
      lifetime: [0.36, 0.4], speed: 0, size: [0.15, 0.155], rate: 70, bursts: [{ time: 0, count: 4 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.62, 0], gravity: -1.8,
      noise: { strength: 0.09, frequency: 0.9, scrollSpeed: 1.2, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[3], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.12, 1], [1, 0.08]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Hot core: a short cream stream at the wick, the brightest value of the effect.
      id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
      lifetime: [0.2, 0.24], speed: 0, size: [0.09, 0.1], rate: 50, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.42, 0], gravity: -1.4,
      colorOverLifetime: bandsAt([[0, F[4], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.1, 1], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Going out: the flame shrinks onto the wick over the first third of the outro.
      id: 'dying', phase: 'outro', anchor: 'source', loop: false, maxParticles: 24,
      lifetime: [0.3, 0.34], speed: 0, size: [0.18, 0.2], rate: 0,
      bursts: [{ time: 0, count: 4 }, { time: 0.04, count: 3 }, { time: 0.08, count: 3 }, { time: 0.12, count: 2 }, { time: 0.16, count: 2 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.56, 0], gravity: -1.7,
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.6, F[1], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.12, 1], [1, 0.06]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
  ],
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.4, 1.6], [1, 1.2]], range: 0.85 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker.map(([t, v]) => [t, v * 1.2] as [number, number]), range: 0.85 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.2], [0.3, 0.2], [0.5, 0]], range: 0.85 },
  ],
});
