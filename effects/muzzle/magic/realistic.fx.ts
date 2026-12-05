// muzzle/magic, realistic: a crackling blue-white discharge at the casting point from a generated electric arc loop
// (Kandinsky 6 Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/electric_arc_a_s702.png:
// a flat, wide starburst of arcs), added like light, with authored layers: a hot flash, a dark backing (reads on light
// backgrounds), sparks thrown forward and a short flickering light. The flare plays a third of a second of the clip
// and fades as it shrinks. The flipbook carries its own colour (white tint). Numbers are art, tuned by eye on the
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ARC = { file: 'textures/flipbooks/k6lite/electric_arc_a_s702.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

export default defineEffect({
  id: 'muzzle/magic',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Backing: a dark core behind the discharge (alpha blend) so it reads on light backgrounds.
      id: 'backing', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.4, size: 0.7, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[0], a: 0.6 }, { t: 1, color: L[0], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // Flash: the hot white core of the discharge.
      id: 'flash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.14, size: 0.65, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[3], a: 0 }],
      sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4 },
    },
    {
      // The generated discharge: one copy, a third of a second of the clip, shrinking as it fades.
      id: 'arcs', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.36, size: 1.05, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0.6], [0.12, 1], [0.6, 0.8], [1, 0]]),
      sizeOverLifetime: [[0, 0.55], [0.18, 1], [1, 0.85]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
      render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.7, material: 'clip' },
    },
    {
      // Sparks thrown forward along the firing line.
      id: 'sparks', phase: 'impact', anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 24,
      lifetime: [0.1, 0.18], speed: [0.5, 1.5], size: [0.018, 0.03], bursts: [{ time: 0, count: 20 }],
      shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [3, 0, 0],
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      // Afterglow: a faint blue haze that dies away.
      id: 'afterglow', phase: 'dissipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.45, size: 0.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0.35 }, { t: 1, color: L[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
  ],
  lights: [
    { id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 6], [0.4, 3], [0.7, 5], [1, 2]], range: 2.5 },
    { id: 'fade', anchor: 'source', phase: 'dissipation', color: 'element', intensity: [[0, 2], [1, 0]], range: 2.5 },
  ],
});
