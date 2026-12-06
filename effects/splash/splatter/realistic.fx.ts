// splash/splatter, realistic (poison): a hit from the left bursts a gob of liquid into a directional spray. The burst
// is a generated clip (textures/flipbooks/k6lite/water_splash_r6_s802.png, a crown of separate droplets, kept white,
// its brightness mapped onto a muted sickly-green ramp) tipped over so its crown throws to the right; irregular
// droplets of mixed size and fine mist streak out the same way, arc down under gravity and die on the ground, where
// ragged splats (noise-eroded, uneven sizes, longer along the throw) spread in a fan and stay. A pale flash stretched
// along the throw for two frames at the contact point, and a thin sickly vapour that lifts off the splats and thins over
// two seconds. Elevated rig view. The burst sits 0.55 m over the anchor through an invisible carrier (a sub emitter is
// born where its carrier dies). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const SPLASH = { file: 'textures/flipbooks/k6lite/water_splash_r6_s802.png' } as const;
/** Burst brightness -> a restrained sickly green (never neon): dark edges, a muted body, pale highlights. */
const POISON_RAMP: Gradient = [
  { t: 0, color: '#1c240e', a: 1 },
  { t: 0.3, color: '#4a5f2c', a: 1 },
  { t: 0.7, color: '#9cb072', a: 1 },
  { t: 1, color: '#e8eecc', a: 1 },
];

/** Hit height, carrier time, the throw (to +x) and gravity. */
const Y = 0.55;
const A = 0.06;
const THROW: [number, number, number] = [3.2, 1.3, 0];
const G = 9.8;
/** Time for a drop on the mean throw to reach the ground, and how far it gets. */
const LAND = (THROW[1] + Math.sqrt(THROW[1] ** 2 + 2 * G * Y)) / G;
const REACH = THROW[0] * LAND;
const END = 2.6;

const P = { deep: '#34421e', body: '#5e7a38', mid: '#7f9656', light: '#c4d49c', glint: '#eef4d6', stain: '#4e6430', fume: '#6c7c4e' };

const GRADIENTS: Record<string, Gradient> = {
  carrier: g([[0, P.body, 0], [1, P.body, 0]]),
  splat_carrier: g([[0, P.body, 0], [1, P.body, 0]]),
  stain: g([[0, P.stain, 0], [0.03, P.stain, 0.7], [0.75, P.stain, 0.6], [1, P.stain, 0]]),
  splats: g([[0, P.body, 0], [0.04, P.body, 0.95], [0.5, P.stain, 0.85], [0.85, P.stain, 0.7], [1, P.stain, 0]]),
  splat_wet: g([[0, P.light, 0], [0.04, P.light, 0.55], [0.4, P.mid, 0.3], [1, P.mid, 0]]),
  vapour: g([[0, P.fume, 0], [0.25, P.fume, 0.3], [0.65, P.fume, 0.18], [1, P.fume, 0]]),
  burst: g([[0, '#ffffff', 1], [0.7, '#ffffff', 0.95], [1, '#ffffff', 0]]),
  drops: g([[0, P.light, 1], [0.25, P.mid, 1], [1, P.body, 0.9]]),
  mist: g([[0, P.light, 0.9], [0.5, P.mid, 0.6], [1, P.mid, 0]]),
  flash: g([[0, P.glint, 1], [0.5, P.light, 0.6], [1, P.light, 0]]),
};

const sub = { sub: true, phase: undefined, anchor: 'target' as const, loop: false, rate: 0 };
/** Ground layers run on the linger phase (it starts as the spray comes down). */
const hit = { phase: 'linger' as const, anchor: 'target' as const, loop: false, rate: 0 };
const L = A + 0.15;
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const hidden = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };

// Draw order: ground stain and splats under everything (-1); the flash on top (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Stain: the liquid that fell straight down under the hit, a ragged patch longer along the throw.
    id: 'stain', ...hit, maxParticles: 2, speed: 0, lifetime: END - A - 0.3, size: [0.55, 0.7], rotation: [0, 360],
    bursts: [{ time: A + 0.26 - L, count: 2 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.05, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  {
    // Splat carriers: invisible, thrown from the ground with the drops so they land where the drops do (same time and
    // reach, spread the same way); each leaves a splat where it lands.
    id: 'splat_carrier', anchor: 'target', phase: 'impact', loop: false, rate: 0, maxParticles: 12, speed: [0.3, 1.5], lifetime: 2,
    size: 0.01, bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [REACH / LAND, (G * LAND) / 2, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    subEmitters: deathOf('splats', 'splat_wet'), render: hidden,
  },
  {
    id: 'splats', ...sub, maxParticles: 12, speed: 0, lifetime: [END - 0.6, END - 0.4], size: [0.12, 0.32], rotation: [0, 360],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.04, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  {
    // A wet sheen on each fresh splat, drying off first.
    id: 'splat_wet', ...sub, maxParticles: 12, speed: 0, lifetime: [0.9, 1.3], size: [0.1, 0.2], rotation: [0, 360],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.06, 1], [1, 0.8]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  {
    // Vapour: a thin sickly haze lifting off the splats, thinning out over two seconds.
    id: 'vapour', ...hit, maxParticles: 8, speed: [0.05, 0.15], lifetime: [1.5, 2.0], size: [0.5, 0.8], rotation: [0, 360],
    bursts: [{ time: A + 0.3 - L, count: 3 }, { time: A + 0.5 - L, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    velocity: [0.35, 0.3, 0], sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour' },
  },
  // Carrier: invisible, it lifts the burst to the hit height.
  {
    id: 'carrier', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 1, speed: 0,
    lifetime: A, size: 0.01, velocity: [0, Y / A, 0], bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    subEmitters: deathOf('burst', 'drops', 'mist', 'flash'), render: hidden,
  },
  {
    // Burst: the generated crown of droplets, tipped over to throw to the right, carried a little along the throw.
    id: 'burst', ...sub, maxParticles: 1, speed: 0, lifetime: 0.6, size: 0.95, rotation: -62,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0.9, 0.1, 0], gravity: 1.5,
    sizeOverLifetime: [[0, 0.45], [0.2, 0.9], [1, 1.1]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 1, material: 'burst' },
  },
  {
    // Drops: irregular droplets of mixed size streaking out along the throw, arcing down and dying on the ground.
    id: 'drops', ...sub, maxParticles: 40, speed: [0.3, 1.7], lifetime: [0.9, 1.1], size: [0.03, 0.09],
    bursts: [{ time: 0, count: 32 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: THROW, gravity: G,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Mist: fine spray, faster and wider, thinning as it goes.
    id: 'mist', ...sub, maxParticles: 50, speed: [0.5, 2.4], lifetime: [0.4, 0.7], size: [0.012, 0.022],
    bursts: [{ time: 0, count: 40 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [THROW[0] * 1.25, THROW[1], 0], gravity: G,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a pale flash stretched along the throw at the contact point, two frames.
    id: 'flash', ...sub, maxParticles: 1, speed: 0, lifetime: 0.08, size: 0.22,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [5, 0.8, 0],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  },
];

export default defineEffect({
  id: 'splash/splatter',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: A },
    { name: 'impact', start: A, end: A + 0.15 },
    { name: 'linger', start: A + 0.15, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: GRADIENTS } },
  materials: {
    // The burst clip: its brightness picks the sickly-green ramp.
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: POISON_RAMP }, { node: 'soft', distance: 0.2 }] },
    // Splats: soft patches with a noise-broken, irregular edge.
    stain: { nodes: [
      { node: 'distortion', strength: 0.25, scale: 1.6, scroll: [0, 0] },
      { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 3, seed: 13 },
      { node: 'dissolve', from: 0.18, to: 0.4, edge: 0.12, edgeColor: P.deep },
    ] },
    // Vapour: soft and warped, thinning out by alpha.
    vapour: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADIENTS[e.id]! }) as Emitter),
});
