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
  blend: 'alpha',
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
const sheet = { cols: 8, rows: 8, mode: 'lifetime' } as const;
const clip = (name: string): Render => ({
  mode: 'billboard',
  texture: { file: 'textures/flipbooks/k6lite/' + name + '.png' },
  blend: 'alpha',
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
  // A short white pressure dome breaks into foam, then a rising wake of bubbles.
  layer('shock', 1.1, 0.24, 1, '#f0ffff', '#609dc4', glow(2.3), {
    sizeOverLifetime: [
      [0, 0.16],
      [0.55, 0.95],
      [1, 1.35],
    ],
  }),
  layer('jet', [1.62, 2.15], 1.56, 2, '#f6ffff', '#73c5de', clip('water_splash_r6_s802'), {
    textureSheet: sheet,
    rotation: [-12, 12],
    velocity: [0, 0.92, 0],
  }),
  layer('dome', [0.06, 0.22], [0.75, 1.35], 128, '#ffffff', '#91dffa', sprite('zone_bubble'), {
    shape: { type: 'sphere', radius: 0.16 },
    speed: [0.72, 1.02],
    velocity: [0, 1.02, 0],
    gravity: 0.8,
  }),
  layer('wake', [0.035, 0.16], [1.55, 2.24], 86, '#ffffff', '#83d9ff', sprite('zone_bubble'), {
    shape: { type: 'circle', radius: 0.64 },
    speed: [0.12, 0.42],
    velocity: [0.08, 0.69, 0],
    noise: { strength: 0.18, frequency: 1.2, scrollSpeed: 0.75, octaves: 2 },
  }),
  layer('spray', [0.022, 0.068], [0.48, 0.76], 72, '#ffffff', '#85eaff', streak(0.035), {
    shape: { type: 'cone', angle: 38, radius: 0.22 },
    speed: [1.25, 2.35], velocity: [0, 3.35, 0],
    gravity: 5.2,
  }),
];
export default defineEffect({
  id: 'explosion/underwater',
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
  defaultElement: 'water',
  elements: {
    water: { gradients: {} },
  },
  emitters,
});
