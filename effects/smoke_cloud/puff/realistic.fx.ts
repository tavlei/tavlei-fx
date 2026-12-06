// smoke_cloud/puff, realistic: a generated smoke puff (Kandinsky 6 Lite video → 4x4 flipbook at 256 px, textures/
// flipbooks/k6lite/smoke_puff_s21.png; 16 frames, so the frame blend carries the motion) with authored game layers: a
// low dust skirt that rolls out along the ground, and a few grit chunks that hop and settle. The flipbook carries its
// own colour (white tint) and timing (one play per particle life). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;

const emitters: Emitter[] = [
  {
    // Dust skirt: a flat soft disc that rolls out along the ground under the puff.
    id: 'skirt', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.4, size: 3.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: N[2], a: 0.55 }, { t: 0.5, color: N[1], a: 0.35 }, { t: 1, color: N[1], a: 0 }],
    sizeOverLifetime: [[0, 0.3], [0.4, 0.9], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // The generated puff: one particle plays the clip, rising slowly as it billows.
    id: 'puff', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.7, size: 2.4, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.7, 0], gravity: 0.15,
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.75, 0.9], [1, 0]]),
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Grit: small dark chunks kicked out of the puff, hopping once on the ground.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.6, 1], speed: [2, 3.5], size: [0.04, 0.07], bursts: [{ time: 0, count: 12 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 55, radius: 0.2 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.1 },
    colorOverLifetime: [{ t: 0, color: N[1], a: 1 }, { t: 0.8, color: N[0], a: 1 }, { t: 1, color: N[0], a: 0 }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'smoke_cloud/puff',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.8 },
    { name: 'linger', start: 0.8, end: 1.3 },
    { name: 'dissipation', start: 1.3, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters,
});
