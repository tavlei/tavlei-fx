// aoe/eruption, realistic: an ice eruption (a shatter bursting out of the ground) from a generated clip (Kandinsky 6 Lite video → 4x4 flipbook at 256 px,
// textures/flipbooks/k6lite/ice_shatter_s51.png; 16 frames, frame blend on) with authored game layers so it reads as a
// game burst: a cold flash, a frost ring on the ground, real ice shards that fly, fall and skip, and frost mist that settles.
// The flipbook carries its own colour (white tint); other elements recolour it by brightness. Numbers are art, tuned
// by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  {
    // Frost ring: a pale disc that snaps out on the ground and stays a moment.
    id: 'frost', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.3, size: 2.8, bursts: [{ time: 0.02, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: I[3], a: 0.7 }, { t: 0.5, color: I[2], a: 0.45 }, { t: 1, color: I[1], a: 0 }],
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Cold flash: a short white-blue bloom on the hit.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.2, size: 2, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.8, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.4, color: I[3], a: 0.6 }, { t: 1, color: I[2], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'additive', intensity: 2.2 },
  },
  {
    // The generated shatter: one particle plays the clip, quick, a little above the ground.
    id: 'shatter', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.65, size: 1.9, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.6, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.3, 1], [0.75, 0]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 1.15]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: { file: 'textures/flipbooks/k6lite/ice_shatter_s51.png' }, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Shards: hard ice chips thrown out, falling and skipping on the ground.
    id: 'shards', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 28,
    lifetime: [0.7, 1.2], speed: [3, 6.5], size: [0.05, 0.09], bursts: [{ time: 0.02, count: 22 }],
    shape: { type: 'cone', angle: 65, radius: 0.25 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.15 },
    colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.6, color: I[3], a: 1 }, { t: 1, color: I[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Mist: low frost vapour that rolls out and settles after the shatter.
    id: 'mist', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.9, 1.3], speed: [0.4, 0.8], size: [0.9, 1.3], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0, 0.15, 0],
    colorOverLifetime: [{ t: 0, color: I[3], a: 0 }, { t: 0.25, color: I[3], a: 0.3 }, { t: 1, color: I[2], a: 0 }],
    sizeOverLifetime: [[0, 0.6], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'aoe/eruption',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.6 },
    { name: 'linger', start: 0.6, end: 1.1 },
    { name: 'dissipation', start: 1.1, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters,
  lights: [{ id: 'cold', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 5], [1, 0]], range: 5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 24, seconds: 0.18 }] },
});
