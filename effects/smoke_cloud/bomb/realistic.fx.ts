// smoke_cloud/bomb, realistic: a smoke bomb from a generated clip (Kandinsky 6 Lite video → 4x4 flipbook at 256 px,
// textures/flipbooks/k6lite/smoke_puff_s22.png; 16 frames, frame blend on) with authored layers so it reads as a game
// smoke bomb: a pop flash, a ground skirt that rolls out, two more puff copies around the main one for volume, and
// lingering haze. The flipbook carries its own colour (white tint); other elements recolour it by brightness (poison,
// dark). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;

const emitters: Emitter[] = [
  {
    // Pop: a short pale flash as the bomb bursts.
    id: 'pop', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.15, size: 1.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: N[4], a: 0.9 }, { t: 1, color: N[3], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [1, 1.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'additive', intensity: 1.5 },
  },
  {
    // Skirt: a flat soft disc of smoke rolling out along the ground.
    id: 'skirt', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.2, size: 4.2, bursts: [{ time: 0.05, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: N[3], a: 0.6 }, { t: 0.5, color: N[2], a: 0.45 }, { t: 1, color: N[2], a: 0 }],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Side puffs: two smaller copies of the clip, offset and late, so the cloud has volume from any angle.
    id: 'side', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2,
    lifetime: [1.6, 1.9], speed: [0.6, 0.9], size: [1.9, 2.2], bursts: [{ time: 0.08, count: 2 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.6 }, space: 'world', velocity: [0, 0.4, 0],
    colorOverLifetime: white([[0, 0.9], [0.5, 0.7], [0.9, 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.25]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // The generated cloud: one particle plays the clip, swelling and rising slowly.
    id: 'cloud', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2, size: 2.6, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.55, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.45, 0.9], [0.8, 0]]),
    sizeOverLifetime: [[0, 0.8], [1, 1.2]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Haze: thin soft smoke that lingers where the cloud was.
    id: 'haze', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [1, 1.4], speed: [0.2, 0.4], size: [1.4, 2], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.8 }, space: 'world', velocity: [0, 0.3, 0],
    colorOverLifetime: [{ t: 0, color: N[2], a: 0 }, { t: 0.3, color: N[2], a: 0.25 }, { t: 1, color: N[2], a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'smoke_cloud/bomb',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.8 },
    { name: 'dissipation', start: 1.8, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters,
});
