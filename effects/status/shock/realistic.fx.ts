// status/shock, realistic: a unit crackling with electricity from a generated blue electric arc loop (Kandinsky 6
// Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/electric_arc_s562.png), added like
// light around the body, with authored layers: a dark backing (reads on light backgrounds), short sparks jumping off,
// a flickering light, a burst when the status is applied again (proc) and a fizzle out. The flipbook carries its own
// colour (white tint). Copies start one clip length apart and live two with a triangle fade, so the two live copies
// show the same frame and sum to 1: no restart shows. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ARC = { file: 'textures/flipbooks/k6lite/electric_arc_s562.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const LOOP_END = 4.4;
const END = 5;

/** Uneven flicker over the loop phase; same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 2.5], [0.06, 4], [0.11, 1.8], [0.2, 3.4], [0.27, 2], [0.36, 4.2], [0.42, 2.2], [0.51, 3],
  [0.6, 1.9], [0.67, 3.8], [0.75, 2.1], [0.84, 3.5], [0.92, 2], [1, 2.5],
];

export default defineEffect({
  id: 'status/shock',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      id: 'backing', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 1.4, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[0], a: 0 }, { t: 0.5, color: L[0], a: 0.7 }, { t: 1, color: L[0], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated arcs: a copy every clip length, living two, triangle fade.
      id: 'arcs', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 2, rate: 1 / CLIP, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.6, material: 'clip' },
    },
    {
      // Jumps: short bright sparks leaping off the body.
      id: 'jumps', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30,
      lifetime: [0.1, 0.2], speed: [2, 4], size: [0.02, 0.035], rate: 40, bursts: [],
      shape: { type: 'sphere', radius: 0.5 }, space: 'world',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      // Fizzle: a last few sparks dropping as the charge drains.
      id: 'fizzle', phase: 'outro', anchor: 'source', loop: false, rate: 0, maxParticles: 20,
      lifetime: [0.3, 0.5], speed: [0.8, 2], size: [0.02, 0.03], bursts: [{ time: 0, count: 16 }],
      shape: { type: 'sphere', radius: 0.5 }, space: 'world', gravity: 5,
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      // Proc: a bright burst and ring when the shock is applied again.
      id: 'proc_flash', phase: 'proc', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.25, size: 1.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      id: 'proc_sparks', phase: 'proc', anchor: 'source', loop: false, rate: 0, maxParticles: 30,
      lifetime: [0.25, 0.45], speed: [3, 5.5], size: [0.025, 0.04], bursts: [{ time: 0, count: 26 }],
      shape: { type: 'sphere', radius: 0.15 }, space: 'world', gravity: 3,
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.07, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
  ],
  lights: [
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.5], [1, 0]], range: 4 },
    { id: 'proc', anchor: 'source', phase: 'proc', color: 'element', intensity: [[0, 6], [1, 0]], range: 5 },
  ],
});
