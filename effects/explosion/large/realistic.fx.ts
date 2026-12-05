// explosion/large, realistic: a generated fireball (Kandinsky 6 Lite video → 8x8 flipbook, textures/flipbooks/k6lite/
// fire_explosion_s13.png) with authored game layers around it, so it reads as a game blast, not a video: a white-hot
// ground flash, a low additive glow, hot sparks that arc and bounce on the ground, a scorch, a short shake and light.
// The flipbook carries its own colour (white tint) and timing (one play per particle life, frame blend on).
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire rampRealistic would tint the authored layers; the flipbook stays as generated. */
const F = ['#2a0804', '#8c1e08', '#e0560f', '#ffb347', '#fff4dc'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  {
    // Scorch: a dark burn on the ground under the blast, stays to the end.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.6, size: 3.2, bursts: [{ time: 0.03, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[0], a: 0.75 }, { t: 0.7, color: F[0], a: 0.6 }, { t: 1, color: F[0], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.05, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Ground flash: a white-hot disc that lights the ground for a few frames.
    id: 'ground_flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.35, size: 3.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.3, color: F[3], a: 0.7 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: -1 },
  },
  {
    // Glow: a soft additive bloom around the young fireball.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.45, size: 2.6, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.2, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[3], a: 0.4 }, { t: 0.4, color: F[2], a: 0.15 }, { t: 1, color: F[1], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4 },
  },
  {
    // The generated fireball: one particle plays the whole clip over its life, rising and slowing as it cools.
    id: 'fireball', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.4, size: 2.9, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.5, 0], gravity: 1.1,
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.6, 1], [1, 0]]),
    sizeOverLifetime: [[0, 0.85], [0.3, 1], [1, 1.1]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: { file: 'textures/flipbooks/k6lite/fire_explosion_s13.png' }, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Sparks: hot streaks thrown out and up, falling and skipping on the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 48,
    lifetime: [0.7, 1.3], speed: [5, 9], size: [0.05, 0.08], bursts: [{ time: 0.02, count: 40 }],
    shape: { type: 'cone', angle: 60, radius: 0.3 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.4, color: F[3], a: 1 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.5 },
  },
];

export default defineEffect({
  id: 'explosion/large',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.8 },
    { name: 'dissipation', start: 1.8, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters,
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffb347', intensity: [[0, 9], [0.4, 6], [1, 2]], range: 9 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.09, frequency: 20, seconds: 0.35 }] },
});
