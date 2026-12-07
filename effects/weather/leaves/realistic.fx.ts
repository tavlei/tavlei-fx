// weather/leaves, realistic (nature; idle): a few real leaves tumbling down and drifting across the whole view on a
// light breeze. Each leaf is a code-drawn tumbling-leaf flipbook (tools/textures/procedural/leaf_tumble.py: a grey
// lit leaf with midrib, veins and a paler back that turns in the plane and flips edge-on and back, 64 frames per
// loop), tinted by the emitter: muted olive and yellow-green, with a few dry ochre leaves. Three depths: a far sheet
// of small, darker, greyer, slower leaves (depth) over the whole frame, the mid leaves (two leaf shapes, the body) and a few
// large near leaves passing fast close to the camera (richest green). Each leaf has a dark core and a lit band inside a dark margin. Rare pale pollen motes drift between them.
// Motion: a breeze to the right, a slow fall and a strong slow noise, so each leaf sways and lifts unevenly; one
// gust per loop builds and releases (the far sheet speeds up, a flurry of larger fast leaves and faint dust streaks
// sweep through); far, mid and
// near drift at clearly different speeds (parallax); tumble speeds differ per layer and every leaf starts at a random frame and roll. Values are low and desaturated
// (idle: sets the mood, never hides gameplay).
// Intro: a prewarm burst of every layer with spread lifetimes (already steady on the first frame); loop: rates whose
// count per 4 s loop period is a whole number, every particle alike, so the loop has no seam; outro: nothing new,
// the leaves in flight drift on and the far sheet stays full until the last moments. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Muted leaf tints (the nature ramp #0c2810 .. #f0ffd8 desaturated toward real foliage). */
const OLIVE = '#6a9c2e';
const YELLOW = '#9aa64a';
const OCHRE = '#b08240';
const FAR = '#454e3c';
const NEAR = '#3c7420';
const POLLEN = '#b4a064';

const INTRO = 0.6;
const LOOP_END = 4.6;
const PERIOD = LOOP_END - INTRO;
/** The far sheet: 64 frames per loop period; the billboard's width in metres (its leaves fill the part the rig sees). */
const FAR_FPS = 64 / PERIOD;
const FAR_SIZE = 6.4;
const END = 5.4;
/** Breeze to the right with a slow fall (m/s): the mid layer. Parallax: the far sheet drifts slower (far_leaves.py),
 * the near leaves twice as fast, the gust leaves faster still. */
const WIND: [number, number, number] = [0.7, -0.3, 0];
const NEAR_WIND: [number, number, number] = [1.45, -0.42, 0];
/** One gust per loop builds and releases: the far sheet speeds up around GUST_PEAK of the loop (far_leaves.py uses
 * the same share), and a flurry of fast leaves blows through then. The flurry is dead before mid-loop, where the seam
 * is checked, and repeats every period. */
const GUST_PEAK = 0.28; // x PERIOD = 1.12 s into the loop: the flurry bursts below centre on it
/** Slow, strong noise: the leaves sway, lift and slow down unevenly. */
const GUST = { strength: 0.45, frequency: 0.45, scrollSpeed: 0.3, octaves: 2 as const };

const LEAF = (k: 'a' | 'b') => ({ file: `textures/procedural/leaf_tumble_${k}.png` });
/** Each leaf starts somewhere in its tumble and plays it at `fps` (64 frames = one full tumble cycle). */
const tumble = (fps: number) => ({ cols: 8, rows: 8, mode: 'fps' as const, fps, startFrame: [0, 63] as [number, number] });

/** Opaque all life: a leaf comes and goes by turning edge-on (size), not by fading (half-faded leaves read as pale
 * ghosts on a light ground). */
const fadeLine = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.015, color, a }, { t: 0.985, color, a }, { t: 1, color, a: 0 },
];
/** The prewarm copy: already visible at birth, so the first frame looks like steady weather. */
const fadeOut = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 0.985, color, a }, { t: 1, color, a: 0 }];
/** Turns into view at birth and edge-on away at death. */
const TURN: [number, number][] = [[0, 0], [0.06, 1], [0.94, 1], [1, 0]];

type Layer = Pick<Emitter, 'rate' | 'size' | 'shape' | 'maxParticles' | 'lifetime'> & {
  color: string; a: number; k: 'a' | 'b'; fps: number; velocity?: Emitter['velocity']; noise?: Emitter['noise']; mat?: string;
};
/** A drifting leaf layer: its prewarm copy (intro, spread lifetimes), the loop copy and the outro copy (no new leaves). */
const layer = (id: string, l: Layer, prewarm: number): Emitter[] => {
  const base: Emitter = {
    id, anchor: 'source', loop: true, maxParticles: l.maxParticles, lifetime: l.lifetime, speed: [0, 0.15], size: l.size,
    sizeOverLifetime: TURN, rotation: [0, 360], rate: l.rate, bursts: [], shape: l.shape, space: 'world', velocity: l.velocity ?? WIND,
    noise: l.noise ?? GUST, colorOverLifetime: fadeLine(l.color, l.a), textureSheet: tumble(l.fps),
    render: { mode: 'billboard', texture: LEAF(l.k), blend: 'alpha', intensity: 1, material: l.mat ?? 'leaf' },
  };
  const life = Array.isArray(l.lifetime) ? l.lifetime[1] : l.lifetime;
  return [
    { ...base, id: `${id}_pre`, phase: 'intro', loop: false, rate: 0, lifetime: [0.5, life],
      colorOverLifetime: fadeOut(l.color, l.a), sizeOverLifetime: [[0, 1], [0.94, 1], [1, 0]], bursts: [{ time: 0, count: prewarm }] },
    { ...base, id: `${id}_in`, phase: 'intro' },
    { ...base, phase: 'loop' },
  ];
};

const emitters: Emitter[] = [
  // Far sheet: many small, blurred distant leaves drifting behind everything, from one code-drawn looping flipbook
  // (tools/textures/procedural/far_leaves.py) on a still billboard. Its 64 frames are exactly one loop period, so the
  // far layer repeats exactly every period (no seam) while the random near layers vary on top.
  ...[
    { id: 'far_in', phase: 'intro' as const, lifetime: INTRO + 0.06, startFrame: 64 - FAR_FPS * (INTRO + 0.02), fade: false },
    { id: 'far', phase: 'loop' as const, lifetime: PERIOD + 0.06, startFrame: 0, fade: false },
    { id: 'far_out', phase: 'outro' as const, lifetime: END - LOOP_END, startFrame: FAR_FPS * (PERIOD - 0.02), fade: true },
  ].map(({ id, phase, lifetime, startFrame, fade }): Emitter => ({
    id, phase, anchor: 'source', loop: phase === 'loop', rate: 0, bursts: [{ time: phase === 'loop' ? 0.02 : 0, count: 1 }],
    maxParticles: 2, lifetime, speed: 0, size: FAR_SIZE, shape: { type: 'point' }, space: 'world',
    // the outro keeps the far sheet full until its last moments, so the last frames are as dense as the first
    colorOverLifetime: fade ? [{ t: 0, color: FAR, a: 1 }, { t: 0.8, color: FAR, a: 1 }, { t: 1, color: FAR, a: 0 }] : [{ t: 0, color: FAR, a: 1 }, { t: 1, color: FAR, a: 1 }],
    textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FAR_FPS, startFrame },
    render: { mode: 'billboard', texture: { file: 'textures/procedural/far_leaves.png' }, blend: 'alpha', intensity: 1, material: 'leaf', order: -1 },
  })),
  // Mid leaves, the body: two leaf shapes, olive and yellow-green.
  ...layer('mid_a', {
    k: 'a', color: OLIVE, a: 1, fps: 18, rate: 2, maxParticles: 16, lifetime: [3.4, 4.2], size: [0.22, 0.26],
    shape: { type: 'sphere', radius: 3.1 },
  }, 9),
  ...layer('mid_b', {
    k: 'b', color: YELLOW, a: 1, fps: 14, rate: 1.5, maxParticles: 12, lifetime: [3.4, 4.2], size: [0.22, 0.27],
    shape: { type: 'sphere', radius: 3.1 },
  }, 6),
  // A few dry ochre leaves.
  ...layer('dry', {
    k: 'b', color: OCHRE, a: 1, fps: 22, rate: 1, maxParticles: 8, lifetime: [3.4, 4.2], size: [0.19, 0.22],
    shape: { type: 'sphere', radius: 3.1 },
  }, 4),
  // Near: a few large leaves passing close to the camera, fast and clearly tumbling (darker).
  ...layer('near', {
    k: 'a', color: NEAR, a: 1, fps: 24, rate: 0.75, maxParticles: 5, lifetime: [3.2, 3.8], size: [0.5, 0.6],
    shape: { type: 'sphere', radius: 2.6 }, velocity: NEAR_WIND,
  }, 2),
  // The gust: a flurry of fast, fast-spinning leaves that builds and releases around GUST_PEAK of each loop, larger
  // than the mid leaves (closer to the camera).
  ...[[0.4, 2], [0.6, 3], [0.8, 5], [1.0, 4], [1.2, 2]].map(([time, count], i): Emitter => ({
    id: `gust_${i}`, phase: 'loop', anchor: 'source', loop: true, rate: 0, bursts: [{ time, count }],
    maxParticles: 5, lifetime: [0.5, 0.68], speed: [0, 0.2], size: [0.3, 0.4], sizeOverLifetime: TURN, rotation: [0, 360],
    shape: { type: 'sphere', radius: 2.2 }, space: 'world', velocity: [3, -0.45, 0], noise: GUST,
    colorOverLifetime: fadeLine(i % 2 ? YELLOW : OLIVE, 1), textureSheet: tumble(40),
    render: { mode: 'billboard', texture: LEAF(i % 2 ? 'b' : 'a'), blend: 'alpha', intensity: 1, material: 'leaf' },
  })),
  // The eddy: a weaker second swirl late in each loop (after mid-loop, gone before the loop ends), a loose cluster of
  // leaves turning in a strong noise, so the field is not even between gusts.
  ...[[2.35, 2], [2.55, 3], [2.75, 3], [2.95, 2]].map(([time, count], i): Emitter => ({
    id: `eddy_${i}`, phase: 'loop', anchor: 'source', loop: true, rate: 0, bursts: [{ time, count }],
    maxParticles: 3, lifetime: [0.6, 0.8], speed: [0.2, 0.6], size: [0.24, 0.3], sizeOverLifetime: TURN, rotation: [0, 360],
    shape: { type: 'sphere', radius: 1.1 }, space: 'world', velocity: [1.3, 0.25, 0],
    noise: { strength: 1.6, frequency: 1.1, scrollSpeed: 0.8, octaves: 2 },
    colorOverLifetime: fadeLine(i % 2 ? OCHRE : OLIVE, 1), textureSheet: tumble(32),
    render: { mode: 'billboard', texture: LEAF(i % 2 ? 'b' : 'a'), blend: 'alpha', intensity: 1, material: 'leaf' },
  })),
  // Gust dust: faint pale streaks swept along with the gust, thickest at its peak, all gone before mid-loop.
  ...[[0.35, 6], [0.55, 10], [0.75, 16], [0.95, 14], [1.15, 8]].map(([time, count], i): Emitter => ({
    id: `dust_${i}`, phase: 'loop', anchor: 'source', loop: true, rate: 0, bursts: [{ time, count }],
    maxParticles: 16, lifetime: [0.4, 0.65], speed: [0, 0.3], size: [0.012, 0.02], shape: { type: 'sphere', radius: 2.6 },
    space: 'world', velocity: [3.6, -0.35, 0], noise: { strength: 0.3, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: [{ t: 0, color: POLLEN, a: 0 }, { t: 0.2, color: POLLEN, a: 0.8 }, { t: 0.7, color: POLLEN, a: 0.8 }, { t: 1, color: POLLEN, a: 0 }],
    render: { mode: 'stretched', stretch: 0.09, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  })),
  // Pollen: rare pale motes drifting up through the leaves.
  ...layer('pollen', {
    k: 'a', color: POLLEN, a: 1, fps: 1, rate: 3, maxParticles: 18, lifetime: [3, 3.6], size: [0.025, 0.035],
    shape: { type: 'sphere', radius: 3 }, velocity: [0.3, 0.06, 0], noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
  }, 8).map((e): Emitter => ({ ...e, textureSheet: undefined, render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 } })),
];

export default defineEffect({
  id: 'weather/leaves',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  materials: {
    // Frame blending between tumble frames (no soft node: it greys out the near leaves; leaves fly clear of geometry).
    leaf: { nodes: [{ node: 'flipbook', blend: true }] },
  },
  emitters,
});
