// muzzle/rocket, realistic (basic; fire and physical): the launch of a shoulder rocket tube, pointing at `to`. The hero
// is the BACKBLAST out of the rear of the tube (-X, tilted up so it stays in frame): a long exhaust jet, built as a short
// continuous stream of stretched flame petals (pale yellow at the core, orange only at the rim, alpha so it reads on
// white) around an additive white-hot core streak that is the brightest value, held into the second rendered frame by a
// thinner tail. Out of it a long, low smoke sheet trails back and spreads: soft noise-eroded wisps (no sprite edges)
// thrown back at two speeds and stretched along the blast, a darker shade layer sinking under a lighter top that rises,
// so it is lit from above; under it a low dust kick rolls back and settles. Fire throws burning propellant flecks back;
// physical throws metal sparks and short dark grit streaks; both arc down and skip. In front (+X), separate from the
// backblast: a small, short petal flash where the rocket leaves and a thin exhaust wisp that fades out smoothly.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));
/** `count` particles at each of `n` times `step` apart from `t0`: a short continuous jet. */
const stream = (t0: number, step: number, n: number, count: number) =>
  Array.from({ length: n }, (_, i) => ({ time: +(t0 + i * step).toFixed(3), count }));

/** Noise -> smoke shading inside each wisp (hue and fade from the particle colour over it). */
const WISP_LIT: Gradient = g([[0, '#6e6964', 1], [0.5, '#918b84', 1], [1, '#bcb6ad', 1]]);
const WISP_SHADE: Gradient = g([[0, '#45403b', 1], [0.5, '#5a544e', 1], [1, '#736d66', 1]]);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const tint = fire ? '#f4eee8' : '#f0e4d2';
  const hot = fire ? '#ffc890' : '#ffdcb0';
  const dust = fire ? '#e8e0d6' : '#e6d2b4';
  const petal = (k: number) => (fire
    ? g([[0, '#fde6a8', 1 * k], [0.3, '#f8c060', 1 * k], [0.65, '#ee8a2a', 0.85 * k], [1, '#a8501c', 0]])
    : g([[0, '#fff0c8', 1 * k], [0.3, '#f8d08a', 1 * k], [0.65, '#e0a050', 0.85 * k], [1, '#9a6a3a', 0]]));
  return {
    shade: g([[0, hot, 0], [0.05, tint, 0.78], [0.35, tint, 0.66], [0.7, tint, 0.36], [1, tint, 0]]),
    sheet_near: g([[0, hot, 0], [0.04, hot, 0.78], [0.15, tint, 0.72], [0.45, tint, 0.58], [0.8, tint, 0.26], [1, tint, 0]]),
    sheet_mid: g([[0, hot, 0], [0.04, hot, 0.75], [0.15, tint, 0.7], [0.45, tint, 0.55], [0.8, tint, 0.24], [1, tint, 0]]),
    shade_far: g([[0, hot, 0], [0.05, tint, 0.75], [0.35, tint, 0.62], [0.7, tint, 0.34], [1, tint, 0]]),
    sheet_up: g([[0, hot, 0], [0.05, hot, 0.72], [0.15, tint, 0.66], [0.45, tint, 0.5], [0.8, tint, 0.2], [1, tint, 0]]),
    sheet_far: g([[0, hot, 0], [0.05, hot, 0.7], [0.15, tint, 0.62], [0.45, tint, 0.44], [0.8, tint, 0.15], [1, tint, 0]]),
    dust: g([[0, dust, 0], [0.08, dust, 0.7], [0.4, dust, 0.5], [0.8, dust, 0.18], [1, dust, 0]]),
    exhaust: g([[0, tint, 0], [0.1, tint, 0.55], [0.45, tint, 0.32], [1, tint, 0]]),
    haze: g([[0, '#ffffff', 0], [0.12, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    jet: petal(1),
    jet_tail: petal(0.85),
    front: petal(1),
    core: g([[0, '#ffffff', 1], [0.4, p[4], 0.95], [1, p[3], 0]]),
    core_tail: g([[0, '#ffffff', 0.9], [0.5, p[4], 0.7], [1, p[3], 0]]),
    front_core: g([[0, '#ffffff', 1], [0.5, p[4], 0.8], [1, p[3], 0]]),
    embers: only(el, ['fire'], g([[0, p[4], 1], [0.15, p[3], 1], [0.45, p[2], 1], [0.75, '#9a2c0e', 1], [1, '#5a1a0a', 0]])),
    sparks: only(el, ['physical'], g([[0, '#fffaf0', 1], [0.12, p[3], 1], [0.35, '#d88a3a', 1], [0.65, '#9a5424', 1], [1, '#5a3a24', 0]])),
    grit: only(el, ['physical'], g([[0, '#6e5e50', 0], [0.1, '#6e5e50', 1], [0.8, '#4e4238', 1], [1, '#4e4238', 0]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X and the backblast is -X (tilted up by UP). */
const at = { anchor: 'source' as const, aim: true };
const UP = 0.45;
const back = (v: number, lift = 0): [number, number, number] => [-v, v * UP + lift, 0];
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** Ignition. */
const T = 0.01;

/** One band of the smoke sheet: soft eroded wisps thrown back-and-up at (vx, vy); bands at rising speeds line up into a
 * long diagonal sheet behind the tube. */
const sheet = (id: string, vx: number, vy: number, size: [number, number], n: number, life: [number, number], gravity: number,
  order: number, material = 'wisp'): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: n * 2,
  lifetime: life, speed: [0.05, 0.3], size, rotation: [-30, 30], bursts: stream(T + 0.01, 0.025, n, 2),
  shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [-vx, vy, 0], gravity, colorOverLifetime: [],
  noise: { strength: 0.04, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
  sizeOverLifetime: [[0, 0.35], [0.12, 0.85], [0.5, 1.25], [1, 1.55]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material, order },
});

// Draw order: shade and dust (-2) under the lit sheet (-1); exhaust and haze at 0; petals and grains at 1; the cores on
// top (2).
const emitters: Emitter[] = [
  sheet('shade', 0.21, 0.08, [0.6, 0.8], 5, [1.6, 1.85], -0.1, -2, 'wisp_shade'),
  sheet('shade_far', 0.39, 0.4, [0.45, 0.62], 4, [1.35, 1.55], -0.1, -2, 'wisp_shade'),
  {
    // Dust kick: low tan dust rolled back under the blast, spreading and settling.
    ...sheet('dust', 0.35, -0.25, [0.45, 0.65], 4, [1.1, 1.35], 0.1, -2, 'wisp_shade'),
    sizeOverLifetime: [[0, 0.3], [0.15, 0.9], [1, 1.7]],
  },
  sheet('sheet_near', 0.08, 0.18, [0.6, 0.8], 5, [1.65, 1.9], -0.2, -1),
  sheet('sheet_mid', 0.29, 0.38, [0.55, 0.75], 5, [1.5, 1.75], -0.2, -1),
  sheet('sheet_up', 0.35, 0.7, [0.45, 0.6], 4, [1.35, 1.55], -0.2, -1),
  sheet('sheet_far', 0.49, 0.35, [0.4, 0.55], 4, [1.15, 1.35], -0.15, -1),
  {
    // Exhaust: a thin wisp left in front by the departing rocket, fading out smoothly.
    id: 'exhaust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.7, 0.9], speed: [0.02, 0.1], size: [0.16, 0.22], rotation: [-30, 30],
    bursts: stream(T + 0.02, 0.02, 3, 2), shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: [2.2, 0.08, 0], gravity: -0.15, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.8]],
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp' },
  },
  {
    id: 'haze', phase: 'impact', ...at, ...once(T), space: 'world',
    lifetime: 0.6, size: 1.4, velocity: back(0.6, 0.1), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Backblast jet: a continuous stream of stretched flame petals shot back out of the tube, spread into a cone.
    id: 'jet', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 40,
    lifetime: [0.07, 0.1], speed: [0.5, 2.2], size: [0.32, 0.46], bursts: stream(T, 0.014, 11, 3),
    shape: { type: 'sphere', radius: 0.04 }, space: 'local', velocity: back(10), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.75]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
  },
  {
    // Jet tail: thinner petals that carry the blast into the second rendered frame and die out.
    id: 'jet_tail', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.05, 0.07], speed: [0.3, 1.2], size: [0.2, 0.28], bursts: stream(T + 0.16, 0.025, 6, 2),
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: back(7), colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
  },
  {
    // Fire: burning propellant flecks blown back, arcing down and skipping.
    id: 'embers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 44,
    lifetime: [0.3, 0.55], speed: [0.3, 1.1], size: [0.03, 0.05],
    bursts: [{ time: T, count: 20 }, { time: T + 0.03, count: 14 }, { time: T + 0.07, count: 8 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: back(1.9, 0.6), gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.55]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Physical: metal sparks blown back out of the tube.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 40,
    lifetime: [0.22, 0.45], speed: [0.3, 1.1], size: [0.04, 0.056],
    bursts: [{ time: T, count: 22 }, { time: T + 0.03, count: 14 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: back(2.2, 0.5), gravity: 6.5,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Physical: short dark grit streaks blown back, arcing down, skipping once.
    id: 'grit', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.5, 0.8], speed: [0.3, 1.0], size: [0.03, 0.045], bursts: [{ time: T + 0.01, count: 12 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: back(0.9, 1.1), gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Front: a few short petals where the rocket leaves the tube, two frames.
    id: 'front', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.05, 0.07], speed: [0.3, 1.0], size: [0.16, 0.22], bursts: stream(T + 0.01, 0.02, 4, 2),
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
  },
  {
    id: 'front_core', phase: 'impact', ...at, ...once(T + 0.02), space: 'local',
    lifetime: 0.07, size: 0.12, velocity: [4, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 2 },
  },
  {
    // Core: the white-hot streak down the middle of the backblast, the brightest value, re-lit through the jet.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: 0.05, speed: 0, size: 0.22, bursts: stream(T, 0.02, 8, 1), shape: { type: 'point' }, space: 'local',
    velocity: back(8), colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
  {
    id: 'core_tail', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: 0.05, speed: 0, size: 0.14, bursts: stream(T + 0.17, 0.03, 5, 1), shape: { type: 'point' }, space: 'local',
    velocity: back(6), colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 2.0, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/rocket',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'dissipation', start: 0.3, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  // Smoke wisps: a soft blob warped and noise-eroded with a wide soft edge (no hard sprite edge); the noise picks a
  // lighter or darker smoke shade inside each wisp. The particle colour tints and fades it.
  materials: {
    wisp: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.1, scroll: [0.05, 0.12] },
      { node: 'noise', scale: 0.9, scroll: [0.04, 0.08], octaves: 3, seed: 31 },
      { node: 'ramp', input: 'mask', gradient: WISP_LIT },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.6, edgeColor: '#9c968e' },
      { node: 'soft', distance: 0.3 },
    ] },
    wisp_shade: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.0, scroll: [0.04, 0.1] },
      { node: 'noise', scale: 0.8, scroll: [0.04, 0.06], octaves: 3, seed: 33 },
      { node: 'ramp', input: 'mask', gradient: WISP_SHADE },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.6, edgeColor: '#5a544e' },
      { node: 'soft', distance: 0.3 },
    ] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.4] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.3], octaves: 2, seed: 9 },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.01, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'blast', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.6], [0.5, 0.9], [1, 0]], range: 1.6 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.14 }] },
});
