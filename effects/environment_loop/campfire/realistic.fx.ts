// environment_loop/campfire, realistic (idle, fire): a small, low campfire, wider than tall (the brazier is one tall
// flame in a bowl; this is a few short flames side by side on a bed of embers). The flames come from a generated steady
// fire loop (Kandinsky 6 Lite video, recut as a seamless loop -> 8x8 flipbook,
// textures/flipbooks/k6lite/fire_torch_a_s702.png) played with a white tint; the clip's brightness picks a desaturated
// blackbody ramp (luma ramp: white-yellow core, dull orange body, deep brown-red edges), so the fire is not the clip's
// saturated orange. Several copies overlap side by side, each on its own frame with its own lifetime, so the sum stays
// even and no restart shows. Under them a dull ember bed and a low glow breathe unevenly, so the flames sit on their
// glow; above them thin grey-brown soot rises, widens and thins out; a few embers rise, wander and wink out; a subtle
// heat haze; a soft, desaturated flickering light. Every loop layer emits through the loop seam and bursts at the loop
// start (prewarm). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;
/** Clip brightness -> desaturated blackbody: soot-brown edges, deep red-brown, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#2e221c', a: 1 },
  { t: 0.12, color: '#5a2814', a: 1 },
  { t: 0.28, color: '#a8582a', a: 1 },
  { t: 0.45, color: '#dc9a52', a: 1 },
  { t: 0.62, color: '#f4d08e', a: 1 },
  { t: 0.78, color: '#fff4dc', a: 1 },
];

const INTRO = 0.6;
const LOOP_END = INTRO + 2 * CLIP;
const END = LOOP_END + 0.8;

/** Light flicker over the loop phase: uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 0.9], [0.06, 0.78], [0.13, 0.98], [0.2, 0.8], [0.28, 0.93], [0.37, 0.72], [0.45, 0.95], [0.53, 0.82],
  [0.62, 1], [0.7, 0.78], [0.79, 0.9], [0.88, 0.75], [0.95, 0.85], [1, 0.9],
];

const emitters: Emitter[] = [
  {
    // Glow: a dull warm glow around the base of the fire, breathing unevenly as overlapping patches come and go.
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [1.1, 1.5], speed: 0, size: [0.55, 0.7], rate: 3.2, bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.06 }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#9a4a22', a: 0 }, { t: 0.35, color: '#9a4a22', a: 0.34 }, { t: 0.7, color: '#7a3418', a: 0.26 }, { t: 1, color: '#7a3418', a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  {
    // Smoke: thin grey-brown soot that rises off the flame tips, widens, drifts and thins out (noise-eroded).
    id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 48,
    lifetime: [2.6, 3.2], speed: [0.02, 0.06], size: [0.13, 0.18], rate: 13, bursts: [{ time: 0, count: 14 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.05 }, space: 'world', velocity: [0.05, 0.42, 0],
    noise: { strength: 0.18, frequency: 0.7, scrollSpeed: 0.25, octaves: 1 },
    colorOverLifetime: [{ t: 0, color: '#3a302a', a: 0 }, { t: 0.12, color: '#3a302a', a: 0 }, { t: 0.3, color: '#463c36', a: 0.1 }, { t: 0.65, color: '#524c48', a: 0.06 }, { t: 1, color: '#5a5652', a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 2.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Catch (intro): small flames licking up as the fire takes, before the loop copies are in.
    id: 'catch', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 3,
    lifetime: [INTRO + 0.5, INTRO + 0.7], size: [0.36, 0.46], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'circle', radius: 0.08 }, space: 'local',
    colorOverLifetime: white([[0, 0], [0.4, 0.85], [0.75, 0.6], [1, 0]]),
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1]],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Flames: a few short flames side by side, each on its own frame, fading in and out at different times.
    id: 'flames', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
    lifetime: [1.6 * CLIP, 2.4 * CLIP], speed: 0, size: [0.3, 0.4], rate: 3 / CLIP, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'circle', radius: 0.18 }, space: 'local',
    colorOverLifetime: white([[0, 0], [0.12, 0.85], [0.6, 0.85], [1, 0]]),
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] },
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Heat haze: a subtle shimmer over the flames.
    id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
    lifetime: 1.6, speed: 0, size: 0.8, rate: 1.25, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.3, 0],
    colorOverLifetime: white([[0, 0], [0.3, 0.6], [0.7, 0.6], [1, 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Embers: a few dull sparks that rise off the fire, wander and wink out.
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20,
    lifetime: [1.0, 1.6], speed: [0.1, 0.3], size: [0.016, 0.028], rate: 8, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'circle', radius: 0.14 }, space: 'world', velocity: [0.04, 0.6, 0], gravity: -0.1,
    noise: { strength: 0.8, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
    colorOverLifetime: [{ t: 0, color: '#ffe8b8', a: 0 }, { t: 0.08, color: '#f0b060', a: 1 }, { t: 0.55, color: '#c8682c', a: 0.85 }, { t: 1, color: '#5a2414', a: 0 }],
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 1.5 },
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
    // The clip's brightness picks the blackbody ramp; other elements retint the ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    // Tintable cloud: a soft puff with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.05], octaves: 2, seed: 3 },
      { node: 'dissolve', from: 0, to: 0.35, edge: 0.3, edgeColor: '#463c36' },
      { node: 'soft', distance: 0.4 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.005, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [
    { id: 'catch', anchor: 'source', phase: 'intro', color: '#d8a070', intensity: [[0, 0], [1, 0.9]], range: 1.4 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: '#d8a070', intensity: flicker, range: 1.4 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: '#d8a070', intensity: [[0, 0.9], [1, 0]], range: 1.4 },
  ],
});
