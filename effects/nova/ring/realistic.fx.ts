// nova/ring, realistic: a frost nova from a generated glowing ring (Kandinsky 6 Lite video -> 8x8 flipbook,
// textures/flipbooks/k6lite/ring_glow_r5_s702.png: a bright ring with a dark centre that swells, thins and breaks up)
// laid flat on the ground and added like light, with authored layers: a cold gathering glow, a flash, a moving
// trough with a luminous crest, frost shards skidding over the ground and a light that hits and
// decays. The clip is saturated blue, so its brightness picks an authored ice ramp (luma ramp); other elements retint
// it. The clip plays at 1.6x speed and grows over its life. Elevated rig view. Numbers are art, tuned by eye on the
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const RING = { file: 'textures/flipbooks/k6lite/ring_glow_r5_s702.png' } as const;
/** The atlas: 64 frames at 23.631 fps (its provenance), played 1.6x. */
const FPS = 23.631 * 1.6;
/** Clip brightness -> colour. The clip's dim blue haze inside the ring maps to near black, so only the ring adds light. */
const ICE_RAMP: Gradient = [
  { t: 0, color: '#000000', a: 1 },
  { t: 0.45, color: '#050f18', a: 1 },
  { t: 0.7, color: I[2], a: 1 },
  { t: 0.88, color: I[3], a: 1 },
  { t: 1, color: I[4], a: 1 },
];
const A = 0.25;

export default defineEffect({
  id: 'nova/ring',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: A },
    { name: 'impact', start: A, end: A + 0.2 },
    { name: 'linger', start: A + 0.2, end: 1.4 },
    { name: 'dissipation', start: 1.4, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: ICE_RAMP }] } },
  emitters: [
    {
      // Gather: cold glow building at the caster.
      id: 'gather', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: A + 0.05, size: 1.1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[2], a: 0 }, { t: 0.8, color: I[3], a: 0.8 }, { t: 1, color: I[4], a: 0.3 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
    {
      // Backing: a cold moving trough under the ring (alpha blend) so it reads on light ground.
      id: 'backing', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.65, size: 4.02, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[1], a: 0 }, { t: 0.16, color: I[0], a: .96 }, { t: .68, color: I[1], a: .96 }, { t: 1, color: I[1], a: 0 }],
      sizeOverLifetime: [[0, .12], [.35, .68], [.72, .94], [1, 1.04]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated ring, flat on the ground, swelling as it plays.
      id: 'ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.6, size: 3.75, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0.7], [0.05, 1], [0.6, 0.9], [1, 0]]),
      sizeOverLifetime: [[0, 0.45], [0.35, 1], [1, 1.25]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: RING, blend: 'additive', intensity: 1.1, material: 'clip' },
    },
    {
      id: 'flash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.22, size: 1.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 1, color: I[3], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2 },
    },
    {
      // A bright inner crest follows the moving trough.
      id: 'front', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.44, size: 3.66, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[4], a: .43 }, { t: 0.5, color: I[3], a: .43 }, { t: 1, color: I[2], a: 0 }],
      sizeOverLifetime: [[0, .12], [.4, .68], [.82, .94], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.2 },
    },
    {
      // Frost shards skidding out over the ground.
      id: 'shards', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 50,
      lifetime: [0.4, 0.7], speed: [1.85, 2.7], size: [0.045, 0.075], bursts: [{ time: 0, count: 32 }],
      shape: { type: 'circle', radius: 0.3 }, space: 'world', gravity: 2,
      collision: { plane: 'ground', bounce: 0.2, dampen: 0.5, lifetimeLoss: 0.2 },
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.6, color: I[3], a: 0.9 }, { t: 1, color: I[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.8 },
    },
  ],
  lights: [
    { id: 'gather', anchor: 'source', phase: 'anticipation', color: 'element', intensity: [[0, 0], [1, 2.5]], range: 5 },
    { id: 'burst', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 7], [1, 4]], range: 7 },
    { id: 'hold', anchor: 'source', phase: 'linger', color: 'element', intensity: [[0, 4], [1, 1]], range: 7 },
    { id: 'fade', anchor: 'source', phase: 'dissipation', color: 'element', intensity: [[0, 1], [1, 0]], range: 7 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 22, seconds: 0.18 }] },
});
