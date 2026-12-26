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
const streak = (stretch: number): Render => ({
  mode: 'stretched',
  texture: 'soft_circle',
  stretch,
  blend: 'additive',
  intensity: 2.3,
  order: 1,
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
const emitters: Emitter[] = [
  // Pressure flash, rolling green banks, buoyant blisters and a short ballistic spray.
  layer('flash', 1.26, 0.22, 1, '#fffec7', '#aaff22', glow(1.45), {}),
  layer('cloud', [1.36, 2.1], [2.7, 3.6], 13, '#c4e563', '#435619', sprite('smoke_billow'), {
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    shape: { type: 'circle', radius: 0.4 },
    speed: [0.12, 0.48],
    velocity: [0.08, 0.27, 0],
    rotation: [0, 360],
    sizeOverLifetime: [
      [0, 0.13],
      [0.21, 0.83],
      [1, 1.48],
    ],
  }),
  layer('plume', [1.6, 2.3], 3.2, 4, '#e7ff8f', '#648528', sprite('smoke_plume'), {
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    velocity: [0.17, 0.48, 0],
    rotation: [-24, 24],
    shape: { type: 'sphere', radius: 0.26 },
  }),
  layer('blisters', [0.055, 0.27], [1.2, 2.24], 48, '#efffb3', '#95d322', sprite('poison_bubble'), {
    speed: [0.14, 0.41],
    shape: { type: 'sphere', radius: 0.36 },
    velocity: [0, 0.42, 0],
  }),
  layer('venom', [0.03, 0.09], [0.44, 0.69], 32, '#e8ff58', '#618509', streak(0.04), {
    speed: [0.75, 1.95], velocity: [0, 2.25, 0],
    shape: { type: 'cone', angle: 62, radius: 0.22 },
    gravity: 4.8,
  }),
];
export default defineEffect({
  id: 'explosion/gas',
  style: 'realistic',
  taxonomy: { attach: ['point'], intensity: 'damage', lifecycle: 'one_shot', perf: 'pc', role: 'explosion' },
  duration: 4,
  seed: 66,
  motion: { kind: 'none' },
  phases: [
    { name: 'anticipation', start: 0, end: 0.12 },
    { name: 'impact', start: 0.12, end: 0.45 },
    { name: 'linger', start: 0.45, end: 3 },
    { name: 'dissipation', start: 3, end: 4 },
  ],
  defaultElement: 'poison',
  elements: {
    poison: { gradients: {} },
  },
  emitters,
});
