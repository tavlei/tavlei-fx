// status/burn, stylized_realistic: a unit on fire from a generated painted (toon) flame loop (Kandinsky 6 Lite video,
// recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/toon_fire_a_s702.png): one large flame on the body and smaller tongues
// that come and go around it, with authored layers: a warm glow, embers trailing up, a flickering light, a flare-up
// when the burn is applied again (proc) and a last puff of embers as it goes out. The flipbook carries its own colour
// (white tint). Main flame copies start one clip length apart and live two with a triangle fade, so no restart shows;
// the tongues start at random frames in random spots, so they read as flames shifting over the body. Numbers are art,
// tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp_realistic, dark to light. */
const F = ['#120604', '#6a1c0a', '#d2501a', '#f2a040', '#ffe6b0'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const FLAME = { file: 'textures/flipbooks/k6lite/toon_fire_a_s702.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const LOOP_END = 4.4;
const END = 5;

/** Uneven flicker over the loop phase; same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 2.6], [0.07, 2.2], [0.15, 3], [0.23, 2.4], [0.31, 2.8], [0.4, 2.1], [0.48, 2.9], [0.57, 2.3],
  [0.66, 3.1], [0.75, 2.4], [0.84, 2.8], [0.93, 2.2], [1, 2.6],
];

export default defineEffect({
  id: 'status/burn',
  style: 'stylized_realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Warm glow around the body.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: [1.9, 2.1], rate: 2, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: F[2], a: 0 }, { t: 0.5, color: F[2], a: 0.16 }, { t: 1, color: F[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -2 },
    },
    {
      // The generated flame on the body: a copy every clip length, living two, triangle fade.
      id: 'flame', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 1.5, rate: 1 / CLIP, bursts: [],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.1, material: 'clip' },
    },
    {
      // Tongues: smaller copies of the flame that flare up and die in random spots around the body.
      id: 'tongues', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [0.9, 1.3], speed: 0, size: [0.6, 0.85], rate: 3.2, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.45 }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.3, 0.9], [0.7, 0.9], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
      render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.05, material: 'clip', order: 1 },
    },
    {
      // Embers trailing up off the body.
      id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30,
      lifetime: [0.7, 1.2], speed: [0.3, 0.7], size: [0.02, 0.035], rate: 16, bursts: [],
      shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 1.4, 0], gravity: -0.3,
      noise: { strength: 0.8, frequency: 2, scrollSpeed: 1, octaves: 2 },
      colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.5, color: F[3], a: 1 }, { t: 1, color: F[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      // Going out: a last lift of embers.
      id: 'out_embers', phase: 'outro', anchor: 'source', loop: false, rate: 0, maxParticles: 20,
      lifetime: [0.5, 0.9], speed: [0.5, 1.2], size: [0.02, 0.035], bursts: [{ time: 0, count: 16 }],
      shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 1, 0],
      colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 1, color: F[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 1.8 },
    },
    {
      // Proc: the fire flares up when the burn is applied again.
      id: 'proc_flare', phase: 'proc', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 1.9, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.2, 1], [1, 0]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [20, 20] },
      render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1.2, material: 'clip', order: 2 },
    },
    {
      id: 'proc_embers', phase: 'proc', anchor: 'source', loop: false, rate: 0, maxParticles: 30,
      lifetime: [0.4, 0.7], speed: [1.5, 3], size: [0.025, 0.04], bursts: [{ time: 0, count: 26 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1, 0],
      colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 1, color: F[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
  ],
  lights: [
    { id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: flicker, range: 4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.6], [1, 0]], range: 4 },
    { id: 'proc', anchor: 'source', phase: 'proc', color: 'element', intensity: [[0, 5], [1, 0]], range: 5 },
  ],
});
