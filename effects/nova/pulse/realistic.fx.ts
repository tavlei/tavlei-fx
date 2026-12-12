// nova/pulse, realistic: a frost nova spreading over the ground from a generated frost bloom (Kandinsky 6 Lite
// video, cut before the late vapour haze -> 4x4 flipbook, textures/flipbooks/k6lite/frost_bloom_s502.png), laid flat,
// with authored layers: a cold flash at the centre, a pale shock ring running out ahead of the frost, ice shards
// thrown up that fall and bounce. An alpha ramp separates the icy branches from the matte
// and plays once over the particle's life with frame blend. Previewed from the elevated rig view. Numbers are art,
// tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const FROST = { file: 'textures/flipbooks/k6lite/frost_bloom_s502.png' } as const;

export default defineEffect({
  id: 'nova/pulse',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'hold', start: 0.3, end: 1.1 },
    { name: 'linger', start: 1.1, end: 1.7 },
    { name: 'dissipation', start: 1.7, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  // Suppress low-alpha horizontal matte lines in the source clip without editing the shared atlas.
  materials: { clip: { nodes: [
    { node: 'flipbook', blend: true },
    { node: 'ramp', input: 'alpha', gradient: [
      { t: 0, color: I[0], a: 0 }, { t: .18, color: I[1], a: 0 },
      { t: .25, color: I[1], a: 1 }, { t: .72, color: I[2], a: 1 },
      { t: .96, color: I[3], a: 1 }, { t: 1, color: '#459ada', a: 1 },
    ] },
  ] } },
  emitters: [
    {
      id: 'flash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.25, size: 1.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 1, color: I[3], a: 0 }],
      sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      // Shock ring: runs out along the ground ahead of the frost.
      id: 'ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.38, size: 3.2, bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.4, color: I[3], a: 0.6 }, { t: 1, color: I[2], a: 0 }],
      sizeOverLifetime: [[0, 0.15], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.6 },
    },
    {
      // The generated frost bloom, flat on the ground, played once over its life.
      id: 'frost', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 2.15, size: 3.06, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 1], [.76, 1], [1, 0]]),
      sizeOverLifetime: [[0, .22], [.13, 1], [.24, .84], [.43, 1.08], [1, 1.1]],
      textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
      render: { mode: 'horizontal', texture: FROST, blend: 'alpha', intensity: .9, material: 'clip' },
    },
    {
      // A short second flash traces the rebound without repeating the atlas border.
      id: 'rebound', phase: 'hold', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.48, size: 1.84, bursts: [{ time: .12, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[2], a: 0 }, { t: .28, color: I[4], a: .94 }, { t: 1, color: I[3], a: 0 }],
      sizeOverLifetime: [[0, .13], [.32, 1], [1, .45]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 1 },
    },
    {
      // Shards: small bright ice bits thrown up, falling and skittering.
      id: 'shards', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 36,
      lifetime: [0.6, 1], speed: [1.6, 2.8], size: [0.05, 0.11], bursts: [{ time: 0.02, count: 16 }, { time: .28, count: 10 }],
      shape: { type: 'cone', angle: 70, radius: 0.3 }, space: 'world', gravity: 7, rotation: [0, 360],
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.4, lifetimeLoss: 0.2 },
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.6, color: I[3], a: 1 }, { t: 1, color: I[2], a: 0 }],
      render: { mode: 'billboard', texture: 'spark', blend: 'alpha', intensity: 1 },
    },
  ],
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 6], [0.5, 3], [1, 1]], range: 6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 20, seconds: 0.2 }] },
});
