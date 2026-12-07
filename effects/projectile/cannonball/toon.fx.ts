// projectile/cannonball, toon: a heavy iron ball fired from `from` on a low, flat arc onto `to` (damage intensity).
// Anticipation: the cannon kicks: an outlined four-point muzzle star and a cone of muzzle smoke thrown forward that
// hangs at the mouth. Travel: a toon-shaded sphere (not a coin: an outline disc, a mid iron body lit from the front top, a dark
// shadow crescent on its trailing underside with a hot orange rim glowing round it), a faint warm heat wake,
// a short trail of flat banded smoke puffs and embers or metal sparks shed off the hot side. Impact (its own: a slam,
// not a splat): a wide hot crunch flash, a crown of dust puffs thrown out round the hit, chunky debris thrown up and
// falling, hot sparks, and the ball itself bounces back off the hit and drops, still glowing. Linger: dust puffs rising
// as the ball falls away. One look, recoloured per element (fire: red-hot iron, embers; physical: warm metal, sparks).
// Light-background read: every shape is alpha with the ramp's darkest stop as outline; the only additive layer is the
// faint heat wake. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Iron of the ball, dark to light, per element (a cool slate on fire so the hot crescent pops; warm on physical). */
const IRON: Record<string, readonly [string, string]> = {
  fire: ['#2a2834', '#55536a'],
  physical: ['#2e2a2c', '#5e5860'],
};
/** Smoke and dust: low-saturation warm greys, dark to light (the outro sits below the hot core). */
const SMOKE = ['#3e3834', '#655d56', '#968c82'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const iron = IRON[el]!;
  return {
    heat: bandsAt([[0, p[3], 0.05], [0.5, p[2], 0.03]]),
    smoke: bandsAt([[0, p[3], 0.9], [0.12, SMOKE[2], 0.85], [0.45, SMOKE[1], 0.7], [0.75, SMOKE[0], 0.45]]),
    muzzle_smoke: bandsAt([[0, p[3], 0.9], [0.1, SMOKE[2], 0.85], [0.4, SMOKE[1], 0.7], [0.75, SMOKE[0], 0.4]]),
    crown: bandsAt([[0, p[3], 0.95], [0.12, SMOKE[2], 0.9], [0.45, SMOKE[1], 0.75], [0.78, SMOKE[0], 0.45]]),
    linger: bandsAt([[0, SMOKE[1], 0.75], [0.45, SMOKE[0], 0.55], [0.8, SMOKE[0], 0.25]]),
    shed: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    debris: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    ball_outline: bandsAt([[0, p[0], 1]]),
    ball: bandsAt([[0, iron[1], 1]]),
    drop_outline: bandsAt([[0, p[0], 1]]),
    drop: bandsAt([[0, iron[1], 1]]),
    hot: bandsAt([[0, p[2], 1]]),
    drop_hot: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    shade: bandsAt([[0, iron[0], 1]]),
    drop_shade: bandsAt([[0, iron[0], 1]]),
    flash_outline: bandsAt([[0, p[0], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    muzzle_outline: bandsAt([[0, p[0], 1]]),
    muzzle: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the ball, re-spawned every frame. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const BALL = 0.56;
/** The ball after the hit: bounced back up off the target and falling (no randomness, so every band moves as one). */
const DROP_START = 0.01;
const drop = { phase: 'impact' as const, anchor: 'target' as const, ...once(DROP_START), lifetime: 0.6,
  shape: { type: 'point' as const }, space: 'world' as const, velocity: [-0.8, 2, 0] as [number, number, number],
  gravity: 14, colorOverLifetime: [] };
/** The drop fades by shrinking away at the end (sizes are the bands' ratios of BALL). */
const dropSize = [[0, 1], [0.8, 0.95], [1, 0]] as [number, number][];

// Draw order: puffs (smoke, muzzle smoke, crown, linger), the additive heat wake, small discs (shed, debris, sparks);
// order 1 the ball discs; order 2 its shading crescents; order 4 the impact flash and the muzzle star.
const emitters: Emitter[] = [
  {
    // Short smoke trail: flat banded puffs left behind the ball, lit for a beat, then warm grey, shrinking away.
    id: 'smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 45, bursts: [], maxParticles: 18,
    lifetime: [0.22, 0.3], speed: [0.05, 0.2], size: [0.26, 0.34], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Muzzle smoke: a cone of puffs blown forward out of the cannon mouth, slowing and hanging there.
    id: 'muzzle_smoke', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.4, 0.55], speed: [1.6, 2.4], size: [0.32, 0.42], bursts: [{ time: 0.01, count: 6 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 25, radius: 0.05 }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.7, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Dust crown: puffs thrown out round the hit, slowing, swelling then shrinking away.
    id: 'crown', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.34, 0.44], speed: [2.6, 3.4], size: [0.44, 0.56], bursts: [{ time: 0.01, count: 9 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.1 }, space: 'world', velocity: [-0.4, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: dust puffs rising slowly off the hit, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.34, 0.42], speed: [0.15, 0.3], size: [0.36, 0.46], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [-0.2, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Faint heat wake: a soft warm glow left behind the ball, widening (the shimmer of hot air).
    id: 'heat', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 10,
    lifetime: 0.16, speed: 0, size: 0.6, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    // Embers or sparks shed off the hot side, dropping.
    id: 'shed', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 10,
    lifetime: [0.16, 0.24], speed: [0.4, 0.9], size: [0.05, 0.07], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', velocity: [-0.6, 0.2, 0], gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Debris chunks knocked up out of the hit, falling (dark: they cool from hot orange).
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    lifetime: [0.4, 0.55], speed: [2.4, 3.4], size: [0.15, 0.22], bursts: [{ time: 0.01, count: 8 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 60, radius: 0.1 }, space: 'world', velocity: [-0.6, 1, 0], gravity: 10,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot sparks sprayed out of the hit (no outline: sparks).
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.16, 0.24], speed: [4, 6], size: [0.06, 0.08], bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [-1.5, 1, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // The ball in flight: outline disc, iron body.
  { id: 'ball_outline', ...head, size: BALL, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'ball', ...head, size: BALL * 0.86, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  // The ball after the hit, bounced back and dropping.
  { id: 'drop_outline', ...drop, size: BALL, sizeOverLifetime: dropSize,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'drop', ...drop, size: BALL * 0.86, sizeOverLifetime: dropSize,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  {
    // Toon shading, lit from the front top: the trailing underside is in shadow (a dark crescent turned back and down)
    // with a hot rim glowing round its edge (a wider orange crescent under it), so it reads as a sphere, not a coin.
    id: 'hot', ...head, size: BALL * 0.86, rotation: 135,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'shade', ...head, size: BALL * 0.7, rotation: 135,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
  },
  { id: 'drop_hot', ...drop, size: BALL * 0.86, rotation: 135, sizeOverLifetime: dropSize,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 } },
  { id: 'drop_shade', ...drop, size: BALL * 0.7, rotation: 135, sizeOverLifetime: dropSize,
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 } },
  {
    // Impact crunch: a wide outlined six-ray flash (long rays flat), popping past full size, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.11, size: 1.9, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.11, size: 1.55, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    // Cannon kick: an outlined muzzle flash at the mouth.
    id: 'muzzle_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.1, size: 1.0, rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'muzzle', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.1, size: 0.8, rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.35, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  },
];

export default defineEffect({
  id: 'projectile/cannonball',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.25,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.12 },
    { name: 'travel', start: 0.12, end: 0.62 },
    { name: 'impact', start: 0.62, end: 0.82 },
    { name: 'linger', start: 0.82, end: 1.25 },
  ],
  motion: { kind: 'arc', height: 0.35 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.06 }, shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.18 }] },
});
