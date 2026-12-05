// explosion/magic, stylized_realistic: a generated arcane starburst (Wan 2.2 video → 8x8 flipbook, textures/flipbooks/
// wan22/arcane_burst_s141.png), added over the scene like the light it is, with authored game layers: a hot core pop,
// a ground ring that snaps out, sparks flung along the rays and a slow rise of motes. The flipbook carries its own
// colour (white tint) and timing (one play per particle life, frame blend on). Numbers are art, tuned by eye on the
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml arcane ramp, dark to light. */
const A = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  {
    // Ground ring: a thin arcane ring that snaps out along the ground and fades.
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.55, size: 3.6, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: A[3], a: 1 }, { t: 0.4, color: A[2], a: 0.7 }, { t: 1, color: A[1], a: 0 }],
    sizeOverLifetime: [[0, 0.2], [0.35, 0.9], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 2, order: -1 },
  },
  {
    // The generated starburst: one particle plays the clip; it hangs a little above the ground.
    id: 'burst', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.7, size: 3.4, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.6, 0], gravity: 2.6,
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.7, 1], [1, 0]]),
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: { file: 'textures/flipbooks/wan22/arcane_burst_s141.png' }, blend: 'additive', intensity: 1.3, material: 'clip' },
  },
  {
    // Core pop: a white-violet flash at the heart of the burst for the first frames.
    id: 'core', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.22, size: 1.4, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.6, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: A[4], a: 1 }, { t: 0.5, color: A[3], a: 0.6 }, { t: 1, color: A[2], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.5 },
  },
  {
    // Sparks flung out along the rays, slowing in the air.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    lifetime: [0.45, 0.8], speed: [4, 7], size: [0.04, 0.07], bursts: [{ time: 0.02, count: 32 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.4, 0], gravity: 1.5,
    colorOverLifetime: [{ t: 0, color: A[4], a: 1 }, { t: 0.5, color: A[3], a: 1 }, { t: 1, color: A[2], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // Motes: a few soft points drifting up after the burst.
    id: 'motes', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.8, 1.2], speed: [0.2, 0.6], size: [0.06, 0.1], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'sphere', radius: 0.9 }, space: 'world', velocity: [0, 1.6, 0], gravity: -0.4,
    colorOverLifetime: [{ t: 0, color: A[3], a: 0 }, { t: 0.2, color: A[3], a: 1 }, { t: 1, color: A[2], a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
  },
];

export default defineEffect({
  id: 'explosion/magic',
  style: 'stylized_realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.25 },
    { name: 'hold', start: 0.25, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters,
  lights: [{ id: 'burst', anchor: 'target', phase: 'impact', color: '#c04adc', intensity: [[0, 7], [0.5, 4], [1, 1]], range: 7 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.2 }] },
});
