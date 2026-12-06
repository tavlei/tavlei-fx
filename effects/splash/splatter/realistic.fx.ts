// splash/splatter, realistic (poison): a hit from the left bursts a gob of liquid into a directional spray. No card:
// the gob tears into a few thick sheets stretched along the throw that erode into droplets as they fly (noise-eaten
// edges), irregular droplets of mixed size and a fine green mist streak out the same way, arc down under gravity and
// die on the ground. Where they land: teardrop streaks pointing away from the hit, big and close near it, small and far
// out at the edge, and one larger irregular pool under the hit. A thin sickly vapour lifts off and thins over two
// seconds. The spray is at its fullest a beat after the contact, not on it. Elevated rig view. The spray starts 0.55 m
// over the anchor through an invisible carrier (a sub emitter is born where its carrier dies). Numbers are art, tuned
// by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** Hit height, carrier time, the throw (to +x) and gravity. */
const Y = 0.55;
const A = 0.06;
const THROW: [number, number, number] = [2.8, 2.0, 0];
const G = 9.8;
/** Time for a drop on the mean throw to reach the ground, and how far it gets. */
const LAND = (THROW[1] + Math.sqrt(THROW[1] ** 2 + 2 * G * Y)) / G;
const REACH = THROW[0] * LAND;
const END = 2.6;

const P = { deep: '#34421e', body: '#5e7a38', mid: '#7f9656', light: '#c4d49c', glint: '#eef4d6', stain: '#4a6a1c', fume: '#627f38' };

const GRADIENTS: Record<string, Gradient> = {
  carrier: g([[0, P.body, 0], [1, P.body, 0]]),
  near_carrier: g([[0, P.body, 0], [1, P.body, 0]]),
  far_carrier: g([[0, P.body, 0], [1, P.body, 0]]),
  stain: g([[0, P.stain, 0], [0.03, P.stain, 0.95], [0.75, P.stain, 0.85], [1, P.stain, 0]]),
  pool_wet: g([[0, P.body, 0], [0.03, P.body, 0.45], [0.4, P.body, 0.25], [1, P.body, 0]]),
  near_splat: g([[0, P.body, 0], [0.04, P.body, 0.95], [0.5, P.stain, 0.85], [0.85, P.stain, 0.75], [1, P.stain, 0]]),
  far_splat: g([[0, P.body, 0], [0.04, P.body, 0.95], [0.5, P.stain, 0.85], [0.85, P.stain, 0.75], [1, P.stain, 0]]),
  vapour: g([[0, P.fume, 0], [0.25, P.fume, 0.18], [0.65, P.fume, 0.1], [1, P.fume, 0]]),
  // Sheets fade in over the first frames: the spray peaks a beat after the contact, not on it.
  sheet: g([[0, P.body, 0.3], [0.2, P.mid, 0.95], [0.6, P.body, 0.9], [1, P.deep, 0]]),
  drops: g([[0, P.mid, 0.6], [0.2, P.mid, 1], [1, P.body, 0.9]]),
  mist: g([[0, P.mid, 0.25], [0.3, P.body, 0.45], [1, P.body, 0]]),
};

const sub = { sub: true, phase: undefined, anchor: 'target' as const, loop: false, rate: 0 };
/** Ground layers run on the linger phase (it starts as the spray comes down). */
const hit = { phase: 'linger' as const, anchor: 'target' as const, loop: false, rate: 0 };
const L = A + 0.15;
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const hidden = { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 };

// Draw order: the vapour first (-2) so the ground decals never cut holes in it, then the pool and splats (-1).
/** An invisible splat carrier on the mean throw scaled by `reach`. */
const splatCarrier = (id: string, reach: number, speed: [number, number], n: number, splatId: string): Omit<Emitter, 'colorOverLifetime'> => ({
  id, anchor: 'target', phase: 'impact', loop: false, rate: 0, maxParticles: n + 2, speed, lifetime: 2,
  size: 0.01, bursts: [{ time: 0, count: n }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
  velocity: [(reach * REACH) / LAND, (G * LAND) / 2, 0], gravity: G,
  collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
  subEmitters: deathOf(splatId), render: hidden,
});
/** A teardrop streak on the ground: a tapered mask, head away from the hit, frayed by the stain material. */
const splat = (id: string, size: [number, number], n: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id, ...sub, maxParticles: n + 2, speed: 0, lifetime: [END - 0.6, END - 0.4], size, rotation: [-22, 22],
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  sizeOverLifetime: [[0, 0.4], [0.04, 1], [1, 1.03]],
  render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
});

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Pool: the bulk of the gob fell straight down under the hit, one larger ragged pool.
    id: 'stain', ...hit, maxParticles: 1, speed: 0, lifetime: END - A - 0.3, size: 1.0, rotation: [0, 360],
    bursts: [{ time: A + 0.22 - L, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.06, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  {
    // A wet sheen on the fresh pool, drying off first.
    id: 'pool_wet', ...hit, maxParticles: 1, speed: 0, lifetime: 1.2, size: 0.45, rotation: [0, 360],
    bursts: [{ time: A + 0.22 - L, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.06, 1], [1, 0.85]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  // Splat carriers: invisible, thrown from the ground with the drops so they land where the drops do; each leaves a
  // teardrop streak where it lands. Near ones are slow and leave big streaks, far ones are fast and leave small ones.
  splatCarrier('near_carrier', 0.55, [0.2, 0.8], 7, 'near_splat'),
  splatCarrier('far_carrier', 0.85, [0.3, 1.0], 9, 'far_splat'),
  splat('near_splat', [0.3, 0.44], 7),
  splat('far_splat', [0.13, 0.22], 9),
  {
    // Vapour: a thin sickly haze lifting off the splats, thinning out over two seconds.
    id: 'vapour', ...hit, maxParticles: 8, speed: [0.05, 0.15], lifetime: [1.5, 2.0], size: [0.4, 0.6], rotation: [0, 360],
    bursts: [{ time: A + 0.3 - L, count: 3 }, { time: A + 0.5 - L, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    velocity: [0.35, 0.3, 0], sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -2 },
  },
  // Carrier: invisible, it lifts the burst to the hit height.
  {
    id: 'carrier', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 1, speed: 0,
    lifetime: A, size: 0.01, velocity: [0, Y / A, 0], bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    subEmitters: deathOf('sheet', 'drops', 'mist'), render: hidden,
  },
  {
    // Sheets: the gob tears into a few thick sheets stretched along the throw; their edges are eaten away into droplets
    // as they fly.
    id: 'sheet', ...sub, maxParticles: 6, speed: [0.2, 0.9], lifetime: [0.42, 0.56], size: [0.1, 0.16],
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [2.6, 1.0, 0], gravity: G * 0.6,
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'sheet' },
  },
  {
    // Drops: irregular droplets of mixed size streaking out along the throw, arcing down and dying on the ground.
    id: 'drops', ...sub, maxParticles: 40, speed: [0.3, 1.4], lifetime: [0.9, 1.1], size: [0.03, 0.09],
    bursts: [{ time: 0, count: 32 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [THROW[0] * 0.85, THROW[1], 0], gravity: G,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Mist: fine spray, faster and wider, thinning as it goes.
    id: 'mist', ...sub, maxParticles: 50, speed: [0.5, 1.8], lifetime: [0.4, 0.7], size: [0.012, 0.022],
    bursts: [{ time: 0, count: 40 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [THROW[0] * 0.95, THROW[1], 0], gravity: G,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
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
    // Sheets: warped, edges eaten away more and more over the flight.
    sheet: { nodes: [
      { node: 'distortion', strength: 0.15, scale: 1.2, scroll: [0, 0] },
      { node: 'noise', scale: 0.6, scroll: [0, 0], octaves: 1, seed: 21 },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.2, edgeColor: P.deep },
    ] },
    // Splats: soft patches with a noise-broken, irregular edge.
    stain: { nodes: [
      { node: 'distortion', strength: 0.25, scale: 1.6, scroll: [0, 0] },
      { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 3, seed: 13 },
      { node: 'dissolve', from: 0.12, to: 0.3, edge: 0.12, edgeColor: P.deep },
    ] },
    // Vapour: soft and warped, thinning out by alpha.
    vapour: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADIENTS[e.id]! }) as Emitter),
});
