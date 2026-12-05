// portal/ground, realistic: a gate lying open on the ground from a generated violet energy swirl with bright rings
// (Kandinsky 6 Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/portal_swirl_violet_s633.png),
// laid flat and added like light, with authored layers: a dark backing disc (so it reads on light ground), a soft
// glow, motes rising off the rim, an opening flash ring and a closing collapse. The flipbook carries its own colour
// (white tint). Copies start one clip length apart and live two with a triangle fade: the two live copies always
// show the same frame and their alphas sum to 1, so no restart shows. Previewed from the elevated rig view. Numbers
// are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml arcane ramp, dark to light. */
const A = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SWIRL = { file: 'textures/flipbooks/k6lite/portal_swirl_violet_s633.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.5;
const LOOP_END = 4.9;
const END = 5.6;

export default defineEffect({
  id: 'portal/ground',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      id: 'open_ring', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 3.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: A[4], a: 1 }, { t: 0.5, color: A[3], a: 0.6 }, { t: 1, color: A[2], a: 0 }],
      sizeOverLifetime: [[0, 0.15], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.6 },
    },
    {
      id: 'open_flash', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.4, size: 2.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: A[4], a: 1 }, { t: 1, color: A[2], a: 0 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
    },
    {
      // Backing: a dark disc under the swirl (alpha blend), so the added light still reads on light ground.
      id: 'backing', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 2.6, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: A[0], a: 0 }, { t: 0.5, color: A[0], a: 0.7 }, { t: 1, color: A[0], a: 0 }],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated swirl, flat on the ground: a copy every clip length, living two, triangle fade.
      id: 'swirl', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 3, rate: 1 / CLIP, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: SWIRL, blend: 'additive', intensity: 1.5, material: 'clip' },
    },
    {
      // Motes rising off the rim.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
      lifetime: [1, 1.5], speed: [0, 0.1], size: [0.03, 0.06], rate: 20, bursts: [],
      shape: { type: 'circle', radius: 1.2 }, space: 'world', velocity: [0, 0.9, 0],
      colorOverLifetime: [{ t: 0, color: A[3], a: 0 }, { t: 0.2, color: A[4], a: 1 }, { t: 1, color: A[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      id: 'close', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.6, size: 2.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: A[3], a: 0.6 }, { t: 0.7, color: A[4], a: 0.8 }, { t: 1, color: A[4], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.05]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
  ],
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 6], [1, 3]], range: 6 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 3], [0.5, 3.4], [1, 3]], range: 6 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [1, 0]], range: 6 },
  ],
});
