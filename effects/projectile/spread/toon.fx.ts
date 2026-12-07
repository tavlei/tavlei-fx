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
const TRAVEL = 0.4; // the last pellet lands at its launch time + FLIGHT
const IMPACT_END = 0.7;
const DURATION = 1.15;
/** Rig throw (spec/render-rig.json from -> to): the pellets reach the target's plane after FLIGHT. */
const THROW = 2;

/** The pellets: `deg` the angle off the line to `to` (+ up), `at` the launch time into the travel phase, `s` a size factor. */
const PELLETS = [
  { deg: 1, at: 0, s: 1.05 },
  { deg: -9, at: 0.01, s: 0.95 },
  { deg: 11, at: 0.005, s: 1 },
  { deg: -19, at: 0.02, s: 0.9 },
  { deg: 20, at: 0.015, s: 0.9 },
  { deg: 6, at: 0.03, s: 0.85 },
  { deg: -4, at: 0.025, s: 0.9 },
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
    muzzle_smoke: bandsAt([[0, p[3], 0.9], [0.1, SMOKE[2], 0.85], [0.4, SMOKE[1], 0.7], [0.75, SMOKE[0], 0.4]]),
    hit_puff: fire
      ? bandsAt([[0, p[3], 1], [0.2, p[2], 0.95], [0.5, SMOKE[1], 0.75], [0.8, SMOKE[0], 0.4]])
      : bandsAt([[0, p[3], 0.95], [0.2, SMOKE[2], 0.9], [0.5, SMOKE[1], 0.75], [0.8, SMOKE[0], 0.4]]),
    linger: bandsAt([[0, SMOKE[1], 0.75], [0.45, SMOKE[0], 0.55], [0.8, SMOKE[0], 0.25]]),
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
  return out;
};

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
const WHITE: Gradient = [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }];
/** A ribbon streak behind a pellet: fat at the pellet, a point at the tail; `lifetime` is its share of the flight. */
const streak = (lifetime: number) => ({ trail: { lifetime, width: [[0, 1], [0.5, 0.6], [1, 0.08]] as [number, number][],
  colorOverTrail: WHITE, minVertexDistance: 0 } });
const disc = (order: number): Emitter['render'] => ({ mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order });
const HIT_SUBS = ['hit_puff', 'hit_sparks', 'hit_back', 'hit'].map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: 0 the puffs (muzzle smoke, hit puffs, linger) and small stretched sparks; 1 the pellet streaks (outline
// pass, then body pass); 2 the pellet heads; 3 the muzzle star and the hit sparks' stars.
const emitters: Emitter[] = [
  {
    // Muzzle smoke: a cone of puffs blown forward out of the mouth, slowing and hanging there.
    id: 'muzzle_smoke', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.4, 0.5], speed: [1.4, 2.2], size: [0.28, 0.36], bursts: [{ time: 0.02, count: 6 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 30, radius: 0.05 }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.7, 1.05], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Each pellet's landing: a puff knocked back off the hit.
    id: 'hit_puff', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 16, lifetime: [0.26, 0.34],
    speed: [0.3, 0.6], size: [0.26, 0.32], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [-0.6, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: puffs rising off the peppered spot, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.36, 0.44], speed: [0.1, 0.25], size: [0.3, 0.4], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.32 }, space: 'world', velocity: [-0.2, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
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
  ...PELLETS.map((_, i) => pelletBand(i, `streak_outline_${i}`, 0.27, disc(1), streak(0.3))),
  ...PELLETS.map((_, i) => pelletBand(i, `streak_${i}`, 0.19, disc(1), streak(0.26))),
  // Pellet heads: outline disc, saturated body, near-white heart (the heart carries the landing).
  ...PELLETS.flatMap((_, i) => [
    pelletBand(i, `pellet_outline_${i}`, 0.27, disc(2)),
    pelletBand(i, `pellet_${i}`, 0.2, disc(2)),
    pelletBand(i, `pellet_hot_${i}`, 0.1, disc(2), { subEmitters: HIT_SUBS }),
  ]),
  {
    // Muzzle blast: an outlined four-point star at the hand, popping past full size.
    id: 'muzzle_outline', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.13, size: 1.25, rotation: 45,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'muzzle', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.13, size: 0.98, rotation: 45,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    // Each pellet's landing: a small outlined four-point spark, past full size and gone in ~3 frames.
    id: 'hit_back', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 8, lifetime: 0.1, speed: 0, size: 0.5,
    rotation: 15, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'hit', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 8, lifetime: 0.1, speed: 0, size: 0.37,
    rotation: 15, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]],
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
