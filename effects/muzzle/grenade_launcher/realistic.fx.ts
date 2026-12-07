// muzzle/grenade_launcher, realistic (basic; physical): the low THUMP of a grenade launcher at the barrel, pointing at
// `to`. The flash is short and thick, not a long tongue: for ~0.12 s a stream of fat warm petals (alpha, saturated so it
// reads on white) is shoved out of the mouth with a wide up-and-down spread, so it is squat, wider than long, around an
// additive white-hot core that is the brightest value; a dimmer tail holds it into the second rendered frame. The thump
// pushes out a puff ring: many small soft, noise-eroded wisps of mixed size thrown out radially round the mouth, so the
// ring reads broken and ragged and thins out within half a second. Then the hero: a fat, irregular smoke puff of soft
// wisps (no sprite edges) pushed forward at two speeds, a darker shade layer sinking under a lighter top that rises, so
// it is lit from above; it rolls on, swells and thins out last. A few short metal sparks spit ahead and fall, and short
// dark grit streaks drop out and skip. Heat haze at the mouth. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** `count` particles at each of `n` times `step` apart from `t0`: a short continuous jet. */
const stream = (t0: number, step: number, n: number, count: number) =>
  Array.from({ length: n }, (_, i) => ({ time: +(t0 + i * step).toFixed(3), count }));

/** Noise -> smoke shading inside each wisp (hue and fade from the particle colour over it). */
const WISP_LIT: Gradient = g([[0, '#68625c', 1], [0.5, '#8a837b', 1], [1, '#b6afa5', 1]]);
const WISP_SHADE: Gradient = g([[0, '#46413c', 1], [0.5, '#5c564f', 1], [1, '#766f68', 1]]);

const look = (p: Palette): Record<string, Gradient> => {
  const tint = '#f2eadc';
  const hot = '#ffdcb0';
  const petal = (k: number) => g([[0, '#f8c460', k], [0.3, '#f2a840', k], [0.65, '#e08028', 0.85 * k], [1, '#9a5a2a', 0]]);
  return {
    shade: g([[0, hot, 0], [0.05, tint, 0.85], [0.35, tint, 0.8], [0.75, tint, 0.58], [1, tint, 0]]),
    puff_near: g([[0, hot, 0], [0.04, hot, 0.82], [0.15, tint, 0.78], [0.45, tint, 0.68], [0.8, tint, 0.45], [1, tint, 0]]),
    puff_far: g([[0, hot, 0], [0.05, hot, 0.78], [0.15, tint, 0.74], [0.45, tint, 0.64], [0.8, tint, 0.4], [1, tint, 0]]),
    ring: g([[0, hot, 0], [0.06, hot, 0.85], [0.25, tint, 0.7], [0.6, tint, 0.35], [1, tint, 0]]),
    haze: g([[0, '#ffffff', 0], [0.12, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    petals: petal(1),
    petals_tail: petal(0.85),
    core: g([[0, '#ffffff', 1], [0.4, p[4], 0.95], [1, p[3], 0]]),
    core_tail: g([[0, '#ffffff', 0.9], [0.5, p[4], 0.7], [1, p[3], 0]]),
    sparks: g([[0, '#fffaf0', 1], [0.12, p[3], 1], [0.35, '#d88a3a', 1], [0.65, '#9a5424', 1], [1, '#5a3a24', 0]]),
    grit: g([[0, '#6e5e50', 0], [0.1, '#6e5e50', 1], [0.8, '#4e4238', 1], [1, '#4e4238', 0]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** The shot. */
const T = 0.01;

/** One band of the fat puff: soft eroded wisps pushed forward at `v`. */
const puff = (id: string, v: number, size: [number, number], n: number, life: [number, number], gravity: number,
  order: number, material = 'wisp'): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: n * 2,
  lifetime: life, speed: [0.1, 0.45], size, rotation: [-40, 40], bursts: stream(T + 0.01, 0.025, n, 2),
  shape: { type: 'sphere', radius: 0.14 }, space: 'world', velocity: [v, 0.05, 0], gravity, colorOverLifetime: [],
  noise: { strength: 0.05, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
  sizeOverLifetime: [[0, 0.35], [0.12, 0.85], [0.5, 1.2], [1, 1.45]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material, order },
});

// Draw order: the shade (-2) under the lit puff and ring (-1); haze at 0; petals, sparks and grit at 1; the core on top
// (2).
const emitters: Emitter[] = [
  puff('shade', 0.9, [0.75, 0.95], 4, [1.3, 1.5], 0.04, -2, 'wisp_shade'),
  puff('puff_near', 0.7, [0.75, 0.95], 4, [1.3, 1.5], -0.25, -1),
  puff('puff_far', 1.35, [0.6, 0.8], 4, [1.2, 1.4], -0.2, -1),
  {
    // Puff ring: small wisps thrown out radially round the mouth (in the view plane), ragged, thinning fast.
    id: 'ring', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 30,
    lifetime: [0.4, 0.55], speed: [2.6, 3.4], size: [0.3, 0.45], rotation: [0, 360], bursts: [{ time: T + 0.01, count: 28 }],
    shape: { type: 'circle', radius: 0.08 }, space: 'local', velocity: [0.6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
  },
  {
    id: 'haze', phase: 'impact', ...at, ...once(T), space: 'world',
    lifetime: 0.5, size: 1.2, velocity: [0.6, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // The thump: fat warm petals shoved out with a wide up-and-down spread, short, so the flash is squat.
    id: 'petals', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 36,
    lifetime: [0.07, 0.1], speed: [2.0, 4.5], size: [0.6, 0.8], bursts: stream(T, 0.015, 8, 4),
    shape: { type: 'circle', radius: 0.04 }, space: 'local', velocity: [4, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
  },
  {
    id: 'petals_tail', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.05, 0.07], speed: [1.0, 2.2], size: [0.36, 0.48], bursts: stream(T + 0.13, 0.025, 4, 3),
    shape: { type: 'circle', radius: 0.03 }, space: 'local', velocity: [2.4, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
  },
  {
    // Sparks: a few short metal sparks spat ahead, arcing down.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.25, 0.45], speed: [0.3, 1.2], size: [0.04, 0.055], bursts: [{ time: T, count: 14 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [3.6, 0.5, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Grit: short dark wad and grit streaks dropping out ahead, skipping once.
    id: 'grit', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.5, 0.8], speed: [0.3, 1.0], size: [0.03, 0.045], bursts: [{ time: T + 0.01, count: 10 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [2.0, 1.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Core: the white-hot heart of the thump, squat, the brightest value, re-lit through the flash.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: 0.05, speed: 0, size: 0.38, bursts: stream(T, 0.025, 5, 1), shape: { type: 'point' }, space: 'local',
    velocity: [3, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
  {
    id: 'core_tail', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: 0.05, speed: 0, size: 0.2, bursts: stream(T + 0.13, 0.03, 4, 1), shape: { type: 'point' }, space: 'local',
    velocity: [2, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.9, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/grenade_launcher',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.25 },
    { name: 'dissipation', start: 0.25, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  // Smoke wisps: a soft blob warped and noise-eroded with a wide soft edge (no hard sprite edge); the noise picks a
  // lighter or darker smoke shade inside each wisp. The particle colour tints and fades it.
  materials: {
    wisp: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.1, scroll: [0.05, 0.12] },
      { node: 'noise', scale: 0.9, scroll: [0.04, 0.08], octaves: 3, seed: 41 },
      { node: 'ramp', input: 'mask', gradient: WISP_LIT },
      { node: 'soft', distance: 0.3 },
    ] },
    wisp_shade: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.0, scroll: [0.04, 0.1] },
      { node: 'noise', scale: 0.8, scroll: [0.04, 0.06], octaves: 3, seed: 43 },
      { node: 'ramp', input: 'mask', gradient: WISP_SHADE },
      { node: 'soft', distance: 0.3 },
    ] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.4] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.3], octaves: 2, seed: 9 },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.0], [0.5, 0.7], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 18, seconds: 0.12 }] },
});
