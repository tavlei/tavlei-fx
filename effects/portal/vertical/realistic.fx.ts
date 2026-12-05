// portal/vertical, realistic: a standing gate from a generated cyan energy swirl (Kandinsky 6 Lite video, recut as a
// seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/portal_swirl_s621.png), added over the scene like the
// light it is, with authored layers: a soft halo behind, motes drawn into the swirl, a flash and a ring when it opens
// and closes, and a steady light. The flipbook carries its own colour (white tint). Copies of the clip start one clip
// length apart and live two lengths with a triangle fade, so the two live copies always show the same frame and their
// alphas sum to 1: no restart or cross-fade shows. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml tech ramp, dark to light. */
const T = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SWIRL = { file: 'textures/flipbooks/k6lite/portal_swirl_s621.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance), so one clip length is 64 / 28.981 s. */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.5;
const LOOP_END = 4.9;
const END = 5.6;

export default defineEffect({
  id: 'portal/vertical',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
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
      // Opening: a cyan flash and a ring that snaps out where the gate tears open.
      id: 'open_flash', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 2.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[4], a: 1 }, { t: 0.3, color: T[3], a: 0.6 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [0.4, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
    {
      id: 'open_ring', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.45, size: 3.4, bursts: [{ time: 0.05, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[4], a: 1 }, { t: 0.5, color: T[3], a: 0.5 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.4 },
    },
    {
      // Halo: a wide soft glow behind the swirl.
      id: 'halo', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 3.6, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[2], a: 0 }, { t: 0.5, color: T[2], a: 0.22 }, { t: 1, color: T[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
    },
    {
      // Backing: a dark disc under the swirl (alpha blend), so the added light still reads on a light background.
      id: 'backing', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 2.5, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[1], a: 0 }, { t: 0.5, color: T[1], a: 0.7 }, { t: 1, color: T[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated swirl: a copy every clip length, living two, triangle fade (see the header).
      id: 'swirl', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 2.8, rate: 1 / CLIP, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: SWIRL, blend: 'additive', intensity: 1.5, material: 'clip' },
    },
    {
      // Motes: small sparks that drift in from the rim and vanish at the centre.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30,
      lifetime: [0.7, 1], speed: [-1.6, -1.1], size: [0.03, 0.06], rate: 18, bursts: [],
      shape: { type: 'circle', radius: 1.5 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[3], a: 0 }, { t: 0.25, color: T[4], a: 1 }, { t: 1, color: T[3], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      // Closing: the gate collapses into a bright point.
      id: 'close_flash', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.6, size: 2.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[2], a: 0.6 }, { t: 0.6, color: T[4], a: 0.9 }, { t: 1, color: T[4], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.05]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
    },
  ],
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 6], [1, 3]], range: 6 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 3], [0.5, 3.4], [1, 3]], range: 6 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [1, 0]], range: 6 },
  ],
});
