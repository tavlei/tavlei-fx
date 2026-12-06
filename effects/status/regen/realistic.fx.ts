// status/regen, realistic: a unit regenerating, from a generated sparkle burst (Kandinsky 6 Lite video -> 8x8 flipbook,
// textures/flipbooks/k6lite/heal_sparkle_r5_s705.png, shared with heal/burst): small sparkle bursts that bloom and fade
// in random spots over the body, one after another, with authored layers: a faint green glow, motes rising off the
// body, a slow pulse of light, a larger bloom when the effect is applied again (proc) and a last lift of motes as it
// ends. The clip is neon green, so its brightness picks an authored soft green ramp (luma ramp); other elements retint
// it. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml nature ramp, dark to light. */
const N = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SPARKLE = { file: 'textures/flipbooks/k6lite/heal_sparkle_r5_s705.png' } as const;
/** The atlas: 64 frames at 23.631 fps (its provenance). */
const FPS = 23.631;
/** Clip brightness -> colour, the same ramp as heal/burst realistic. */
const SPARKLE_RAMP: Gradient = [
  { t: 0, color: '#0c2810', a: 1 },
  { t: 0.45, color: '#2a6a22', a: 1 },
  { t: 0.75, color: '#5ab83a', a: 1 },
  { t: 0.92, color: '#b4e68a', a: 1 },
  { t: 1, color: '#fff8dc', a: 1 },
];

const LOOP_END = 4.4;
const END = 5;

/** Slow breathing light; same value at both ends so the loop has no seam. */
const pulse: [number, number][] = [[0, 1.2], [0.25, 2], [0.5, 1.2], [0.75, 2], [1, 1.2]];

export default defineEffect({
  id: 'status/regen',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SPARKLE_RAMP }] } },
  emitters: [
    {
      // A faint green glow around the body.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1.2, speed: 0, size: [1.6, 1.8], rate: 1.7, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: N[2], a: 0 }, { t: 0.5, color: N[2], a: 0.14 }, { t: 1, color: N[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -2 },
    },
    {
      // Small sparkle blooms in random spots over the body, drifting up a little.
      id: 'blooms', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [1.1, 1.4], speed: 0, size: [0.8, 1.1], rate: 2.2, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.25, 0],
      colorOverLifetime: white([[0, 0], [0.15, 1], [0.6, 0.8], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS * 1.3 },
      render: { mode: 'billboard', texture: SPARKLE, blend: 'additive', intensity: 0.9, material: 'clip' },
    },
    {
      // Motes rising off the body.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
      lifetime: [1, 1.5], speed: [0.05, 0.15], size: [0.025, 0.04], rate: 12, bursts: [],
      shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.6, 0],
      colorOverLifetime: [{ t: 0, color: N[4], a: 0 }, { t: 0.25, color: N[4], a: 1 }, { t: 1, color: N[3], a: 0 }],
      render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.8 },
    },
    {
      // Ending: a last lift of motes.
      id: 'out_motes', phase: 'outro', anchor: 'source', loop: false, rate: 0, maxParticles: 16,
      lifetime: [0.5, 0.9], speed: [0.2, 0.5], size: [0.025, 0.04], bursts: [{ time: 0, count: 14 }],
      shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.9, 0],
      colorOverLifetime: [{ t: 0, color: N[4], a: 1 }, { t: 1, color: N[3], a: 0 }],
      render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.6 },
    },
    {
      // Proc: a larger bloom when the effect is applied again.
      id: 'proc_bloom', phase: 'proc', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.8, size: 1.7, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.1, 1], [0.6, 0.7], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS * 1.5 },
      render: { mode: 'billboard', texture: SPARKLE, blend: 'additive', intensity: 1, material: 'clip', order: 1 },
    },
  ],
  lights: [
    { id: 'pulse', anchor: 'source', phase: 'loop', color: 'element', intensity: pulse, range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 1.2], [1, 0]], range: 4 },
    { id: 'proc', anchor: 'source', phase: 'proc', color: 'element', intensity: [[0, 3], [1, 0]], range: 4 },
  ],
});
