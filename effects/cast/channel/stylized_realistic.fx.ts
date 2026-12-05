// cast/channel, stylized_realistic: a held channel at the caster's hands from a generated cyan magic loop (a glowing
// rayed disc; Kandinsky 6 Lite video, toon prompt, recut as a seamless loop -> 8x8 flipbook,
// textures/flipbooks/k6lite/toon_magic_s702.png), added like light, with authored layers: a dark backing (reads on light
// backgrounds), motes drawn in from around the hands, a soft outer pulse, and a steady light. The flipbook carries its
// own colour (white tint). Copies start one clip length apart and live two with a triangle fade, so the two live
// copies show the same frame and sum to 1: no restart shows. Numbers are art, tuned by eye on the renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml tech ramp, dark to light. */
const T = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ORB = { file: 'textures/flipbooks/k6lite/toon_magic_s702.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.35;
const LOOP_END = 4.75;
const END = 5.2;

export default defineEffect({
  id: 'cast/channel',
  style: 'stylized_realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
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
      // Ignition: a quick bright pop where the channel starts.
      id: 'ignite', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.35, size: 1.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[4], a: 1 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [0.4, 1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      id: 'backing', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 1.2, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[1], a: 0 }, { t: 0.5, color: T[1], a: 0.7 }, { t: 1, color: T[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated orb: a copy every clip length, living two, triangle fade.
      id: 'orb', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 1.4, rate: 1 / CLIP, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: ORB, blend: 'additive', intensity: 1.5, material: 'clip' },
    },
    {
      // Pulse: a soft ring that breathes out from the orb every half second.
      id: 'pulse', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 0.8, speed: 0, size: 1.9, rate: 2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[3], a: 0.5 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [1, 1]],
      render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1 },
    },
    {
      // Motes drawn in from around the hands.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
      lifetime: [0.5, 0.7], speed: [-2.2, -1.6], size: [0.03, 0.05], rate: 30, bursts: [],
      shape: { type: 'sphere', radius: 1.1 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[3], a: 0 }, { t: 0.3, color: T[4], a: 1 }, { t: 1, color: T[3], a: 0.2 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      id: 'release', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.45, size: 1.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[4], a: 0.8 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
  ],
  lights: [
    { id: 'ignite', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 4], [1, 2.5]], range: 4 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2.5], [0.5, 2.9], [1, 2.5]], range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.5], [1, 0]], range: 4 },
  ],
});
