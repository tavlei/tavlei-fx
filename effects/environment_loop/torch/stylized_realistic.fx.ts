// environment_loop/torch, stylized_realistic: a torch flame from a generated painted (toon) flame loop (Kandinsky 6
// Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/toon_fire_c_s702.png) with authored layers: a warm glow
// behind, sparks and embers rising with a little turbulence, and a flickering light. The flipbook
// carries its own colour (white tint). Copies start one clip length apart and live two with a triangle fade, so the
// two live copies always show the same frame: no restart shows (with alpha blend the overlap is a touch denser at
// mid-fade, read as flicker). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp_realistic, dark to light. */
const F = ['#120604', '#6a1c0a', '#d2501a', '#f2a040', '#ffe6b0'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const FLAME = { file: 'textures/flipbooks/k6lite/toon_fire_c_s702.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.4;
const LOOP_END = 4.8;
const END = 5.4;

/** Light flicker over the loop phase: uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 3], [0.07, 2.6], [0.14, 3.3], [0.22, 2.8], [0.3, 3.1], [0.39, 2.4], [0.47, 3.2], [0.56, 2.7],
  [0.64, 3.4], [0.73, 2.6], [0.82, 3], [0.91, 2.5], [1, 3],
];

export default defineEffect({
  id: 'environment_loop/torch',
  style: 'stylized_realistic',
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
      // Catch: a small flare as the torch lights.
      id: 'catch', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 1.1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: F[4], a: 0.9 }, { t: 1, color: F[2], a: 0 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
    },
    {
      // Warm glow behind the flame.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 0.8, speed: 0, size: [2, 2.2], rate: 3.75, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.18 }, { t: 0.7, color: F[2], a: 0.18 }, { t: 1, color: F[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
    },
    {
      // The generated flame: a copy every clip length, living two, triangle fade.
      id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 1.6, rate: 1 / CLIP, bursts: [],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.1, material: 'clip' },
    },
    {
      // Embers: hot sparks rising with a little turbulence.
      id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
      lifetime: [0.6, 0.95], speed: [0.3, 0.6], size: [0.02, 0.04], rate: 12, bursts: [],
      shape: { type: 'cone', angle: 20, radius: 0.25 }, space: 'world', velocity: [0, 1.4, 0], gravity: -0.3,
      noise: { strength: 0.8, frequency: 2, scrollSpeed: 1, octaves: 2 },
      colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.5, color: F[3], a: 1 }, { t: 1, color: F[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2 },
    },
  ],
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 3]], range: 5 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 5 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [1, 0]], range: 5 },
  ],
});
