// cast/charge, realistic: a charge building at the caster's hands from a generated violet-blue plasma starburst
// (Kandinsky 6 Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/plasma_ball_s573.png),
// added like light, with authored layers: a dark backing (reads on light backgrounds), thin arcs of sparks drawn in
// from around the hands, a growing outer glow, and a light that swells. The flipbook carries its own colour (white
// tint). Copies start one clip length apart and live two with a triangle fade, so the two live copies show the same
// frame and sum to 1: no restart shows. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const PLASMA = { file: 'textures/flipbooks/k6lite/plasma_ball_s573.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.4;
const LOOP_END = 4.8;
const END = 5.2;

export default defineEffect({
  id: 'cast/charge',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Gather: sparks pulled in from a wide sphere while the charge starts.
      id: 'gather', phase: 'intro', anchor: 'source', loop: false, rate: 0, maxParticles: 30,
      lifetime: [0.3, 0.4], speed: [-4.5, -3.5], size: [0.03, 0.05], bursts: [{ time: 0, count: 24 }],
      shape: { type: 'sphere', radius: 1.4 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[3], a: 0 }, { t: 0.3, color: L[4], a: 1 }, { t: 1, color: L[3], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      id: 'backing', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 1.1, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[0], a: 0 }, { t: 0.5, color: L[0], a: 0.7 }, { t: 1, color: L[0], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated plasma: a copy every clip length, living two, triangle fade.
      id: 'plasma', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 1.5, rate: 1 / CLIP, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: PLASMA, blend: 'additive', intensity: 1.3, material: 'clip' },
    },
    {
      // Arcs: thin sparks pulled into the core, a steady stream.
      id: 'arcs', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
      lifetime: [0.25, 0.35], speed: [-4, -3], size: [0.025, 0.045], rate: 45, bursts: [],
      shape: { type: 'sphere', radius: 1.1 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[3], a: 0 }, { t: 0.3, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 2.4, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[1], a: 0 }, { t: 0.5, color: L[1], a: 0.25 }, { t: 1, color: L[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
    },
    {
      id: 'release', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.35, size: 2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      sizeOverLifetime: [[0, 0.6], [1, 1.3]],
      render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.8 },
    },
  ],
  lights: [
    { id: 'gather', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0.5], [1, 3]], range: 4 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 3], [0.25, 3.6], [0.5, 3], [0.75, 3.6], [1, 3]], range: 4 },
    { id: 'release', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 6], [1, 0]], range: 5 },
  ],
});
