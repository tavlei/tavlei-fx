// explosion/large, stylized_realistic (the generated-clip family; toon cells belong to the factory batches): a
// cel-shaded fire burst from a generated clip (Wan 2.2 + Lightning video → 8x8 flipbook,
// textures/flipbooks/wan22/toon_fire_burst_s171.png) with authored toon layers so it reads as a game pop: a flat flash
// disc, a hard ring on the ground, banded flame chunks that pop out and fall, and round toon smoke puffs that rise.
// The flipbook carries its own colour (white tint); other elements recolour it by brightness, so it plays as ice,
// arcane or poison. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  {
    // Ring: a hard toon ring snapping out along the ground.
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.35, size: 3, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[3], a: 1 }, { t: 0.5, color: F[3], a: 1 }, { t: 0.5, color: F[2], a: 1 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 0.25], [0.6, 0.95], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Flash: a flat cream disc for the first frames, before the flames open.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 1.8, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.8, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.6, color: F[4], a: 1 }, { t: 1, color: F[3], a: 0 }],
    sizeOverLifetime: [[0, 0.6], [1, 1.1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The generated burst: lobed flames pop out with an overshoot, then break into chunks and vanish.
    id: 'burst', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.95, size: 2.6, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.9, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.8, 1], [1, 0]]),
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: { file: 'textures/flipbooks/wan22/toon_fire_burst_s171.png' }, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Chunks: flat banded flame blobs thrown out, falling and shrinking.
    id: 'chunks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.45, 0.75], speed: [3.5, 6], size: [0.12, 0.2], bursts: [{ time: 0.04, count: 12 }],
    shape: { type: 'cone', angle: 70, radius: 0.2 }, space: 'world', gravity: 7,
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.35, color: F[4], a: 1 }, { t: 0.35, color: F[3], a: 1 }, { t: 0.7, color: F[3], a: 1 }, { t: 0.7, color: F[2], a: 1 }, { t: 1, color: F[2], a: 1 }],
    sizeOverLifetime: [[0, 1], [0.8, 0.7], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Puffs: a few round dark toon smoke puffs rising after the flames.
    id: 'puffs', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.7, 1], speed: [0.5, 1], size: [0.45, 0.7], bursts: [{ time: 0.3, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0, 1.2, 0],
    colorOverLifetime: [{ t: 0, color: '#5a5a62', a: 1 }, { t: 0.6, color: '#3c3c44', a: 1 }, { t: 1, color: '#3c3c44', a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'explosion/large',
  style: 'stylized_realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.6 },
    { name: 'linger', start: 0.6, end: 1 },
    { name: 'dissipation', start: 1, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters,
  lights: [{ id: 'pop', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 6], [1, 1]], range: 6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.2 }] },
});
