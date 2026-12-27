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
  // Pulse out of phase with the surrounding discharge.
  layer('plasma', 0.75, 0.8, 2, '#dcffff', '#347eff', glow(1.8), {
    rate: 3.75,
    sizeOverLifetime: [
      [0, 0.38],
      [0.42, 1],
      [0.8, 0.58],
      [1, 0.38],
    ],
  }),
  layer('corona', 1.65, 1.4, 1, '#75baff', '#3237ed', glow(0.48), { rate: 1.9 }),
  layer('forks', [1.25, 1.8], [0.18, 0.4], 2, '#ffffff', '#ffffff', clip('electric_arc_a_s702'), {
    rate: 7,
    rotation: [0, 360],
    textureSheet: sheet,
  }),
  layer('streamers', [0.5, 1.05], [0.09, 0.23], 2, '#ecffff', '#4985ff', sprite('storm_bolt', true), {
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
    rate: 12,
    rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.33 },
  }),
  layer('ions', [0.012, 0.036], 0.72, 14, '#ffffff', '#559aff', streak(0.08), {
    rate: 32,
    speed: [0.24, 1.4],
    shape: { type: 'sphere', radius: 0.16 },
  }),
];
export default defineEffect({
  id: 'environment_loop/power_core',
  style: 'realistic',
  taxonomy: { attach: ['point'], intensity: 'idle', lifecycle: 'loop', perf: 'pc', role: 'environment_loop' },
  duration: 4,
  seed: 66,
  motion: { kind: 'none' },
  phases: [{ name: 'loop', start: 0, end: 4 }],
  defaultElement: 'lightning',
  elements: {
    lightning: { gradients: {} },
    fire: { gradients: Object.fromEntries(emitters.map((e) => [e.id, fade('#fff3ba', '#fc430c')])) },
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
