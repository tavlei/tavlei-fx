// heal/burst, realistic: a burst of healing sparkles on a unit from a generated sparkle burst (Kandinsky 6 Lite video
// -> 8x8 flipbook, textures/flipbooks/k6lite/heal_sparkle_r5_s705.png: pin-point lights bursting out of a soft flash,
// shared with status/regen), added like light, with authored layers: a soft gathering glow, the flash, a ground ring
// running out, motes drifting up and a light that swells and fades. The clip is neon green, so its brightness picks
// an authored warm gold ramp (luma ramp), not its own colour: the atlas keeps a white tint and every hue comes from the
// ramp and the authored layers (owner pick 2026-12-06: a warm gold heal, not the toxic green of v5). The cell stays
// `nature` (the catalog has no realistic holy line); other elements retint the ramp. Numbers are art, tuned by eye on
// the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** Warm gold, dark to light (close to taxonomy/element.yaml holy, a touch warmer in the body). */
const N = ['#3a2208', '#b87418', '#f2b638', '#fde49a', '#fffaea'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SPARKLE = { file: 'textures/flipbooks/k6lite/heal_sparkle_r5_s705.png' } as const;
/** The atlas: 64 frames at 23.631 fps (its provenance). */
const FPS = 23.631;
/** The burst rises from the feet to the chest, slowing to a stop at the end of its life. */
const LIFE = 1.6;
const RISE = 1;
/** Clip brightness -> colour: deep amber in the dim sparkles, gold in the body, pale cream in the core. */
const SPARKLE_RAMP: Gradient = [
  { t: 0, color: '#2a1404', a: 0.08 },
  { t: 0.45, color: '#8a4c0e', a: 0.42 },
  { t: 0.75, color: '#e8a430', a: 1 },
  { t: 0.92, color: '#fcdc8a', a: 1 },
  { t: 1, color: '#fffbea', a: 1 },
];
/** The light: a desaturated warm gold (realistic lights are not neon). */
const LIGHT = '#f0c878';

export default defineEffect({
  id: 'heal/burst',
  style: 'realistic',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.45 },
    { name: 'linger', start: 0.45, end: 1.4 },
    { name: 'dissipation', start: 1.4, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SPARKLE_RAMP }] } },
  emitters: [
    {
      // Gather: a soft glow swells on the body.
      id: 'gather', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.3, size: 1.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: N[2], a: 0 }, { t: 0.7, color: N[3], a: 0.5 }, { t: 1, color: N[4], a: 0.2 }],
      sizeOverLifetime: [[0, 0.4], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2 },
    },
    {
      // Backing: a faint dark amber core behind the sparkles (alpha blend) so they read on light backgrounds.
      id: 'backing', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.3, size: 1.9, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: N[0], a: 0 }, { t: 0.15, color: N[0], a: 0.4 }, { t: 1, color: N[0], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated sparkle burst, play most of the atlas once, keeping the layers in sync.
      id: 'burst', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 2.05, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 0.3], [0.14, 0.72], [0.6, 0.45], [1, 0]]),
      sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 1.1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS * 1.65 },
      render: { mode: 'billboard', texture: SPARKLE, blend: 'additive', intensity: 0.9, material: 'clip' },
    },
    {
      // The same clip again, alpha blended under the light: gives the sparkles body on light backgrounds.
      id: 'burst_body', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 2.05, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 0.35], [0.14, 0.95], [0.6, 0.85], [1, 0]]),
      sizeOverLifetime: [[0, 0.7], [0.15, 1], [1, 1.1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS * 1.65 },
      render: { mode: 'billboard', texture: SPARKLE, blend: 'alpha', intensity: 1, material: 'clip', order: -1 },
    },
    {
      id: 'flash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.25, size: 1.3, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: N[4], a: 0.9 }, { t: 1, color: N[3], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
    {
      // A soft ring running out over the ground at the unit's feet.
      id: 'ground_ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.8, size: 2.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: N[4], a: 0.8 }, { t: 0.4, color: N[2], a: 0.75 }, { t: 1, color: N[2], a: 0 }],
      sizeOverLifetime: [[0, 0.15], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1 },
    },
    {
      // Motes drifting up off the body.
      id: 'motes', phase: 'linger', anchor: 'source', loop: false, rate: 0, maxParticles: 24,
      lifetime: [0.8, 1.3], speed: [0.1, 0.3], size: [0.085, 0.16], bursts: [{ time: 0, count: 20 }],
      shape: { type: 'sphere', radius: 0.96 }, space: 'world', velocity: [0, 1.1, 0],
      colorOverLifetime: [{ t: 0, color: N[4], a: 0 }, { t: 0.2, color: N[4], a: 1 }, { t: 0.68, color: N[2], a: 1 }, { t: 1, color: N[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 2 },
    },
  ],
  lights: [
    { id: 'gather', anchor: 'source', phase: 'anticipation', color: LIGHT, intensity: [[0, 0], [1, 1.5]], range: 4 },
    { id: 'burst', anchor: 'source', phase: 'impact', color: LIGHT, intensity: [[0, 4], [1, 3]], range: 5 },
    { id: 'hold', anchor: 'source', phase: 'linger', color: LIGHT, intensity: [[0, 3], [1, 1]], range: 5 },
    { id: 'fade', anchor: 'source', phase: 'dissipation', color: LIGHT, intensity: [[0, 1], [1, 0]], range: 5 },
  ],
});