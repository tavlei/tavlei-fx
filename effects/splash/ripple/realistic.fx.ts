// splash/ripple, realistic: ripples spreading on a water surface from a generated clip (Kandinsky 6 Lite video -> 8x8
// flipbook, textures/flipbooks/k6lite/ring_ripple_r5_s702.png: rings of light on dark water seen from above) laid flat
// on the ground, with authored layers: a small crown of droplets, a soft ring running out and a
// faint sheen. The flipbook carries its own colour (white tint), added like light with a faint dark backing so it
// reads on light ground. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml water ramp, dark to light. */
const W = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const RIPPLE = { file: 'textures/flipbooks/k6lite/ring_ripple_r5_s702.png' } as const;
/** The atlas: 64 frames at 23.631 fps (its provenance), played 1.3x. */
const FPS = 23.631 * 1.3;
const A = 0.05;

export default defineEffect({
  id: 'splash/ripple',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  rigView: 'elevated',
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: A },
    { name: 'impact', start: A, end: A + 0.15 },
    { name: 'linger', start: A + 0.15, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Backing: a faint dark disc under the ripples (alpha blend) so they read on light ground.
      id: 'backing', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.9, size: 3.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: W[0], a: 0 }, { t: 0.2, color: W[0], a: 0.32 }, { t: 1, color: W[0], a: 0 }],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated ripples, flat on the ground.
      id: 'ripples', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.85, size: 3.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0.5], [0.08, 1], [0.6, 0.85], [1, 0]]),
      sizeOverLifetime: [[0, 0.75], [1, 1.1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: RIPPLE, blend: 'additive', intensity: 1.15, material: 'clip' },
    },
    {
      // A small crown of droplets thrown up at the centre.
      id: 'crown', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 24,
      lifetime: [0.35, 0.55], speed: [1, 1.8], size: [0.025, 0.04], bursts: [{ time: 0, count: 20 }],
      shape: { type: 'cone', angle: 30, radius: 0.08 }, space: 'world', gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.1, dampen: 0.6, lifetimeLoss: 0.6 },
      colorOverLifetime: [{ t: 0, color: W[4], a: 1 }, { t: 1, color: W[3], a: 0.2 }],
      render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 1.5 },
    },
    {
      // A soft ring running out ahead of the ripples.
      id: 'ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.1, size: 4, bursts: [{ time: 0.05, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: W[4], a: 0.5 }, { t: 1, color: W[3], a: 0 }],
      sizeOverLifetime: [[0, 0.1], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1 },
    },
  ],
});
