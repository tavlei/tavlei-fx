// environment_loop/campfire, realistic (idle, fire): a small, low campfire, wider than tall (the brazier is one tall
// flame in a bowl; this is a few short flames side by side on a bed of embers). The flames come from a generated steady
// fire loop (Kandinsky 6 Lite video, recut as a seamless loop -> 8x8 flipbook,
// textures/flipbooks/k6lite/fire_torch_a_s702.png) played with a white tint; the clip's brightness picks a desaturated
// blackbody ramp (luma ramp: white-yellow core, dull orange body, deep brown-red edges), so the fire is not the clip's
// saturated orange. Several copies overlap side by side, each on its own frame with its own lifetime, so the sum stays
// even and no restart shows. A dull ember-bed glow sits at their foot and a low glow breathes behind them, so the
// flames sit on their glow; above them thin grey-brown soot rises, widens and thins out; embers rise, wander and wink
// out; a subtle heat haze; a soft, desaturated flickering light. Loop layers emit only by rate (no bursts, so nothing
// pops at the seam); a one-step intro bursts prewarmed flames, glow and embers, so the fire is full from the first
// frame. Numbers are art, tuned by eye on the renders; none is a target.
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

/** One step of prewarm: the intro only fires the prewarm bursts, so the fire is full from the first frame. */
const INTRO = 0.05;
const LOOP_END = INTRO + 2 * CLIP;
const END = LOOP_END + 0.8;
const SHEET = { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 63] } satisfies Emitter['textureSheet'];
/** Flame copies: size, spread (circle facing the camera), same for the prewarm and the loop. */
const FLAME_SIZE: [number, number] = [0.3, 0.4];
const FLAME_SHAPE = { type: 'circle', radius: 0.18 } as const;
const GLOW: Gradient = [{ t: 0, color: '#9a4a22', a: 0 }, { t: 0.35, color: '#9a4a22', a: 0.18 }, { t: 0.7, color: '#7a3418', a: 0.14 }, { t: 1, color: '#7a3418', a: 0 }];
/** Embers: bright core, dull orange, dark red-brown; alpha blended so they also read on a light background. */
const EMBER: Gradient = [{ t: 0, color: '#ffe2a8', a: 1 }, { t: 0.15, color: '#f0a050', a: 1 }, { t: 0.55, color: '#b44e1e', a: 1 }, { t: 1, color: '#4a1a0c', a: 0 }];
const EMBER_MOTION = {
  speed: [0.1, 0.3], size: [0.032, 0.048], shape: { type: 'circle', radius: 0.14 }, space: 'world',
  velocity: [0.04, 0.62, 0], gravity: -0.1, noise: { strength: 0.8, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
  render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.2 },
} satisfies Partial<Emitter>;
/** The bed glow sinks 1 m/s and shows only in the last quarter of its 0.18 s life: it sits ~0.18 m under the source,
 * at the foot of the flames (FXIR has no emitter offset). */
const BED_DROP = 1.15;
const BED_LIFE = 0.18;

/** Light flicker over the loop phase: uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 0.9], [0.06, 0.78], [0.13, 0.98], [0.2, 0.8], [0.28, 0.93], [0.37, 0.72], [0.45, 0.95], [0.53, 0.82],
  [0.62, 1], [0.7, 0.78], [0.79, 0.9], [0.88, 0.75], [0.95, 0.85], [1, 0.9],
];

const emitters: Emitter[] = [
  {
    // Bed: a dull-orange glow of embers at the foot of the flames, the fire's own ground.
    id: 'bed', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: BED_LIFE, speed: 0, size: [0.6, 0.72], rate: 90, bursts: [], rotation: [0, 360],
    shape: { type: 'point' }, space: 'local', velocity: [0, -BED_DROP, 0],
    colorOverLifetime: [{ t: 0, color: '#a84c20', a: 0 }, { t: 0.72, color: '#a84c20', a: 0 }, { t: 0.86, color: '#a84c20', a: 0.3 }, { t: 1, color: '#7a3010', a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  {
    // Glow (prewarm): the glow already in place on the first frame, fading as the loop glow takes over.
    id: 'glow_pre', phase: 'intro', anchor: 'source', loop: false, maxParticles: 4,
    lifetime: [0.2, 0.3], speed: 0, size: [0.4, 0.5], rate: 0, bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.06 }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#9a4a22', a: 0.3 }, { t: 1, color: '#7a3418', a: 0 }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  {
    // Glow: a dull warm glow around the base of the fire, breathing unevenly as overlapping patches come and go.
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [1.1, 1.5], speed: 0, size: [0.4, 0.5], rate: 3.2, bursts: [], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.06 }, space: 'local', colorOverLifetime: GLOW,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
  },
  {
    // Smoke: thin grey-brown soot that rises off the flame tips, widens, drifts and thins out (noise-eroded).
    id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 48,
    lifetime: [2.6, 3.2], speed: [0.02, 0.06], size: [0.13, 0.18], rate: 13, bursts: [], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.05 }, space: 'world', velocity: [0.05, 0.42, 0],
    noise: { strength: 0.18, frequency: 0.7, scrollSpeed: 0.25, octaves: 1 },
    colorOverLifetime: [{ t: 0, color: '#3a302a', a: 0 }, { t: 0.12, color: '#3a302a', a: 0 }, { t: 0.3, color: '#463c36', a: 0.1 }, { t: 0.65, color: '#524c48', a: 0.06 }, { t: 1, color: '#5a5652', a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 2.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Flames (prewarm): full copies on the first frame, each on its own frame, fading out at staggered times while the
    // loop copies fade in, so the fire keeps one size from the first frame on.
    id: 'flames_pre', phase: 'intro', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: [0.4 * CLIP, 2.4 * CLIP], speed: 0, size: FLAME_SIZE, rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: FLAME_SHAPE, space: 'local',
    colorOverLifetime: white([[0, 0.85], [0.75, 0.85], [1, 0]]),
    textureSheet: SHEET,
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Flames: a few short flames side by side, each on its own frame, fading in and out at different times.
    id: 'flames', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
    lifetime: [1.6 * CLIP, 2.4 * CLIP], speed: 0, size: FLAME_SIZE, rate: 3 / CLIP, bursts: [],
    shape: FLAME_SHAPE, space: 'local',
    colorOverLifetime: white([[0, 0], [0.12, 0.85], [0.6, 0.85], [1, 0]]),
    textureSheet: SHEET,
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Heat haze: a subtle shimmer over the flame tips and the foot of the smoke.
    id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 1.6, speed: 0, size: 0.7, rate: 2, bursts: [],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.25, 0],
    colorOverLifetime: white([[0, 0], [0.25, 0.8], [0.7, 0.8], [1, 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Embers (prewarm): already rising on the first frame.
    id: 'embers_pre', phase: 'intro', anchor: 'source', loop: false, maxParticles: 10, ...EMBER_MOTION,
    lifetime: [0.3, 1.4], rate: 0, bursts: [{ time: 0, count: 10 }], colorOverLifetime: EMBER,
  },
  {
    // Embers: a steady stream of sparks that rise off the fire, wander and wink out.
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24, ...EMBER_MOTION,
    lifetime: [1.0, 1.6], rate: 12, bursts: [],
    colorOverLifetime: [{ t: 0, color: '#ffe2a8', a: 0 }, ...EMBER.slice(1).map((k) => ({ ...k, t: 0.06 + k.t * 0.94 }))],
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
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.012, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [
    { id: 'pre', anchor: 'source', phase: 'intro', color: '#d8a070', intensity: [[0, 0.9], [1, 0.9]], range: 1.0 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: '#d8a070', intensity: flicker, range: 1.0 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: '#d8a070', intensity: [[0, 0.9], [1, 0]], range: 1.0 },
  ],
});
