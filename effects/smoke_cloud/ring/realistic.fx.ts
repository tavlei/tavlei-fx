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
const sprite = (name: string, hot = false): Render => ({
  mode: 'billboard',
  texture: { file: 'textures/procedural/' + name + '.png' },
  blend: hot ? 'additive' : 'alpha',
  intensity: 1,
  order: hot ? 1 : 0,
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
    phase: 'impact',
    anchor: 'target',
    loop: false,
    space: 'world',
    speed: 0,
    shape: { type: 'point' },
    maxParticles: Math.max(12, count * 1 + 2),
    rate: 0,
    bursts: [{ time: 0, count }],
    colorOverLifetime: fade(hot, cold),
    render,
    ...extra,
  };
}
const round = (x: number) => Number(x.toFixed(6));
const emitters: Emitter[] = [
  // Radial billows form a widening hollow torus. Hot wisps lag inside its rim.
  ...Array.from({ length: 22 }, (_, i) => {
    const a = (i * Math.PI) / 11,
      speed = 0.65 + 0.07 * Math.sin(5 * a);
    return layer('roll_' + i, [0.52, 0.84], [2.1, 2.85], 2, '#b79a82', '#514841', sprite('smoke_billow'), {
      textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
      velocity: [round(speed * Math.cos(a)), round(0.58 + 0.09 * Math.cos(3 * a)), round(speed * Math.sin(a))],
      rotation: [0, 360],
      sizeOverLifetime: [
        [0, 0.3],
        [0.4, 1],
        [1, 1.48],
      ],
      noise: { strength: 0.064, frequency: 1.3, scrollSpeed: 0.44, octaves: 2 },
    });
  }),
  layer('coal', [0.018, 0.046], [1, 1.6], 32, '#ffcc69', '#a73513', glow(2), {
    shape: { type: 'circle', radius: 0.19 },
    speed: [0.35, 0.96],
    velocity: [0, 0.7, 0],
    gravity: 0.52,
  }),
];
export default defineEffect({
  id: 'smoke_cloud/ring',
  style: 'realistic',
  taxonomy: { attach: ['point'], intensity: 'basic', lifecycle: 'one_shot', perf: 'pc', role: 'smoke_cloud' },
  duration: 4,
  seed: 66,
  motion: { kind: 'none' },
  phases: [
    { name: 'anticipation', start: 0, end: 0.12 },
    { name: 'impact', start: 0.12, end: 0.45 },
    { name: 'linger', start: 0.45, end: 3 },
    { name: 'dissipation', start: 3, end: 4 },
  ],
  defaultElement: 'fire',
  elements: {
    fire: { gradients: {} },
    neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, fade('#d4d4d1', '#65686b')])) },
  },
  emitters,
});
