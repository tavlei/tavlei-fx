// projectile/spread, toon: a shotgun-style fan of seven small pellets fired from `from` toward `to` (damage intensity).
// Anticipation: the muzzle blast: an outlined four-point star at the hand and a cone of flat banded puffs thrown
// forward that hang at the mouth. Travel: seven pellets leave the hand together (a few frames apart) and fan out as they
// fly: each is an outlined banded head (dark outline disc, saturated body, near-white heart) on a short tapered ribbon
// along its own line (dark rim, saturated body), so the fan shows the spread. Impact (its own: a staccato peppering,
// no big blast): each pellet lands with a small outlined four-point spark, three short sparks and a puff, spread up and
// down round `to`. Linger: a few puffs rising off the hits (warm grey smoke on fire, dust on physical) and falling
// embers or metal flecks. One look, recoloured per element.
// Light-background read: every shape is alpha with the ramp's darkest stop as its outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { reachSteps, STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Smoke and dust: low-saturation warm greys, dark to light (the outro sits below the hot pellets). */
const SMOKE = ['#3e3834', '#655d56', '#968c82'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

// Timeline (seconds).
const ANTIC = 0.12;
const FLIGHT = 0.36;
const TRAVEL = 0.42; // the last pellet lands at its launch time + FLIGHT
const IMPACT_END = 0.7;
const DURATION = 1.15;
/** Rig throw (spec/render-rig.json from -> to): the pellets reach the target's plane after FLIGHT. */
const THROW = 2;

/** The pellets: `deg` the angle off the line to `to` (+ up), `at` the launch time into the travel phase, `s` a size factor. */
/** Five pellets on a wide, evenly spaced fan, so each head and its streak read apart by the second travel frame. */
const PELLETS = [
  { deg: 0, at: 0, s: 1.05 },
  { deg: -13, at: 0.025, s: 0.95 },
  { deg: 13, at: 0.012, s: 0.95 },
  { deg: -26, at: 0.05, s: 0.9 },
  { deg: 26, at: 0.038, s: 0.9 },
] as const;

/** Launch velocity (aimed frame, +X at `to`) of a pellet that reaches the target's plane after FLIGHT. */
function velocityOf(deg: number): [number, number, number] {
  const T = reachSteps(FLIGHT) * STEP;
  const vx = THROW / T;
  return [vx, vx * Math.tan((deg * Math.PI) / 180), 0];
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const out: Record<string, Gradient> = {
    smoke_outline: bandsAt([[0, p[0], 1]]),
    muzzle_smoke: bandsAt([[0, p[3], 1], [0.12, SMOKE[2], 1], [0.5, SMOKE[1], 1]]),
    hit_puff: fire
      ? bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.55, SMOKE[2], 1]])
      : bandsAt([[0, p[3], 1], [0.2, SMOKE[2], 1], [0.6, SMOKE[1], 1]]),
    linger: bandsAt([[0, SMOKE[2], 1], [0.5, SMOKE[1], 1]]),
    flecks: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]),
    hit_sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    muzzle_outline: bandsAt([[0, p[0], 1]]),
    muzzle: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    hit_back: bandsAt([[0, p[0], 1]]),
    hit: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  };
  PELLETS.forEach((_, i) => {
    out[`streak_outline_${i}`] = bandsAt([[0, p[0], 1]]);
    out[`streak_${i}`] = bandsAt([[0, p[2], 1]]);
    out[`pellet_outline_${i}`] = bandsAt([[0, p[0], 1]]);
    out[`pellet_${i}`] = bandsAt([[0, p[3], 1]]);
    out[`pellet_hot_${i}`] = bandsAt([[0, p[4], 1]]);
  });
  // Every puff has an outline shell (`<name>_outline_<k>`): ink, same path, a size step larger.
  for (const id of PUFF_IDS) out[id.replace(/_(\d+)$/, '_outline_$1')] = out.smoke_outline!;
  for (const id of PUFF_IDS) out[id] = out[id.replace(/_\d+$/, '')]!;
  for (const k of ['smoke_outline', 'muzzle_smoke', 'hit_puff', 'linger']) delete out[k];
  return out;
};

const PUFF_IDS = [
  ...[0, 1, 2, 3, 4].map((k) => `muzzle_smoke_${k}`),
  ...[0, 1].map((k) => `hit_puff_${k}`),
  ...[0, 1].map((k) => `linger_${k}`),
];
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** One band of a pellet: a world-space straight flight from the hand (aimed, so +X points at `to`). */
function pelletBand(i: number, id: string, size: number, render: Emitter['render'], extra: Partial<Emitter> = {}): Emitter {
  const d = PELLETS[i]!;
  return {
    id, phase: 'travel', anchor: 'source', aim: true, ...once(d.at), lifetime: FLIGHT, size: size * d.s,
    shape: { type: 'point' }, space: 'world', velocity: velocityOf(d.deg), colorOverLifetime: [],
    // pops out of the muzzle, full size in flight
    sizeOverLifetime: [[0, 0.5], [0.08, 1.2], [0.18, 1], [1, 1]],
    render, ...extra,
  };
}
/** A streak band: dies a few frames before its head lands and tapers to nothing first, so no streak outlives its head. */
function streakBand(i: number, id: string, size: number, trailLife: number): Emitter {
  return {
    ...pelletBand(i, id, size, disc(1), streak(trailLife)), lifetime: FLIGHT - 0.06,
    sizeOverLifetime: [[0, 0.5], [0.08, 1.2], [0.18, 1], [0.7, 0.8], [1, 0]],
  };
}
const WHITE: Gradient = [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }];
/** A ribbon streak behind a pellet: fat at the pellet, a point at the tail; `lifetime` is its share of the flight. */
const streak = (lifetime: number) => ({ trail: { lifetime, width: [[0, 1], [0.5, 0.6], [1, 0.08]] as [number, number][],
  colorOverTrail: WHITE, minVertexDistance: 0 } });
const disc = (order: number): Emitter['render'] => ({ mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order });
const HIT_SUBS = ['hit_puff_outline_0', 'hit_puff_0', 'hit_puff_outline_1', 'hit_puff_1', 'linger_outline_0', 'linger_0',
  'linger_outline_1', 'linger_1', 'hit_sparks', 'hit_back', 'hit'].map((emitter) => ({ trigger: 'death' as const, emitter }));
/** A puff and its outline shell on one deterministic path (fixed velocity, angle), alpha held at 1, shrinking to zero. */
const SHRINK: [number, number][] = [[0, 0.4], [0.2, 1.05], [0.6, 0.8], [1, 0]];
const puffPair = (id: string, base: Partial<Emitter>, size: number, shell: number, velocity: [number, number, number],
  rotation: number, life: number, t = 0): Emitter[] =>
  ([[`${id.replace(/_(\d+)$/, '_outline_$1')}`, size + shell, -1], [id, size, 0]] as const).map(([pid, sz, order]) => ({
    id: pid, ...base, ...once(t), ...(base.sub ? { maxParticles: 6 } : {}), lifetime: life, size: sz, rotation, shape: { type: 'point' }, space: 'world', velocity,
    colorOverLifetime: [], sizeOverLifetime: SHRINK,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
  }) as Emitter);
const MUZZLE: [vx: number, vy: number, size: number, rot: number][] =
  [[1.9, 0.25, 0.34, 20], [1.5, 0.9, 0.28, 110], [1.6, -0.5, 0.3, 200], [1.0, 0.45, 0.26, 290], [2.2, -0.05, 0.24, 60]];

// Draw order: 0 the puffs (muzzle smoke, hit puffs, linger) and small stretched sparks; 1 the pellet streaks (outline
// pass, then body pass); 2 the pellet heads; 3 the muzzle star and the hit sparks' stars.
const emitters: Emitter[] = [
  // Muzzle smoke: puffs blown forward out of the mouth (a fixed fan), slowing visually and shrinking out.
  ...MUZZLE.flatMap(([vx, vy, sz, rot], k) => puffPair(`muzzle_smoke_${k}`, { phase: 'anticipation', anchor: 'source', aim: true },
    sz, 0.07, [vx * 0.55, vy * 0.55, 0], rot, 0.42 - 0.03 * k, 0.02 + 0.01 * k)),
  // Each pellet's landing: two puffs knocked back off the hit, then (later) two rising off it, the last layer to go.
  ...puffPair('hit_puff_0', { sub: true, anchor: 'target' }, 0.28, 0.07, [-0.6, 0.35, 0], 30, 0.3),
  ...puffPair('hit_puff_1', { sub: true, anchor: 'target' }, 0.22, 0.06, [-0.35, -0.3, 0], 150, 0.26),
  ...puffPair('linger_0', { sub: true, anchor: 'target' }, 0.24, 0.06, [-0.15, 0.6, 0], 80, 0.4, 0.14),
  ...puffPair('linger_1', { sub: true, anchor: 'target' }, 0.18, 0.05, [-0.4, 0.45, 0], 220, 0.36, 0.2),
  {
    // Linger: embers or metal flecks dropping off the hits.
    id: 'flecks', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.26, 0.36], speed: [0.4, 0.9], size: [0.05, 0.07], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [-0.3, 0.6, 0], gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Each pellet's landing: three short sparks kicked back, falling (no outline: sparks).
    id: 'hit_sparks', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    lifetime: [0.14, 0.2], speed: [1.8, 2.8], size: [0.05, 0.065], bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [-1, 0.8, 0], gravity: 7, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Pellet streaks: an outline pass under a body pass.
  ...PELLETS.map((_, i) => streakBand(i, `streak_outline_${i}`, 0.27, 0.2)),
  ...PELLETS.map((_, i) => streakBand(i, `streak_${i}`, 0.19, 0.17)),
  // Pellet heads: outline disc, saturated body, near-white heart (the heart carries the landing).
  ...PELLETS.flatMap((_, i) => [
    pelletBand(i, `pellet_outline_${i}`, 0.27, disc(2)),
    pelletBand(i, `pellet_${i}`, 0.2, disc(2)),
    // The heart dies ~2 sim steps before the outline and body, so its hit star is already up over the head when the
    // head goes: no frame shows a pellet gone before its hit.
    pelletBand(i, `pellet_hot_${i}`, 0.1, disc(2), { subEmitters: HIT_SUBS, lifetime: FLIGHT - 0.035 }),
  ]),
  {
    // Muzzle blast: an outlined four-point star at the hand, popping past full size.
    id: 'muzzle_outline', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.13, size: 1.25, rotation: 45,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'muzzle', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.13, size: 0.98, rotation: 45,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    // Each pellet's landing: a small outlined four-point spark, past full size and gone in ~3 frames.
    id: 'hit_back', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 8, lifetime: 0.16, speed: 0, size: 0.5,
    rotation: 15, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.25, 1.2], [0.65, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'hit', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 8, lifetime: 0.16, speed: 0, size: 0.37,
    rotation: 15, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.25, 1.2], [0.65, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/spread',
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
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
