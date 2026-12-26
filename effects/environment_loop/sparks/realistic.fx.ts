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
  intensity: 1.15,
  order: 1,
});
const sprite = (name: string, hot = false): Render => ({
  mode: 'billboard',
  texture: { file: 'textures/procedural/' + name + '.png' },
  blend: hot ? 'additive' : 'alpha',
  intensity: 1,
  order: hot ? 1 : 0,
});
const beats = (n: number) =>
  [0, 0.16, 1.32, 2.15, 2.21].map((time, i) => ({ time, count: i % 2 ? Math.ceil(n * 0.35) : n }));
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
  // Three uneven short circuits with a weak trailing spit and gravity-driven ricochets.
  layer('contact', [0.29, 0.44], 0.12, 1, '#ffffed', '#ff8525', glow(3), { bursts: beats(1) }),
  layer('shower', [0.034, 0.067], [0.48, 1.15], 20, '#ff912d', '#b8400a', streak(0.078), {
    bursts: beats(21),
    speed: [0.42, 2.7],
    shape: { type: 'sphere', radius: 0.045 },
    velocity: [0.75, 0.22, 0],
    gravity: 6.8,
    collision: { plane: 'ground', bounce: 0.41, dampen: 0.25, lifetimeLoss: 0.18 },
  }),
  layer('spatter', [0.016, 0.045], [0.2, 0.6], 10, '#ffe478', '#a62b08', glow(2), {
    bursts: beats(12),
    speed: [0.3, 1.3],
    shape: { type: 'sphere', radius: 0.09 },
    gravity: 4.8,
  }),
  layer('fume', [0.94, 1.28], 1.4, 1, '#837568', '#55483f', sprite('smoke_wisp'), {
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    bursts: beats(1),
    velocity: [-0.12, 0.42, 0],
    rotation: [-20, 20],
  }),
];
export default defineEffect({
  id: 'environment_loop/sparks',
  style: 'realistic',
  taxonomy: { attach: ['point'], intensity: 'idle', lifecycle: 'loop', perf: 'pc', role: 'environment_loop' },
  duration: 4,
  seed: 66,
  motion: { kind: 'none' },
  phases: [{ name: 'loop', start: 0, end: 4 }],
  defaultElement: 'fire',
  elements: {
    fire: { gradients: {} },
    lightning: { gradients: Object.fromEntries(emitters.filter(e => e.id !== 'fume').map((e) => [e.id, fade('#59b8ff', '#224fc3')])) },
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
        [0, 1],
        [0.05, 0],
        [0.32, 0],
        [0.33, 1],
        [0.36, 0],
        [0.53, 0],
        [0.55, 1],
        [0.58, 0],
        [1, 0],
      ],
    },
  ],
});
