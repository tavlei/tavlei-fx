// environment_loop/torch, toon: a placed torch flame. Intro: the flame catches with a scale pop; loop: one teardrop
// flame in three flat bands (dense streams of hard discs that shrink and stretch as they rise: orange with red tongues,
// yellow, a cream core), rare embers, sparse smoke and a flickering light; outro: the flame dies from the tips and lets
// off a few lobed puffs. Numbers are art, tuned by eye on the T18 renders.
// Ember flicker is the textureSheet + flipbook blend: an 8x8 sheet over the procedural `noise` texture, so each frame is
// one noise cell and the blend fades between neighbouring cells (no atlas art is approved yet).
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

const INTRO = 0.2;
const LOOP_END = 2.15;
const END = 2.75;

/** Light flicker over the loop phase (0..1): uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1.5], [0.07, 1.25], [0.13, 1.6], [0.21, 1.35], [0.3, 1.5], [0.36, 1.15], [0.44, 1.55], [0.52, 1.4],
  [0.6, 1.65], [0.67, 1.3], [0.75, 1.45], [0.83, 1.2], [0.91, 1.55], [1, 1.5],
];

export default defineEffect({
  id: 'environment_loop/torch',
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
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // Hard, unlit flame bands; `soft` fades them where they touch scene geometry (the torch head).
    flame: { nodes: [{ node: 'soft', distance: 0.15 }] },
    ember: { nodes: [{ node: 'flipbook', blend: true }] },
    // Flat lobed puffs, alpha blended.
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  // Draw order is emitter order: glow and smoke behind, then the flame from the outer band in.
  emitters: [
    {
      // Warm glow behind the flame: the only soft layer, low alpha, about the flame's size; dies with the flame.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.5, speed: 0, size: [1.0, 1.1], rate: 7, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [
        { t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.14 }, { t: 0.7, color: F[2], a: 0.14 }, { t: 1, color: F[2], a: 0 },
      ],
      sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
    {
      // Sparse wisps: invisible for the first 40% of life (inside the flame), then small dark puffs above the tip.
      id: 'wisps', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: [1, 1.2], speed: 0, size: [0.16, 0.2], rate: 2, bursts: [],
      shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 1.05, 0], rotation: [0, 360],
      noise: { strength: 0.25, frequency: 1, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.7, SMOKE[1], 0.7]]),
      sizeOverLifetime: [[0, 0], [0.42, 0], [0.5, 0.9], [1, 1.3]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Going out: two or three lobed puffs, hidden until they rise past the dying tips, then drift up.
      id: 'smoke', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.75, 0.85], speed: 0, size: [0.22, 0.28], rate: 0, bursts: [{ time: 0.02, count: 2 }, { time: 0.12, count: 1 }],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 1.2, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.65, SMOKE[1], 0.55]]),
      sizeOverLifetime: [[0, 0], [0.3, 0], [0.38, 1], [1, 1.35]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Catch: a short burst stream on the flame axis that overshoots the loop flame's size (scale pop), cream at the
      // base and yellow-orange above, then hands over to the loop flame.
      id: 'ignite', phase: 'intro', anchor: 'source', loop: false, maxParticles: 16,
      lifetime: [0.28, 0.32], speed: 0, size: [0.36, 0.4], rate: 0,
      bursts: [{ time: 0, count: 2 }, { time: 0.04, count: 2 }, { time: 0.08, count: 2 }, { time: 0.12, count: 2 }, { time: 0.16, count: 2 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.9, 0], gravity: -4,
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.12, F[3], 1], [0.5, F[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.4, 0.9], [1, 0.05]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Outer band: a dense stream of discs that shrink as they rise, so together they draw one teardrop that
      // tapers to a point; orange, the top third red.
      id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 48,
      lifetime: [0.46, 0.5], speed: 0, size: [0.36, 0.38], rate: 90, bursts: [{ time: 0, count: 6 }],
      shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [0, 1.1, 0], gravity: -4,
      noise: { strength: 0.08, frequency: 1.3, scrollSpeed: 0.9, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.72, F[1], 1]]),
      sizeOverLifetime: [[0, 0.75], [0.1, 1], [1, 0.08]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Middle band: a shorter yellow stream inside the outer one.
      id: 'inner', phase: 'loop', anchor: 'source', loop: true, maxParticles: 32,
      lifetime: [0.36, 0.4], speed: 0, size: [0.26, 0.27], rate: 80, bursts: [{ time: 0, count: 4 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.95, 0], gravity: -3.4,
      noise: { strength: 0.1, frequency: 1.3, scrollSpeed: 0.9, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[3], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.08]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Hot core: a short cream stream at the base, the brightest value of the effect.
      id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
      lifetime: [0.2, 0.24], speed: 0, size: [0.17, 0.19], rate: 50, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.6, 0], gravity: -2.5,
      colorOverLifetime: bandsAt([[0, F[4], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.1, 1], [1, 0.15]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Embers: rare, small, drifting up; they twinkle through the noise flipbook.
      id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
      lifetime: [0.9, 1.3], speed: [0.2, 0.4], size: [0.03, 0.045], rate: 3, bursts: [],
      shape: { type: 'cone', angle: 25, radius: 0.1 }, space: 'world', velocity: [0, 1.1, 0],
      noise: { strength: 0.8, frequency: 2.2, scrollSpeed: 1, octaves: 1 },
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 12, startFrame: [0, 63] },
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.35, F[3], 1], [0.75, F[2], 0.8]]),
      sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'noise', blend: 'additive', intensity: 3, material: 'ember' },
    },
  ],
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.3, 4.4], [1, 3]], range: 4.5 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker.map(([t, v]) => [t, v * 2] as [number, number]), range: 4.5 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [0.5, 0.8], [1, 0]], range: 4.5 },
  ],
});
