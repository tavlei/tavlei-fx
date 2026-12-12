// impact/magic, realistic: an ice hit from a generated ice shard burst (Kandinsky 6 Lite video, cut before the late
// vapour haze -> 8x8 flipbook, textures/flipbooks/k6lite/ice_shard_burst_s502.png) with authored layers: a white-blue
// flash and ice shards flung out that fall and bounce. The clip uses the ice ramp over
// opacity (white tint) and plays once over the particle's life; it rises a little as it bursts (velocity slowed by
// gravity to a stop at the end of its life), so the star stands above the ground. Numbers are art, tuned by eye on
// the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const BURST = { file: 'textures/flipbooks/k6lite/ice_shard_burst_s502.png' } as const;

/** The burst's life and the height it rises to: v = 2h / life, g = v / life (stops at the top). */
const LIFE = 1.1;
const RISE = 0.9;

export default defineEffect({
  id: 'impact/magic',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  // Suppress the dim strips at the top and bottom of the atlas cells.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'alpha', gradient: [{ t: 0, color: I[0], a: 0 }, { t: 0.38, color: I[1], a: 0 }, { t: 0.64, color: I[1], a: 1 }, { t: 0.94, color: I[2], a: 1 }, { t: 1, color: I[4], a: 1 }] }] } },
  emitters: [
    {
      id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.18, size: 1.15, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 1, color: I[3], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2 },
    },
    {
      // The generated burst, played once over its life.
      id: 'burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 2.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 1], [0.56, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
      render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1.15, material: 'clip' },
    },
    {
      id: 'shards', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
      lifetime: [0.6, 1], speed: [3, 5], size: [0.075, 0.125], bursts: [{ time: 0.02, count: 24 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 2, 0], gravity: 8, rotation: [0, 360],
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.4, lifetimeLoss: 0.2 },
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.6, color: I[3], a: 1 }, { t: 1, color: I[2], a: 0 }],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
  ],
  lights: [{ id: 'flash', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 6], [0.5, 3], [1, 1]], range: 5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 24, seconds: 0.15 }] },
});