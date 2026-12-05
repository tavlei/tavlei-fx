// magic_circle/summon, stylized_realistic: a summoning circle on the ground from a generated cyan magic loop with
// concentric rings (Kandinsky 6 Lite video, toon prompt, recut as a seamless loop -> 8x8 flipbook,
// textures/flipbooks/k6lite/toon_magic_s703.png), laid flat and added like light, with authored layers: a dark backing
// disc (reads on light ground), a soft upward glow column, sparks streaming up from the rings, an opening flash ring
// and a closing collapse. The flipbook carries its own colour (white tint). Copies start one clip length apart and
// live two with a triangle fade, so the two live copies show the same frame and sum to 1: no restart shows.
// Previewed from the elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml tech ramp, dark to light. */
const T = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const CIRCLE = { file: 'textures/flipbooks/k6lite/toon_magic_s703.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.4;
const LOOP_END = 4.8;
const END = 5.4;

export default defineEffect({
  id: 'magic_circle/summon',
  style: 'stylized_realistic',
  taxonomy: { role: 'magic_circle', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: { tech: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      id: 'open_ring', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.45, size: 3.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[4], a: 1 }, { t: 0.5, color: T[3], a: 0.6 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.8 },
    },
    {
      id: 'backing', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 2.6, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[0], a: 0 }, { t: 0.5, color: T[0], a: 0.7 }, { t: 1, color: T[0], a: 0 }],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated circle, flat on the ground: a copy every clip length, living two, triangle fade.
      id: 'circle', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 2.8, rate: 1 / CLIP, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: CIRCLE, blend: 'additive', intensity: 1.6, material: 'clip' },
    },
    {
      // Column: a faint glow standing over the circle.
      id: 'column', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 1.2, speed: 0, size: [1.4, 1.6], rate: 3, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'circle', radius: 0.2 }, space: 'world', velocity: [0, 0.8, 0],
      colorOverLifetime: [{ t: 0, color: T[2], a: 0 }, { t: 0.3, color: T[2], a: 0.14 }, { t: 1, color: T[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
    {
      // Sparks streaming up from the rings.
      id: 'sparks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 50,
      lifetime: [0.8, 1.3], speed: [0, 0.1], size: [0.03, 0.05], rate: 28, bursts: [],
      shape: { type: 'circle', radius: 1.1 }, space: 'world', velocity: [0, 1.4, 0],
      colorOverLifetime: [{ t: 0, color: T[4], a: 0 }, { t: 0.15, color: T[4], a: 1 }, { t: 1, color: T[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      id: 'close', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.6, size: 2.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[3], a: 0.6 }, { t: 0.7, color: T[4], a: 0.8 }, { t: 1, color: T[4], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.05]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
  ],
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 5], [1, 3]], range: 5 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 3], [0.5, 3.4], [1, 3]], range: 5 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [1, 0]], range: 5 },
  ],
});
