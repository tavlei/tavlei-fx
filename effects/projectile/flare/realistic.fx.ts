// projectile/flare, realistic (damage; fire): a magnesium flare struck at `from`, lobbed on a high arc, flaring up as it
// reaches `to` and burning there, hanging in the air, before it gutters out. Anticipation: the flare is struck: a hot
// spit of sparks and a first white flare-up at the hand. Travel: a blinding white-hot core that flickers in size every
// step (over a warm pale-yellow body and a burnt orange rim, so it has an edge on a light ground), a soft warm glow round it, sputtering sparks
// thrown off in all directions that arc down, burning magnesium drips falling under it, and a thick smoke trail left
// hanging on the arc: lit pale grey near the flare, darker and greyer as it ages, swelling, drifting downwind and rising,
// fading smoothly over two seconds. A point light rides the flare and lights the ground below. Impact (its own: it flares
// up, no fireball): a ragged white flash and a dense spray of sparks out of the flare. Hold: the flare burns on over the
// target, flickering and sputtering, dripping, smoke pouring up off it and drifting, the ground below lit and pulsing.
// Linger: the core shrinks and gutters out, the light dies, and the smoke hangs, drifts and thins out last. No rings,
// no discs. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

const STRIKE = 0.14;
const ARRIVE = 1.2;
const T_HOLD = 1.35;
const T_LINGER = 2.4;
const END = 3.3;

const look = (p: Palette): Record<string, Gradient> => {
  // Smoke: lit pale grey where it leaves the flare, then a darker, neutral grey; never brighter than the core.
  const smoke = g([[0, '#a8a29a', 0], [0.06, '#948e86', 0.55], [0.3, '#7a7570', 0.45], [0.7, '#6a6662', 0.28], [1, '#666260', 0]]);
  // Sparks: white-hot at birth, cooling through yellow and orange to a dull red that still shows on a light ground.
  const spark = g([[0, '#ffffff', 1], [0.12, '#fff2c8', 1], [0.35, '#ffb23a', 1], [0.7, '#c8501a', 0.95], [1, '#7a2810', 0]]);
  const drip = g([[0, '#ffffff', 1], [0.2, p[4], 1], [0.6, p[3], 1], [1, '#b04818', 0]]);
  const core = g([[0, '#ffffff', 1], [1, '#ffffff', 1]]);
  const body = g([[0, '#ffd27a', 0.9], [1, '#ffd27a', 0.9]]);
  // A burnt orange-brown rim round the burning star: its edge on a light ground (hidden under the glow on dark).
  const rim = g([[0, '#b8561c', 0.6], [1, '#b8561c', 0.6]]);
  const halo = g([[0, '#fff0c8', 0.5], [1, '#fff0c8', 0.5]]);
  return {
    trail_smoke: smoke,
    hold_smoke: smoke,
    strike_sparks: spark,
    sputter: spark,
    hold_sputter: spark,
    drips: drip,
    hold_drips: drip,
    flare_sparks: spark,
    body,
    hold_body: body,
    rim,
    hold_rim: rim,
    halo,
    hold_halo: halo,
    core,
    hold_core: core,
    strike_flash: g([[0, '#ffffff', 1], [0.5, p[4], 0.8], [1, p[3], 0]]),
    flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    gutter: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [0.8, p[3], 0.6], [1, p[2], 0]]),
    gutter_body: g([[0, '#ffd27a', 0.85], [0.6, '#f0a040', 0.7], [1, '#a04018', 0]]),
  };
};

const L = look(RAMPS.fire);
const ELEMENTS = { fire: L };

/** Re-spawned every step on the flare (sizes re-rolled each step: the core flickers). */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
/** The same, burning on over the target through the hold. */
const burn = { ...ride, phase: 'hold' as const, anchor: 'target' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** Sputtering sparks thrown off the flare in every direction, arcing down. */
const sputter = (id: string, phase: 'travel' | 'hold', anchor: 'projectile' | 'target', rate: number): Emitter => ({
  id, phase, anchor, loop: true, rate, bursts: [], maxParticles: 120,
  lifetime: [0.15, 0.4], speed: [0.6, 2.2], size: [0.016, 0.028], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
  velocity: [0, 0.4, 0], gravity: 5, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
});
/** Burning magnesium drips falling off the flare. */
const drips = (id: string, phase: 'travel' | 'hold', anchor: 'projectile' | 'target', rate: number): Emitter => ({
  id, phase, anchor, loop: true, rate, bursts: [], maxParticles: 40,
  lifetime: [0.35, 0.6], speed: [0.05, 0.3], size: [0.022, 0.034], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
  gravity: 7, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.6]],
  collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.6 },
  render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
});
/** Thick smoke left hanging in the air: swelling, rising, drifting downwind, thinning slowly. */
const smoke = (id: string, phase: 'travel' | 'hold', anchor: 'projectile' | 'target', rate: number, life: [number, number], drift: [number, number, number]): Emitter => ({
  id, phase, anchor, loop: true, rate, bursts: [], maxParticles: 300,
  lifetime: life, speed: [0.02, 0.1], size: [0.13, 0.22], shape: { type: 'sphere', radius: 0.04 },
  space: 'world', velocity: drift, noise: { strength: 0.1, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.5], [0.2, 1.3], [1, 3.2]],
  render: { mode: drift[1] > 0.5 ? 'billboard' : 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
});

const emitters: Emitter[] = [
  // ---- residue first: smoke under everything ----
  smoke('trail_smoke', 'travel', 'projectile', 100, [1.8, 2.1], [0.18, 0.22, 0]),
  smoke('hold_smoke', 'hold', 'target', 90, [0.7, 0.9], [0.3, 0.75, 0]),
  // ---- sparks and drips ----
  {
    // The strike: a hot spit of sparks off the hand.
    id: 'strike_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0.03, count: 22 }], maxParticles: 24,
    lifetime: [0.15, 0.3], speed: [1, 2.6], size: [0.016, 0.026], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: [0.6, 1.2, 0], gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
  },
  sputter('sputter', 'travel', 'projectile', 150),
  sputter('hold_sputter', 'hold', 'target', 130),
  drips('drips', 'travel', 'projectile', 30),
  drips('hold_drips', 'hold', 'target', 22),
  {
    // The flare-up as it reaches the target: a dense spray out of the flare, uneven, arcing down.
    id: 'flare_sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 40 }, { time: 0.05, count: 20 }], maxParticles: 64,
    lifetime: [0.3, 0.65], speed: [0.4, 2.2], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [0.7, 1.7, 0.2], gravity: 7, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.4 },
  },
  // ---- the flare: warm body (reads on light ground), soft glow, white-hot flickering core ----
  { id: 'body', ...ride, size: [0.13, 0.17], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'hold_body', ...burn, size: [0.15, 0.2], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'halo', ...ride, size: [0.42, 0.55], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: 1 } },
  { id: 'hold_halo', ...burn, size: [0.48, 0.64], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'glow', order: 1 } },
  { id: 'rim', ...ride, size: [0.17, 0.21], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'glow', order: 2 } },
  { id: 'hold_rim', ...burn, size: [0.19, 0.24], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'glow', order: 2 } },
  { id: 'core', ...ride, size: [0.1, 0.17], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 } },
  { id: 'hold_core', ...burn, size: [0.12, 0.2], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 } },
  {
    // Linger: the core shrinks and gutters out.
    id: 'gutter', phase: 'linger', anchor: 'target', ...one(0), lifetime: 0.4, size: 0.18, shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.3, 0.7], [0.5, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
  {
    id: 'gutter_body', phase: 'linger', anchor: 'target', ...one(0), lifetime: 0.4, size: 0.18, shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- flashes ----
  {
    id: 'strike_flash', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: [0.1, 0.3], maxParticles: 3, bursts: [{ time: 0.04, count: 2 }],
    lifetime: [0.08, 0.1], size: [0.14, 0.2], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'world', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, material: 'flash', order: 2 },
  },
  {
    // The flare-up: a ragged white flash out of the flare, one to two frames.
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: [0.2, 0.6], maxParticles: 4, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.08, 0.12], size: [0.22, 0.36], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'flash', order: 2 },
  },
];

// Ground light: the flare lights the ground under it, flickering (intensity curves are art, not measured).
const FLICKER: [number, number][] = [[0, 1.5], [0.1, 1.25], [0.2, 1.6], [0.3, 1.35], [0.4, 1.55], [0.5, 1.2], [0.6, 1.6], [0.7, 1.3], [0.8, 1.5], [0.9, 1.25], [1, 1.5]];

export default defineEffect({
  id: 'projectile/flare',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: STRIKE },
    { name: 'travel', start: STRIKE, end: ARRIVE },
    { name: 'impact', start: ARRIVE, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'arc', height: 1.1 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.26, scale: 1.1, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.9, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0.05, to: 0.4, edge: 0.3, edgeColor: '#5a5654' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Glow: lightly warped so it is never a clean disc.
    glow: { nodes: [{ node: 'distortion', strength: 0.12, scale: 1.2, scroll: [0.3, 0.4] }, { node: 'soft', distance: 0.3 }] },
    // Ragged flash.
    flash: { nodes: [{ node: 'distortion', strength: 0.18, scale: 1.1, scroll: [0, 0] }, { node: 'soft', distance: 0.2 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'strike', anchor: 'source', phase: 'anticipation', color: '#fff0d8', intensity: [[0, 0], [0.4, 1.2], [1, 0.8]], range: 1.4 },
    { id: 'flare', anchor: 'projectile', phase: 'travel', color: '#fff0d8', intensity: FLICKER, range: 2.4 },
    { id: 'flare_up', anchor: 'target', phase: 'impact', color: '#fff4e0', intensity: [[0, 2.6], [0.5, 1.9], [1, 1.5]], range: 2.6 },
    { id: 'burn', anchor: 'target', phase: 'hold', color: '#fff0d8', intensity: FLICKER, range: 2.4 },
    { id: 'gutter', anchor: 'target', phase: 'linger', color: '#ffd8a0', intensity: [[0, 1.4], [0.15, 0.6], [0.3, 0.9], [0.6, 0], [1, 0]], range: 2.0 },
  ],
});
