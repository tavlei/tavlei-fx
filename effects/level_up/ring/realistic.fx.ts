// level_up/ring, realistic: rings of light rising up a unit from a generated ring (Kandinsky 6 Lite video -> 8x8
// flipbook, textures/flipbooks/k6lite/ring_ellipse_r5_s701.png: a thin flat ring seen at a low angle, with sparks
// flaring along its edge), three copies rising one after another and slowing to a stop, with authored layers: a warm
// gathering glow, a flash at the feet, a soft column of light, sparkles drifting up and a light that swells and
// fades. The clip is blue, so its brightness picks an authored holy ramp (luma ramp); other elements retint it. The
// ring is a camera-facing billboard (the clip's own ellipse); side rig view, where that ellipse matches the camera.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml holy ramp, dark to light. */
const H = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const RING = { file: 'textures/flipbooks/k6lite/ring_ellipse_r5_s701.png' } as const;
/** The atlas: 64 frames at 23.631 fps (its provenance), played 1.5x. */
const FPS = 23.631 * 1.5;
const HOLY_RAMP: Gradient = [
  { t: 0, color: H[0], a: 1 },
  { t: 0.3, color: H[1], a: 1 },
  { t: 0.6, color: H[2], a: 1 },
  { t: 0.85, color: H[3], a: 1 },
  { t: 1, color: H[4], a: 1 },
];
/** Each ring rises RISE over LIFE, slowing to a stop at the end of its life. */
const LIFE = 1.3;
const RISE = 2;
const A = 0.3;

export default defineEffect({
  id: 'level_up/ring',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: A },
    { name: 'impact', start: A, end: A + 0.4 },
    { name: 'linger', start: A + 0.4, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: {} } },
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: HOLY_RAMP }] } },
  emitters: [
    {
      // Gather: a warm glow at the feet.
      id: 'gather', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: A + 0.05, size: 1.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: H[2], a: 0 }, { t: 0.8, color: H[3], a: 0.6 }, { t: 1, color: H[4], a: 0.3 }],
      sizeOverLifetime: [[0, 0.4], [1, 1]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
    },
    {
      id: 'flash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.25, size: 2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: H[4], a: 1 }, { t: 1, color: H[3], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      // A soft column of light up the unit (a stretched glow rising).
      id: 'column', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 1,
      lifetime: 1.2, speed: 0, size: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, 2.4, 0], gravity: 2,
      colorOverLifetime: [{ t: 0, color: H[3], a: 0 }, { t: 0.15, color: H[3], a: 0.35 }, { t: 1, color: H[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.9, texture: 'soft_circle', blend: 'additive', intensity: 1.2, order: -1 },
    },
    {
      // Backing: a dark warm ring shadow behind each ring (alpha blend) so the rings read on light backgrounds.
      id: 'backing', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 3,
      lifetime: LIFE, size: 2.3, bursts: [{ time: 0, count: 1 }, { time: 0.2, count: 1 }, { time: 0.4, count: 1 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 0], [0.1, 0.35], [0.7, 0.3], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: RING, blend: 'alpha', intensity: 0.5, material: 'clip', order: -2 },
    },
    {
      // The generated ring: three copies rising one after another.
      id: 'rings', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 3,
      lifetime: LIFE, size: 2.2, bursts: [{ time: 0, count: 1 }, { time: 0.2, count: 1 }, { time: 0.4, count: 1 }],
      shape: { type: 'point' }, space: 'world', velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 0], [0.08, 1], [0.7, 0.9], [1, 0]]),
      sizeOverLifetime: [[0, 1.1], [1, 0.75]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: RING, blend: 'additive', intensity: 1.4, material: 'clip' },
    },
    {
      // Sparkles drifting up around the unit.
      id: 'sparkles', phase: 'linger', anchor: 'source', loop: false, rate: 14, maxParticles: 30,
      lifetime: [0.7, 1.1], speed: [0.05, 0.15], size: [0.03, 0.05], bursts: [{ time: 0, count: 10 }],
      shape: { type: 'circle', radius: 0.7 }, space: 'world', velocity: [0, 1.2, 0],
      colorOverLifetime: [{ t: 0, color: H[4], a: 0 }, { t: 0.2, color: H[4], a: 1 }, { t: 1, color: H[3], a: 0 }],
      render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.8 },
    },
  ],
  lights: [
    { id: 'gather', anchor: 'source', phase: 'anticipation', color: 'element', intensity: [[0, 0], [1, 2]], range: 4 },
    { id: 'burst', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 5], [1, 3]], range: 5 },
    { id: 'fade', anchor: 'source', phase: 'linger', color: 'element', intensity: [[0, 3], [1, 0]], range: 5 },
  ],
});
