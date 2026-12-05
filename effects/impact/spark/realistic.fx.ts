// impact/spark, realistic: a metal hit from a generated spray of hot sparks (Kandinsky 6 Lite video -> 8x8 flipbook,
// textures/flipbooks/k6lite/sparks_shower_s423.png), played fast and added like light, with authored layers: a short
// white-hot flash, single sparks with gravity that bounce on the ground, a and a quick light.
// The flipbook carries its own colour (white tint) and plays once over the particle's life. Numbers are art, tuned by
// eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SPRAY = { file: 'textures/flipbooks/k6lite/sparks_shower_s423.png' } as const;

/** The spray's life and the height it rises to: v = 2h / life, g = v / life (stops at the top). */
const LIFE = 0.75;
const RISE = 0.5;

export default defineEffect({
  id: 'impact/spark',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'hold', start: 0.12, end: 0.5 },
    { name: 'linger', start: 0.5, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.1, size: 0.9, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0],
      colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 1, color: P[3], a: 0 }],
      sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'flash', blend: 'additive', intensity: 2.4 },
    },
    {
      // The generated spray, played once (fast) over its life.
      id: 'spray', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 1.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 1], [0.8, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
      render: { mode: 'billboard', texture: SPRAY, blend: 'additive', intensity: 1.5, material: 'clip' },
    },
    {
      // Sparks: single hot points with gravity, bouncing on the ground.
      id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
      lifetime: [0.4, 0.8], speed: [3, 6], size: [0.02, 0.035], bursts: [{ time: 0, count: 32 }],
      shape: { type: 'cone', angle: 55, radius: 0.05 }, space: 'world', velocity: [0, 0.6, 0], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.45, dampen: 0.3, lifetimeLoss: 0.2 },
      colorOverLifetime: [{ t: 0, color: P[4], a: 1 }, { t: 0.4, color: P[3], a: 1 }, { t: 1, color: P[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.4 },
    },
  ],
  lights: [{ id: 'flash', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 5], [1, 0.5]], range: 4 }],
});
