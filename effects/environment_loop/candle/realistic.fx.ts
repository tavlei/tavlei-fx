// environment_loop/candle, realistic: a calm candle flame from a generated loop (Kandinsky 6 Lite video, recut as a
// seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/candle_flame_a_s701.png: a white-yellow teardrop with a blue
// root) with authored layers: a soft warm halo, a rare tiny spark and a gently flickering light; the outro snuffs the
// flame and lets off a thin pale wisp. The flipbook carries its own colour (white tint). Copies start one clip length
// apart and live two with a triangle fade, so the two live copies always show the same frame: no restart shows.
// Idle tier: small and quiet. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp_realistic, dark to light. */
const F = ['#120604', '#6a1c0a', '#d2501a', '#f2a040', '#ffe6b0'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const FLAME = { file: 'textures/flipbooks/k6lite/candle_flame_a_s701.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.35;
const LOOP_END = 4.8;
const END = 5.6;

/** A calm flicker: small, uneven beats; same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1.6], [0.1, 1.45], [0.19, 1.7], [0.3, 1.5], [0.42, 1.65], [0.5, 1.4], [0.61, 1.7], [0.72, 1.5],
  [0.83, 1.62], [0.92, 1.45], [1, 1.6],
];

export default defineEffect({
  id: 'environment_loop/candle',
  style: 'realistic',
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
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Catch: the wick lights with a tiny flare.
      id: 'catch', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.4, size: 0.45, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: F[4], a: 0.9 }, { t: 1, color: F[3], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
    },
    {
      // Warm halo around the flame.
      id: 'halo', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: [1.4, 1.5], rate: 2, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: F[3], a: 0 }, { t: 0.5, color: F[3], a: 0.2 }, { t: 1, color: F[3], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
    },
    {
      // The generated flame: a copy every clip length, living two, triangle fade.
      id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 1.25, rate: 1 / CLIP, bursts: [],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.15, material: 'clip' },
    },
    {
      // A rare tiny spark lifting off the tip.
      id: 'sparks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: [0.5, 0.8], speed: [0.1, 0.25], size: [0.01, 0.018], rate: 1.5, bursts: [],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.6, 0],
      colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 1, color: F[3], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      // Snuffed: a thin pale wisp rising from the wick (low value and saturation, alpha blend).
      id: 'wisp', phase: 'outro', anchor: 'source', loop: true, maxParticles: 24,
      lifetime: [0.9, 1.3], speed: [0.05, 0.1], size: [0.06, 0.1], rate: 22, bursts: [],
      shape: { type: 'point' }, space: 'world', velocity: [0, 0.5, 0],
      noise: { strength: 0.25, frequency: 2, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: [{ t: 0, color: '#9a948e', a: 0 }, { t: 0.15, color: '#9a948e', a: 0.35 }, { t: 1, color: '#8a8682', a: 0 }],
      sizeOverLifetime: [[0, 0.6], [1, 1.8]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    },
  ],
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 1.6]], range: 3 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 3 },
    { id: 'snuff', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.6], [0.2, 0], [1, 0]], range: 3 },
  ],
});
