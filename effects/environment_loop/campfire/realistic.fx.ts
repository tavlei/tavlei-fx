// environment_loop/campfire, realistic (idle, fire): a small, low campfire, wide rather than tall (the brazier is one tall
// flame in a bowl; this is a few short flames side by side, licking up unevenly). The flames come from a generated fire
// loop (Kandinsky 6 Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/fire_torch_s644.png,
// untinted: the atlas carries its colour); three copies overlap at a time, scattered a little apart, each starting on a
// random frame and living two clip lengths with a triangle fade, so the sum stays even and no restart shows. Behind them
// a dull warm glow breathes unevenly; above them thin grey-brown smoke wisps rise, widen, drift and thin out (soft blobs
// with warped, noise-eroded edges); a few embers rise, wander and wink out; a subtle heat haze; a soft flickering light.
// Every loop layer emits through the loop seam and bursts at the loop start (prewarm), and the loop is exactly two clip
// lengths, so the loop has no pop. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_s644.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.6;
/** One loop = two clip lengths, so the flipbook layers are back on the same frame at the seam. */
const LOOP_END = INTRO + 2 * CLIP;
const END = LOOP_END + 0.8;

/** Light flicker over the loop phase: uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1.08], [0.06, 0.93], [0.13, 1.17], [0.2, 0.96], [0.28, 1.11], [0.37, 0.87], [0.45, 1.14], [0.53, 0.99],
  [0.62, 1.2], [0.7, 0.93], [0.79, 1.08], [0.88, 0.9], [0.95, 1.02], [1, 1.08],
];

const emitters: Emitter[] = [
  {
    // Glow: a dull warm glow behind the base of the fire, breathing unevenly as overlapping patches come and go.
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [1.1, 1.5], speed: 0, size: [0.45, 0.6], rate: 3.2, bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.08 }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#b4521e', a: 0 }, { t: 0.35, color: '#b4521e', a: 0.2 }, { t: 0.7, color: '#8a3414', a: 0.16 }, { t: 1, color: '#8a3414', a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  {
    // Smoke: thin grey-brown wisps that rise off the tips of the flames, widen, drift and thin out (noise-eroded).
    id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 14,
    lifetime: [2.4, 3.0], speed: [0.02, 0.08], size: [0.3, 0.42], rate: 4, bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.08 }, space: 'world', velocity: [0.06, 0.5, 0],
    noise: { strength: 0.25, frequency: 0.8, scrollSpeed: 0.3, octaves: 1 },
    colorOverLifetime: [{ t: 0, color: '#3e3632', a: 0 }, { t: 0.22, color: '#3e3632', a: 0 }, { t: 0.35, color: '#4a423c', a: 0.36 }, { t: 0.7, color: '#56504a', a: 0.2 }, { t: 1, color: '#5e5a56', a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 2.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Catch (intro): small flames licking up as the fire takes, before the loop copies are in.
    id: 'catch', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 3,
    lifetime: [INTRO + 0.5, INTRO + 0.7], size: [0.5, 0.7], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'circle', radius: 0.12 }, space: 'local',
    colorOverLifetime: white([[0, 0], [0.4, 0.85], [0.75, 0.6], [1, 0]]),
    sizeOverLifetime: [[0, 0.5], [0.5, 1], [1, 1]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Flames: a few short flames side by side; three copies overlap at a time, each on its own frame.
    id: 'flames', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
    lifetime: 2 * CLIP, speed: 0, size: [0.5, 0.72], rate: 2 / CLIP, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.24 }, space: 'local',
    colorOverLifetime: white([[0, 0], [0.5, 0.9], [1, 0]]),
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Heat haze: a subtle shimmer over the flames.
    id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
    lifetime: 1.6, speed: 0, size: 1.1, rate: 1.25, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.35, 0],
    colorOverLifetime: white([[0, 0], [0.3, 0.7], [0.7, 0.7], [1, 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Embers: a few sparks that rise off the fire, wander and wink out (fewer and slower than the brazier's).
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [1.0, 1.6], speed: [0.15, 0.4], size: [0.018, 0.03], rate: 6, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'circle', radius: 0.2 }, space: 'world', velocity: [0.05, 0.75, 0], gravity: -0.15,
    noise: { strength: 0.9, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
    colorOverLifetime: [{ t: 0, color: F[4], a: 0 }, { t: 0.08, color: F[3], a: 1 }, { t: 0.55, color: '#e07a34', a: 0.9 }, { t: 1, color: F[1], a: 0 }],
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 1.8 },
  },
];

export default defineEffect({
  id: 'environment_loop/campfire',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.3 }] },
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.8, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.5, scroll: [0, 0.05], octaves: 2, seed: 3 },
      { node: 'dissolve', from: 0, to: 0.25, edge: 0.25, edgeColor: '#4a423c' },
      { node: 'soft', distance: 0.4 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: '#e8a468', intensity: [[0, 0], [1, 1.1]], range: 2.2 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: '#e8a468', intensity: flicker, range: 2.2 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: '#e8a468', intensity: [[0, 1.1], [1, 0]], range: 2.2 },
  ],
});
