// nova/shockwave, realistic: an electric discharge bursting out of the caster, from a generated electric arc loop
// (Kandinsky 6 Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/electric_arc_a_s704.png:
// a dense blue-white starburst of arcs) added like light at the centre, with authored layers: a gathering glow and
// sparks pulled in, then a hot flash, a ground ring and a second, wider ring racing out, sparks flung along the
// ground, and a light that hits hard and decays. The starburst grows fast at the release and crackles while it
// fades. The flipbook carries its own colour (white tint). Elevated rig view. Numbers are art, tuned by eye on the
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ARC = { file: 'textures/flipbooks/k6lite/electric_arc_a_s704.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

export default defineEffect({
  id: 'nova/shockwave',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.25 },
    { name: 'impact', start: 0.25, end: 0.45 },
    { name: 'hold', start: 0.45, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Gather: a glow builds at the centre.
      id: 'gather', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.27, size: 0.9, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0 }, { t: 0.8, color: L[3], a: 0.9 }, { t: 1, color: L[4], a: 0.4 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
    },
    {
      id: 'gather_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 20,
      lifetime: [0.18, 0.24], speed: [-4, -3], size: [0.02, 0.035], bursts: [{ time: 0.02, count: 18 }],
      shape: { type: 'sphere', radius: 0.9 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[3], a: 0 }, { t: 0.3, color: L[4], a: 1 }, { t: 1, color: L[3], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      // Backing: a dark core behind the burst (alpha blend) so it reads on light backgrounds.
      id: 'backing', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.7, size: 1.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[0], a: 0.6 }, { t: 1, color: L[0], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated starburst: grows fast at the release, crackles while it fades.
      id: 'burst', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.85, size: 2.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0.5], [0.08, 1], [0.45, 0.8], [1, 0]]),
      sizeOverLifetime: [[0, 0.35], [0.12, 1], [1, 1.15]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.7, material: 'clip' },
    },
    {
      id: 'flash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.2, size: 1.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[3], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4 },
    },
    {
      // Shockwave: a bright ring racing out over the ground, and a wider, fainter one after it.
      id: 'ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 3.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.5, color: L[3], a: 0.6 }, { t: 1, color: L[2], a: 0 }],
      sizeOverLifetime: [[0, 0.1], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 2 },
    },
    {
      id: 'ring_wide', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.7, size: 4.3, bursts: [{ time: 0.08, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[3], a: 0.6 }, { t: 1, color: L[1], a: 0 }],
      sizeOverLifetime: [[0, 0.15], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.4 },
    },
    {
      // Sparks flung out along the ground.
      id: 'sparks', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 60,
      lifetime: [0.3, 0.55], speed: [2.5, 4], size: [0.025, 0.04], bursts: [{ time: 0, count: 50 }],
      shape: { type: 'circle', radius: 0.2 }, space: 'world', gravity: 3,
      collision: { plane: 'ground', bounce: 0.4, dampen: 0.3, lifetimeLoss: 0.2 },
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.5, color: L[3], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.07, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      // Afterglow: a faint blue haze dying away at the centre.
      id: 'afterglow', phase: 'dissipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.55, size: 1.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0.35 }, { t: 1, color: L[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
  ],
  lights: [
    { id: 'gather', anchor: 'source', phase: 'anticipation', color: 'element', intensity: [[0, 0], [1, 3]], range: 5 },
    { id: 'burst', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 9], [1, 5]], range: 7 },
    { id: 'hold', anchor: 'source', phase: 'hold', color: 'element', intensity: [[0, 5], [0.3, 3], [0.6, 4], [1, 1.5]], range: 7 },
    { id: 'fade', anchor: 'source', phase: 'dissipation', color: 'element', intensity: [[0, 1.5], [1, 0]], range: 7 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.2 }] },
});
