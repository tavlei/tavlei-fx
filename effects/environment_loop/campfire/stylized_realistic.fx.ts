// environment_loop/campfire, stylized_realistic (the generated-clip family; the hand-made toon brazier is
// environment_loop/brazier toon): a placed fire from a generated toon flame (Kandinsky 6 Lite video, cut as a
// seamless loop → 8x8 flipbook, textures/flipbooks/k6lite/toon_fire_loop_s71.png) with authored toon layers: a warm
// glow behind, flat-banded embers that pop up and out, and a flickering light. The flipbook carries its own colour
// (white tint); two copies run at once, each starting on a random frame and cross-fading over the other, so no single
// clip restart shows. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const FLAME = { file: 'textures/flipbooks/k6lite/toon_fire_loop_s71.png' } as const;

const INTRO = 0.4;
const LOOP_END = 3.6;
const END = 4.2;

/** Light flicker over the loop phase (0..1): uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 3], [0.08, 2.5], [0.15, 3.2], [0.24, 2.7], [0.33, 3], [0.41, 2.3], [0.5, 3.1], [0.58, 2.8],
  [0.66, 3.3], [0.75, 2.6], [0.83, 2.9], [0.92, 2.4], [1, 3],
];

export default defineEffect({
  id: 'environment_loop/campfire',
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
      // Warm glow behind the flame: soft, low alpha, a little wider than the flame.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 0.8, speed: 0, size: [2.2, 2.4], rate: 3.75, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.16 }, { t: 0.7, color: F[2], a: 0.16 }, { t: 1, color: F[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
    {
      // The generated flame: a new copy every 1.6 s lives 3.2 s, fading in and out over a quarter of its life each,
      // so one copy is always at full strength while the other fades.
      id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 3.2, speed: 0, size: 1.7, rate: 0.625, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.25, 1], [0.75, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 19.2, startFrame: [0, 63] },
      render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
    },
    {
      // Embers: flat cream-to-orange discs popping up and out of the flame, a few at a time.
      id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
      lifetime: [0.7, 1.1], speed: [0.4, 0.9], size: [0.05, 0.08], rate: 9, bursts: [],
      shape: { type: 'cone', angle: 30, radius: 0.35 }, space: 'world', velocity: [0, 1.6, 0], gravity: 0.8,
      noise: { strength: 0.6, frequency: 2, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.4, color: F[4], a: 1 }, { t: 0.4, color: F[3], a: 1 }, { t: 0.8, color: F[3], a: 1 }, { t: 0.8, color: F[2], a: 1 }, { t: 1, color: F[2], a: 1 }],
      sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
  ],
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 3]], range: 5 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 5 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [1, 0]], range: 5 },
  ],
});
