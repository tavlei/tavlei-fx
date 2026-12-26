// splash/splash, realistic: a water splash from a generated clip (a column of spray that collapses; Kandinsky 6 Lite
// video -> 8x8 flipbook, textures/flipbooks/k6lite/water_splash_s404.png) with authored layers: droplets thrown up that
// fall and bounce, and a ripple ring running out on the ground. The flipbook carries its own colour (white
// tint) and plays once over the particle's life; it rises a little (velocity slowed by gravity to a stop at the end
// of its life) so the base of the splash sits on the ground. Numbers are art, tuned by eye on the renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml water ramp, dark to light. */
const W = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SPLASH = { file: 'textures/flipbooks/k6lite/water_splash_s404.png' } as const;

/** The splash's life and the height it rises to: v = 2h / life, g = v / life (stops at the top). */
const LIFE = 1.4;
const RISE = 0.7;

export default defineEffect({
  id: 'splash/splash',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    // Keep impact active through the second ripple at 0.30 s.
    { name: 'impact', start: 0, end: 0.35 },
    { name: 'hold', start: 0.35, end: 0.8 },
    { name: 'linger', start: 0.8, end: 1.4 },
    { name: 'dissipation', start: 1.4, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // The generated splash, played once over its life.
      id: 'splash', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 2.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 1], [0.85, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
      render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 1.1, material: 'clip' },
    },
    {
      // Ripple: a ring running out on the water surface.
      id: 'ripple', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 2,
      lifetime: 0.9, size: 3, bursts: [{ time: 0.05, count: 1 }, { time: 0.3, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: W[4], a: 0.8 }, { t: 0.5, color: W[3], a: 0.4 }, { t: 1, color: W[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1 },
    },
    {
      // Droplets: thrown up and out, falling back and bouncing once.
      id: 'droplets', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
      lifetime: [0.7, 1.1], speed: [2.5, 4.5], size: [0.03, 0.06], bursts: [{ time: 0.02, count: 34 }],
      shape: { type: 'cone', angle: 35, radius: 0.25 }, space: 'world', gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.2, dampen: 0.5, lifetimeLoss: 0.4 },
      colorOverLifetime: [{ t: 0, color: W[4], a: 1 }, { t: 0.7, color: W[3], a: 0.9 }, { t: 1, color: W[3], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
  ],
});