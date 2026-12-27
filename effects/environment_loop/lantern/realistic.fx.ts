import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
type Render = Emitter['render'];
const glow = (intensity: number): Render => ({
  mode: 'billboard',
  texture: 'soft_circle',
  blend: 'additive',
  intensity,
  order: 2,
});
const sheet = { cols: 8, rows: 8, mode: 'lifetime' } as const;
const clip = (name: string): Render => ({
  mode: 'billboard',
  texture: { file: 'textures/flipbooks/k6lite/' + name + '.png' },
  blend: 'additive',
  intensity: 1.25,
  order: 1,
});
function fade(hot: string, cold: string): Gradient {
  return [
    { t: 0, color: hot, a: 0.2 },
    { t: 0.11, color: hot, a: 1 },
    { t: 0.54, color: cold, a: 0.78 },
    { t: 1, color: cold, a: 0 },
  ];
}
function layer(
  id: string,
  size: Emitter['size'],
  lifetime: Emitter['lifetime'],
  count: number,
  hot: string,
  cold: string,
  render: Render,
  extra: Partial<Emitter>,
): Emitter {
  return {
    id,
    size,
    lifetime,
    phase: 'loop',
    anchor: 'source',
    loop: true,
    space: 'world',
    speed: 0,
    shape: { type: 'point' },
    maxParticles: Math.max(12, count * 4 + 2),
    rate: 0,
    bursts: [{ time: 0, count }],
    colorOverLifetime: fade(hot, cold),
    render,
    ...extra,
  };
}
const emitters: Emitter[] = [
  // A hot wick under a breathing amber envelope with wandering moths.
  layer('wick', 0.56, 1.3, 1, '#ffffff', '#ffffff', clip('candle_flame_a_s701'), {
    rate: 1.8,
    rotation: [-6, 6],
    velocity: [0, 0.065, 0],
    textureSheet: sheet,
  }),
  layer('aureole', 1.38, 0.66, 2, '#ffa33c', '#9b3510', glow(0.35), {
    rate: 5,
    sizeOverLifetime: [
      [0, 0.65],
      [0.42, 1],
      [0.7, 0.83],
      [1, 0.94],
    ],
  }),
  layer('heart', 0.16, 0.3, 1, '#fffad8', '#ffc04a', glow(2), { rate: 11 }),
  layer('moths', [0.026, 0.055], [1.2, 2], 7, '#fff9d7', '#d99756', glow(2), {
    rate: 5,
    shape: { type: 'sphere', radius: 0.52 },
    speed: [0.02, 0.19],
    noise: { strength: 0.7, frequency: 2.3, scrollSpeed: 1.4, octaves: 2 },
  }),
  layer('ash', [0.012, 0.034], 1.35, 3, '#ffbb4e', '#9d330d', glow(1.7), {
    rate: 3,
    velocity: [0.09, 0.64, 0],
    speed: [0.02, 0.12],
    shape: { type: 'sphere', radius: 0.08 },
  }),
];
export default defineEffect({
  id: 'environment_loop/lantern',
  style: 'realistic',
  taxonomy: { attach: ['point'], intensity: 'idle', lifecycle: 'loop', perf: 'pc', role: 'environment_loop' },
  duration: 4,
  seed: 66,
  motion: { kind: 'none' },
  phases: [{ name: 'loop', start: 0, end: 4 }],
  defaultElement: 'fire',
  elements: {
    fire: { gradients: {} },
  },
  emitters,
  lights: [
    {
      id: 'source_light',
      anchor: 'source',
      phase: 'loop',
      color: 'element',
      range: 2.2,
      intensity: [
        [0, 0.7],
        [0.12, 0.92],
        [0.21, 0.64],
        [0.42, 1],
        [0.55, 0.73],
        [0.74, 0.86],
        [1, 0.7],
      ],
    },
  ],
});
