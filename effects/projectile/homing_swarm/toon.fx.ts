// projectile/homing_swarm, toon: a fan of five small darts thrown from `from` that curve out and home in on `to`
// (damage intensity). Anticipation: an outlined orb swells at the hand while motes rush into it, then pops as the
// darts leave. Travel: each dart is an outlined hot head with a short three-band ribbon tail (dark outline, saturated
// body, near-white tip by the head). The darts ride the projectile in its own frame: each is thrown off the flight
// line (two above, two below, one high) and pulled back onto it, so the five curves fan out and close in on the target
// whatever its distance; their ribbons record the world path, so the weave shows. The later darts are still off the
// line when the head arrives and dive in from above and below one after another. Impact (its own: a staccato, no
// ring): each dart lands with a small outlined six-ray spark and three short sparks; after the last one a banded bloom
// (outline, body, hot heart) pops and fragments of it fly out. Linger: fire leaves warm-grey puffs rising and embers
// falling; arcane leaves twinkling four-point sparkles and dim violet puffs. One look, recoloured per element.
// Light-background read: every shape is alpha with the ramp's darkest stop as its outline band; the only additive layer
// is a small glow in the charge orb. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { reachSteps, STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
};
/** Fire's outro smoke: warm greys, below the flame in value and saturation. */
const ASH = ['#6a5a52', '#4a3e38'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

// Timeline (seconds).
const ANTIC = 0.14;
const TRAVEL = 0.44; // the last dart lands at FLIGHT + its launch time
const IMPACT_END = 0.82;
const DURATION = 1.25;

/** Rig throw (spec/render-rig.json from -> to): the darts fly world-space arcs sized to it. */
const THROW = 2;
/** Flight time of each dart (s). */
const FLIGHT = 0.42;
/**
 * The darts: `h` is the peak offset off the straight line to `to` (m, + above), `at` the launch time into the travel
 * phase (s), `s` a size factor. Launched one after another, they land one after another.
 */
const DARTS = [
  { h: 0.55, at: 0, s: 1 },
  { h: -0.42, at: 0.025, s: 0.9 },
  { h: 0.85, at: 0.05, s: 1.05 },
  { h: -0.6, at: 0.075, s: 0.95 },
  { h: 0.3, at: 0.1, s: 0.9 },
] as const;

/**
 * Velocity and pull for a dart that peaks `h` off the line and lands on `to` after `life` s. The runtimes step
 * semi-implicit Euler at STEP and a particle dies before its last step moves it (spec/src/bands.ts), so after
 * n = reachSteps(life) steps y = dt (n vy - g dt n (n + 1) / 2): zero for vy = g dt (n + 1) / 2.
 */
function throwOf(h: number, life: number): { v: [number, number, number]; g: number } {
  const n = reachSteps(life);
  const T = n * STEP;
  const g = (8 * h) / (T * T);
  return { v: [THROW / T, (g * STEP * (n + 1)) / 2, 0], g };
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const out: Record<string, Gradient> = {
    glow: bandsAt([[0, p[2], 0.05], [0.7, p[2], 0.02]]),
    // Linger puffs: fire leaves warm grey smoke, arcane a dim violet haze; both thin out.
    puffs: fire
      ? bandsAt([[0, ASH[0], 0.75], [0.45, ASH[1], 0.6], [0.8, ASH[1], 0.3]])
      : bandsAt([[0, p[2], 0.6], [0.45, p[1], 0.5], [0.8, p[1], 0.25]]),
    motes: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    charge_outline: bandsAt([[0, p[0], 1]]),
    charge: bandsAt([[0, p[2], 1], [0.55, p[3], 1]]),
    charge_hot: bandsAt([[0, p[4], 1]]),
    hit_back: bandsAt([[0, p[0], 1]]),
    hit: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    hit_sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    bloom_outline: bandsAt([[0, p[0], 1], [0.8, p[0], 0.8]]),
    bloom: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]),
    bloom_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    shards: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    fl_embers: only(el, ['fire'], bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]])),
    fl_sparkles: only(el, ['arcane'], bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1], [0.85, p[2], 0.5]])),
  };
  DARTS.forEach((_, i) => {
    out[`tail_back_${i}`] = bandsAt([[0, p[0], 1]]);
    out[`tail_${i}`] = bandsAt([[0, p[2], 1]]);
    out[`tail_hot_${i}`] = bandsAt([[0, p[3], 1]]);
    out[`dart_outline_${i}`] = bandsAt([[0, p[0], 1]]);
    out[`dart_${i}`] = bandsAt([[0, p[3], 1]]);
    out[`dart_hot_${i}`] = bandsAt([[0, p[4], 1]]);
  });
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const WHITE: Gradient = [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }];
/** A ribbon tail: fat at the head, a point at the tail. */
const tail = (lifetime: number) => ({ lifetime, width: [[0, 1], [0.4, 0.7], [1, 0.08]] as [number, number][],
  colorOverTrail: WHITE, minVertexDistance: 0 });

/** One dart band: a world-space arc from the hand onto `to` (aimed, so +X points at it). */
function dartBand(i: number, id: string, size: number, extra: Partial<Emitter>): Emitter {
  const d = DARTS[i]!;
  const { v, g } = throwOf(d.h, FLIGHT);
  return {
    id, phase: 'travel', anchor: 'source', aim: true, ...once(d.at), lifetime: FLIGHT, size: size * d.s,
    shape: { type: 'point' }, space: 'world', velocity: v, gravity: g, colorOverLifetime: [],
    // pops in at the hand, full size in flight, a slight squash as it lands
    sizeOverLifetime: [[0, 0.4], [0.06, 1.2], [0.14, 1], [0.92, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    ...extra,
  };
}
const HIT_SUBS = ['hit_back', 'hit', 'hit_sparks'].map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: batches draw in the order of their first emitter: glow, puffs, ribbons (back to front per band), round
// discs (charge, dart heads, bloom), stretched sparks, flash bursts, stars. Order 1: the bloom over the dart heads.
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.2, size: 0.9,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.7, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.8 },
  },
  {
    // Linger: a few flat puffs where the swarm hit, rising and thinning; last to go.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.36, 0.43], speed: [0.2, 0.45], size: [0.3, 0.4], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Ribbon tails, one band per pass so each band batch draws over the one below it.
  ...DARTS.map((_, i) => dartBand(i, `tail_back_${i}`, 0.24, { trail: tail(0.3) })),
  ...DARTS.map((_, i) => dartBand(i, `tail_${i}`, 0.155, { trail: tail(0.27) })),
  ...DARTS.map((_, i) => dartBand(i, `tail_hot_${i}`, 0.075, { trail: tail(0.13) })),
  {
    // Anticipation: an outlined orb swells at the hand and pops as the darts leave.
    id: 'charge_outline', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.2, size: 0.56,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.55, 0.85], [0.7, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.2, size: 0.44,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.55, 0.85], [0.7, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'charge_hot', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.2, size: 0.22,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.55, 0.85], [0.7, 1.3], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Dart heads: outline disc, saturated body, near-white heart.
  ...DARTS.flatMap((_, i) => [
    dartBand(i, `dart_outline_${i}`, 0.3, {}),
    dartBand(i, `dart_${i}`, 0.21, {}),
    dartBand(i, `dart_hot_${i}`, 0.11, { subEmitters: HIT_SUBS }),
  ]),
  {
    // The bloom after the last dart: an outlined banded disc pops past full size and collapses (hot heart first).
    id: 'bloom_outline', phase: 'impact', anchor: 'target', ...once(0.12), lifetime: 0.2, size: 1.05,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.45, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'bloom', phase: 'impact', anchor: 'target', ...once(0.12), lifetime: 0.2, size: 0.9,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.45, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'bloom_hot', phase: 'impact', anchor: 'target', ...once(0.12), lifetime: 0.14, size: 0.5,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.25], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Gather: motes rush into the hand.
    id: 'motes', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.11, 0.13], speed: -4.5, size: [0.06, 0.08], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Each dart's landing: three short sparks kicked back out of the hit, falling.
    id: 'hit_sparks', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    lifetime: [0.14, 0.2], speed: [1.8, 2.8], size: [0.05, 0.065], bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [-0.8, 0.8, 0], gravity: 7, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Bloom fragments: tapered streaks thrown out of the bloom.
    id: 'shards', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.18, 0.26], speed: [3, 4.4], size: [0.16, 0.2], bursts: [{ time: 0.125, count: 8 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.6, 0], gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, fire: embers dropping out of the hit through the linger.
    id: 'fl_embers', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.3, 0.4], speed: [0.8, 1.6], size: [0.05, 0.07], bursts: [{ time: 0, count: 7 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.4, 0], gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Each dart's landing: an outlined six-ray spark, past full size and gone in ~3 frames.
    id: 'hit_back', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6, lifetime: 0.1, speed: 0, size: 0.8,
    rotation: 15, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'hit', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 6, lifetime: 0.1, speed: 0, size: 0.62,
    rotation: 15, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Flavour, arcane: four-point sparkles flung out of the bloom, twinkling as they hang through the linger.
    id: 'fl_sparkles', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.45, 0.6], speed: [1, 1.8], size: [0.16, 0.24], bursts: [{ time: 0.125, count: 7 }], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.3, 0.7], [0.45, 1], [0.6, 0.6], [0.75, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
];

export default defineEffect({
  id: 'projectile/homing_swarm',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: ANTIC + TRAVEL },
    { name: 'impact', start: ANTIC + TRAVEL, end: IMPACT_END },
    { name: 'linger', start: IMPACT_END, end: DURATION },
  ],
  motion: { kind: 'homing', height: 0.2 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
