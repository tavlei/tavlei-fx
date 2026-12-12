// sky_strike/lightning_strike, realistic: a lightning impact from a generated clip (Kandinsky 6 Lite video →
// 8x8 flipbook, textures/flipbooks/k6lite/lightning_impact_s62.png; alpha) with authored layers so it lands as a
// strike: a bolt column, a white flash, a charred mark, a ring on the ground, crackling sparks and
// a flickering light. The flipbook carries its own colour; other elements recolour it by brightness. Numbers are art,
// tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  // A forked channel with an indigo fringe. Both atlas halves share the contact point.
  ...(['bolt_rim', 'bolt'] as const).map((id, i): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.32, size: 1.12, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, -0.18, 0],
    colorOverLifetime: [1, 0.85, 0.22, 0.95, 0.55, 0.24, 0].map((a, j) => ({
      t: j / 6, color: i ? L[3] : L[1], a,
    })),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001 },
    render: { mode: 'stretched', stretch: 17, texture: { file: i ? 'textures/procedural/storm_bolt.png' : 'textures/procedural/storm_bolt_rim.png' },
      blend: i ? 'additive' : 'alpha', intensity: i ? 2 : 1, order: i },
  })),
  {
    // Flash: a white-blue bloom at the strike point for a few frames, before the tendrils.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.22, size: 1.35, bursts: [{ time: 0.02, count: 1 }], velocity: [0, 0.5, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.35, color: L[3], a: 0.8 }, { t: 1, color: L[2], a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'additive', intensity: 1.4 },
  },
  {
    // Scorch: a dark charred mark where it struck.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.9, size: 1.8, bursts: [{ time: 0.05, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: L[0], a: 0.7 }, { t: 0.7, color: L[0], a: 0.5 }, { t: 1, color: L[0], a: 0 }],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Ring: a thin ring of charge running out along the ground.
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.4, size: 2.85, bursts: [{ time: 0.05, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.4, color: L[2], a: 0.6 }, { t: 1, color: L[1], a: 0 }],
    sizeOverLifetime: [[0, 0.2], [0.5, 0.9], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // The generated impact: bolt, flash, then the radial tendrils crackling out and dying.
    id: 'impact', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.2, size: 3, bursts: [{ time: 0.06, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.4, 0], gravity: 0.6,
    colorOverLifetime: white([[0, 1], [0.75, 1], [1, 0]]),
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: { file: 'textures/flipbooks/k6lite/lightning_impact_s62.png' }, blend: 'alpha', intensity: 1.15, material: 'clip' },
  },
  {
    // Crackle: fast sparks jumping off the strike point, short-lived.
    id: 'crackle', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 36,
    lifetime: [0.2, 0.45], speed: [5, 10], size: [0.03, 0.05], bursts: [{ time: 0.05, count: 20 }, { time: 0.3, count: 10 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', gravity: 3,
    colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.5, color: L[3], a: 1 }, { t: 1, color: L[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.6 },
  },
];

export default defineEffect({
  id: 'sky_strike/lightning_strike',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.25 },
    { name: 'linger', start: 0.25, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters,
  lights: [
    { id: 'strike', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 12], [0.3, 3], [0.5, 9], [1, 2]], range: 10 },
    { id: 'afterglow', anchor: 'target', phase: 'linger', color: 'element', intensity: [[0, 2], [0.2, 4], [0.4, 1.5], [0.6, 3], [1, 0]], range: 6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.07, frequency: 30, seconds: 0.25 }] },
});