// muzzle/musket, realistic (basic; fire and physical): a black-powder musket shot at the barrel, pointing at `to`.
// The priming pan spits a small wisp up over the lock at 0; a beat later the main charge goes. The flash is a JET, not a
// ball: for ~0.15 s a stream of short warm-orange flame petals (alpha, saturated mid-value so it reads on white) shoots
// out along the bore over an additive white-hot core streak that is the brightest value; a thinner, dimmer tail of
// petals carries it into the second rendered frame as a smaller, cooler, broken remnant. Then the hero: a big, dense
// powder-smoke jet of smoke plume puffs (a rolling clip, no noise lines) thrown forward at three speeds and sizes; a
// darker base layer sinks a little under a lighter top layer that rises, so it is lit from above and keeps its edge on
// light ground, and small torn wisps are flung up off its top and drift apart. Burning
// powder grains sparkle in the young cloud (fire) or fine grit streaks fall out of it (physical); a dense forward spray
// of hot streaks (fire: embers; physical: metal sparks) arcs down and skips. No rings, no discs, no meshes.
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

/** Procedural smoke plume flipbook (textures/procedural/smoke_plume.png, white): the clip's
 * brightness picks a smoke shade, a lighter ramp for the rising top, a darker one for the sinking base. No noise lines. */
const PUFF = { file: 'textures/procedural/smoke_plume.png' } as const;
const TOP_RAMP: Gradient = g([[0, '#7a726a', 1], [0.5, '#9a928a', 1], [1, '#bcb5ac', 1]]);
const BASE_RAMP: Gradient = g([[0, '#4a443e', 1], [0.5, '#555049', 1], [1, '#686159', 1]]);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const tint = fire ? '#f6f0e8' : '#f2eadc';
  const hot = fire ? '#ffcc90' : '#ffe0b8';
  // Flame petals: saturated warm orange-yellow body, alpha 1, cooling to dull orange.
  const petal = fire
    ? g([[0, '#f8c060', 1], [0.35, '#f0a038', 1], [0.7, '#e07a24', 0.85], [1, '#a8501c', 0]])
    : g([[0, '#fad080', 1], [0.35, '#f2ae50', 1], [0.7, '#d88a3a', 0.85], [1, '#9a6a3a', 0]]);
  return {
    shade: g([[0, hot, 0], [0.04, tint, 0.78], [0.35, tint, 0.78], [0.75, tint, 0.6], [1, tint, 0]]),
    shade_far: g([[0, hot, 0], [0.05, tint, 0.7], [0.35, tint, 0.7], [0.75, tint, 0.5], [1, tint, 0]]),
    jet_near: g([[0, hot, 0], [0.04, hot, 0.72], [0.14, tint, 0.66], [0.45, tint, 0.6], [0.8, tint, 0.42], [1, tint, 0]]),
    jet_mid: g([[0, hot, 0], [0.04, hot, 0.68], [0.14, tint, 0.62], [0.45, tint, 0.56], [0.8, tint, 0.38], [1, tint, 0]]),
    jet_far: g([[0, hot, 0], [0.05, tint, 0.6], [0.45, tint, 0.5], [0.8, tint, 0.32], [1, tint, 0]]),
    tear: g([[0, tint, 0], [0.1, tint, 0.55], [0.45, tint, 0.35], [1, tint, 0]]),
    pan: g([[0, hot, 0], [0.08, tint, 0.6], [0.5, tint, 0.35], [1, tint, 0]]),
    haze: g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    petals: petal,
    // The remnant: cooler, deeper orange, thinner.
    petals_tail: g([[0, '#f09040', 0.85], [0.4, '#d86a24', 0.75], [1, '#8a3a18', 0]]),
    core: g([[0, '#ffffff', 1], [0.4, p[4], 0.95], [1, p[3], 0]]),
    core_tail: g([[0, p[3], 0.8], [0.5, p[2], 0.6], [1, p[2], 0]]),
    embers: only(el, ['fire'], g([[0, p[4], 1], [0.15, p[3], 1], [0.45, p[2], 1], [0.75, '#9a2c0e', 1], [1, '#5a1a0a', 0]])),
    grains: only(el, ['fire'], g([[0, p[4], 0], [0.1, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8], [1, '#7a2a10', 0]])),
    sparks: only(el, ['physical'], g([[0, '#fffaf0', 1], [0.12, p[3], 1], [0.35, '#d88a3a', 1], [0.65, '#9a5424', 1], [1, '#5a3a24', 0]])),
    grit: only(el, ['physical'], g([[0, '#6e5e50', 0], [0.1, '#6e5e50', 1], [0.8, '#4e4238', 1], [1, '#4e4238', 0]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** The shot: the priming pan flashes at 0, the main charge goes off a beat later (flintlock hang-fire). */
const T = 0.03;

/** One band of smoke puffs pushed out at (vx, vy): played from the clip's swelling frames, so they roll and fray. */
const puff = (id: string, vx: number, vy: number, size: [number, number], n: number, life: [number, number], gravity: number,
  order: number, material = 'smoke_top', spread: [number, number] = [0.05, 0.3]): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: n * 2,
  lifetime: life, speed: spread, size, rotation: [-25, 25], bursts: stream(T + 0.005, 0.025, n, 2),
  shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [vx, vy, 0], gravity, colorOverLifetime: [],
  noise: { strength: 0.08, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
  sizeOverLifetime: [[0, 0.4], [0.15, 0.85], [0.5, 1.15], [1, 1.4]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', startFrame: [16, 24] },
  render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material, order },
});

// Draw order: the shade (-2) under the lit jet (-1); pan wisp and haze at 0; petals, embers and grains at 1; the white
// core on top (2).
const emitters: Emitter[] = [
  // Base: the darker underside of the jet, low, sinking a little.
  puff('shade', 0.6, -0.03, [1.62, 1.96], 5, [1.8, 2.05], 0.03, -2, 'smoke_base'),
  puff('shade_far', 1.15, -0.02, [1.15, 1.42], 4, [1.5, 1.75], 0.03, -2, 'smoke_base'),
  // Lit top: near (slow, fat), mid and far (fast, small) puffs over the base, rising.
  puff('jet_near', 0.5, 0.22, [1.49, 1.89], 5, [1.9, 2.15], -0.14, -1),
  puff('jet_mid', 0.95, 0.24, [1.08, 1.42], 5, [1.7, 1.95], -0.15, -1),
  puff('jet_far', 1.4, 0.16, [0.68, 0.94], 4, [1.4, 1.6], -0.12, -1),
  // Torn wisps: small puffs flung up off the top of the jet, drifting up and apart.
  { ...puff('tear', 0.8, 0.45, [0.54, 0.74], 4, [1.1, 1.35], -0.15, -1, 'smoke_top', [0.2, 0.6]), maxParticles: 8,
    noise: { strength: 0.3, frequency: 0.6, scrollSpeed: 0.4, octaves: 2 } },
  {
    // Priming pan: a small wisp spat up out of the lock behind the mouth, before the shot.
    id: 'pan', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [1.1, 1.3], speed: [0.05, 0.15], size: [0.68, 0.88], rotation: [-30, 30],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.04 }, space: 'local',
    velocity: [-0.3, 0.6, 0], gravity: -0.1, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.7]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', startFrame: [16, 24] },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'smoke_top' },
  },
  {
    id: 'haze', phase: 'impact', ...at, ...once(T), space: 'world',
    lifetime: 0.6, size: 1.0, velocity: [0.5, 0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Flame petals: a short continuous jet of stretched warm petals shot along the bore, varied in size and spread, so
    // the flash is a ragged forward cone, never a disc.
    id: 'petals', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 24,
    lifetime: [0.07, 0.1], speed: [0.4, 1.8], size: [0.3, 0.42], bursts: stream(T, 0.015, 10, 2),
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [11, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
  },
  {
    // Petal tail: thinner, dimmer petals that carry the flash into the second rendered frame and die out.
    id: 'petals_tail', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.04, 0.06], speed: [0.6, 2.2], size: [0.12, 0.2], bursts: stream(T + 0.15, 0.03, 6, 1),
    shape: { type: 'sphere', radius: 0.06 }, space: 'local', velocity: [4, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flame', order: 1 },
  },
  {
    // Fire: burning powder grains thrown forward, a dense spray of mixed lengths, arcing down and skipping.
    id: 'embers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 48,
    lifetime: [0.35, 0.8], speed: [0.3, 1.3], size: [0.03, 0.05],
    bursts: [{ time: T, count: 20 }, { time: T + 0.03, count: 14 }, { time: T + 0.08, count: 10 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [3.6, 0.7, 0], gravity: 5.5,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.55]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Fire: grains still burning inside the young cloud, drifting with it and winking out.
    id: 'grains', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 26,
    lifetime: [0.4, 0.9], speed: [0.2, 0.8], size: [0.025, 0.04], bursts: stream(T + 0.02, 0.03, 6, 4),
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [1.5, 0.15, 0], gravity: 1.2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Physical: a dense jet of metal sparks from the ball scraping the bore.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 44,
    lifetime: [0.25, 0.55], speed: [0.3, 1.4], size: [0.04, 0.056],
    bursts: [{ time: T, count: 22 }, { time: T + 0.03, count: 14 }, { time: T + 0.07, count: 8 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [5.0, 0.5, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Physical: fine grit and wad shreds falling out of the young cloud as short dark streaks, skipping once.
    id: 'grit', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.6, 0.9], speed: [0.3, 1.0], size: [0.03, 0.045], bursts: [{ time: T + 0.01, count: 10 }, { time: T + 0.06, count: 6 }],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [2.4, 1.2, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Core: the white-hot streak at the mouth, the brightest value, re-lit through the first jet frames.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: 0.05, speed: 0, size: 0.2, bursts: stream(T, 0.025, 6, 1), shape: { type: 'point' }, space: 'local',
    velocity: [6, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
  {
    // Core tail: a smaller hot point that keeps the mouth glowing into the second rendered frame.
    id: 'core_tail', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: 0.04, speed: 0, size: 0.07, bursts: stream(T + 0.17, 0.03, 5, 1), shape: { type: 'point' }, space: 'local',
    velocity: [3, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.3, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/musket',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.3,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'dissipation', start: 0.3, end: 2.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  // Smoke: the plume flipbook, its brightness mapped onto a lit-top or a shaded-base smoke ramp, depth-faded.
  materials: {
    smoke_top: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: TOP_RAMP }, { node: 'soft', distance: 0.3 }] },
    smoke_base: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BASE_RAMP }, { node: 'soft', distance: 0.3 }] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.4] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.3], octaves: 2, seed: 9 },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.2], [0.5, 0.8], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.022, frequency: 20, seconds: 0.12 }] },
});
