// projectile/sniper_trail, realistic (physical, damage): a high-speed round from `from` to `to` that leaves a long
// straight vapour contrail. Anticipation: a one-frame muzzle flash stretched forward and a gout of muzzle smoke blown
// out ahead and to one side. Travel (very fast): a white-hot tracer slug over a warm backing (so it reads on light
// ground) with a short hot streak behind it (FXIR trail). The wake: a thin continuous ribbon thread plus dense runs of
// small vapour wisps laid on the line every step, each stretched along its slow drift down the flight line so they
// overlap into one sheared streak; they widen, curl on position noise and erode at the edges into ragged strands.
// The runs nearer the muzzle die sooner, so the contrail breaks up from the start end, slowly, never as one tube,
// a chain of beads or round puffs.
// Impact (a punch-through): a one-frame contact flash stretched along the shot, a dense spray of metal sparks out
// the far side and a few kicked back, angular chips (textures/procedural/rock_chips.png) that arc down and bounce
// once, and a tan dust puff that rolls out and settles. Numbers are art, tuned by eye on the factory renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;

const ANTIC = 0.08;
const FLIGHT = 0.3;
const HIT = ANTIC + FLIGHT;
const DURATION = 2.8;
/** Ribbon thread length, in seconds of record. */
const THREAD = 1.4;
/** Burst times (s into travel) of the vapour runs: every step of the flight. */
const STEPS = Array.from({ length: Math.round(FLIGHT * 60) }, (_, j) => j / 60);
/** Lifetime of each vapour run, muzzle end first. */
const VAPOUR_RUNS: [number, number][] = [[1.0, 1.4], [1.3, 1.7], [1.5, 2.0], [1.7, 2.2]];

/** Vapour: a cool pale grey on dark ground with a warmer, darker under-tone so the wake still reads on light ground. */
const VAPOUR = '#6a665f';
const VAPOUR_DEEP = '#57534d';
const DUST = '#7a6a58';
const SMOKE = '#5e5650';

const look: Record<string, Gradient> = {
  muzzle_smoke: g([[0, '#b0a090', 0], [0.06, '#8e8880', 0.55], [0.5, VAPOUR_DEEP, 0.3], [1, VAPOUR_DEEP, 0]]),
  muzzle_flash: g([[0, '#ffffff', 1], [0.4, P[4], 0.9], [1, P[3], 0]]),
  // The deep under-tone of the wake: a little darker, a little less wide, fading before the pale body.
  vapour: g([[0, '#9a968e', 0], [0.03, '#8a867f', 0.65], [0.2, VAPOUR, 0.5], [0.6, VAPOUR_DEEP, 0.3], [1, VAPOUR_DEEP, 0]]),
  thread: g([[0, '#b8b4ac', 0], [0.05, '#a8a49c', 0.85], [FLIGHT / (FLIGHT + THREAD), VAPOUR, 0.6], [1, VAPOUR, 0]]),
  streak: g([[0, P[3], 0], [0.1, P[3], 1], [0.7, P[3], 1], [1, P[3], 0]]),
  head_back: g([[0, '#a8784a', 0.9], [1, '#a8784a', 0.9]]),
  head: g([[0, P[4], 1], [1, P[4], 1]]),
  dust: g([[0, DUST, 0], [0.06, DUST, 0.75], [0.5, '#7a6e62', 0.45], [1, '#827870', 0]]),
  chips: g([[0, '#e0c49a', 1], [0.1, '#94846e', 1], [0.85, '#7a6c5c', 1], [1, '#7a6c5c', 0]]),
  hit_flash: g([[0, '#ffffff', 1], [0.4, P[4], 0.9], [1, P[3], 0]]),
  sparks: g([[0, '#ffffff', 1], [0.1, '#fff0c8', 1], [0.4, '#f2b060', 1], [0.8, '#9a4a1c', 0.8], [1, '#6a3010', 0]]),
};
const SPARK_JETS: [string, number, Vec3][] = [
  ['sparks', 26, [1.6, 1.2, 0.3]],
  ['sparks_b', 14, [2.0, -0.6, -0.5]],
  ['sparks_c', 10, [-1.6, 1.6, 0.4]],
];
for (const [id] of SPARK_JETS.slice(1)) look[id] = look.sparks!;
VAPOUR_RUNS.forEach((_, k) => { look[`vapour_${k}`] = look.vapour!; });

const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
const ride = { anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [{ time: 0, count: 1 }], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };

const emitters: Emitter[] = [
  // ---- residue first ----
  {
    id: 'muzzle_smoke', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, bursts: [{ time: 0.03, count: 6 }], maxParticles: 8,
    lifetime: [0.9, 1.3], speed: [0.1, 0.4], size: [0.1, 0.16], rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', velocity: [0.7, 0.2, 0.25], colorOverLifetime: [], noise: { strength: 0.08, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.9]],
    render: { mode: 'stretched', stretch: 0.6, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  },
  // The contrail: four stretches of it (muzzle end first), each a dense run of small vapour wisps burst on the round's
  // path every step; the stretches nearer the muzzle die sooner, so the trail goes from the start end.
  ...VAPOUR_RUNS.map((life, k): Emitter => ({
    id: `vapour_${k}`, phase: 'travel', anchor: 'projectile', aim: true, loop: false, rate: 0, maxParticles: 120,
    bursts: STEPS.filter((_, j) => Math.floor((j * VAPOUR_RUNS.length) / STEPS.length) === k).map((time) => ({ time, count: 7 })),
    lifetime: life, speed: [0.0, 0.07], size: [0.035, 0.065], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [0.3, 0.035, 0], noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.12, 1.3], [0.5, 3], [1, 4.4]],
    // Stretched along their drift (the flight line), so neighbours overlap into one sheared streak, never round puffs.
    render: { mode: 'stretched', stretch: 1.7, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  })),
  {
    // The thread: one continuous thin ribbon of fresh vapour along the line, its oldest (muzzle) end thinning first.
    id: 'thread', phase: 'travel', anchor: 'projectile', ...once(), lifetime: FLIGHT + THREAD, size: 0.05, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [],
    trail: { lifetime: THREAD / (FLIGHT + THREAD), width: [[0, 0.5], [0.15, 1], [1, 1.8]], colorOverTrail: g([[0, '#ffffff', 1], [0.3, '#ffffff', 0.55], [1, '#ffffff', 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.02, count: 9 }, { time: 0.1, count: 5 }], maxParticles: 16,
    lifetime: [1.0, 1.4], speed: [0.2, 0.6], size: [0.14, 0.22], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 },
    space: 'world', velocity: [0.4, 0.35, 0], gravity: 0.1, noise: { strength: 0.06, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [1, 2.1]],
    // Dust blown out the far side, stretched along its throw (no round puffs).
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // ---- shot ----
  {
    id: 'muzzle_flash', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.03), lifetime: 0.07, size: 0.2,
    shape: { type: 'point' }, space: 'local', velocity: [0.5, 0.05, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 1.4, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
  },
  {
    // A short hot streak right behind the round (FXIR trail, about 0.04 s of flight).
    id: 'streak', phase: 'travel', anchor: 'projectile', ...once(), lifetime: FLIGHT + 0.06, size: 0.035, shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    trail: { lifetime: 0.05 / (FLIGHT + 0.06), width: [[0, 1], [0.5, 0.6], [1, 0]], colorOverTrail: g([[0, '#ffffff', 1], [0.5, '#ffffff', 0.6], [1, '#ffffff', 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    id: 'head_back', phase: 'travel', ...ride, size: 0.09, velocity: [2, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.16, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'head', phase: 'travel', ...ride, size: 0.055, velocity: [2, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.16, texture: 'spark', blend: 'additive', intensity: 3, order: 2 },
  },
  // ---- impact ----
  {
    id: 'hit_flash', phase: 'impact', anchor: 'target', aim: true, ...once(0), lifetime: 0.07, size: 0.2,
    shape: { type: 'point' }, space: 'local', velocity: [0.5, 0.02, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.9, texture: 'soft_circle', blend: 'additive', intensity: 2.8, order: 3 },
  },
  ...SPARK_JETS.map(([id, count, v]): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count }], maxParticles: count + 4,
    lifetime: [0.22, 0.5], speed: [0.5, 2.2], size: [0.014, 0.026], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: v, gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 2 },
  })),
  {
    // Angular chips punched out of the far side, arcing down and bouncing once.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 12 }], maxParticles: 14,
    lifetime: [0.8, 1.1], speed: [0.7, 1.6], size: [0.055, 0.09], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [0.55, 1.8, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.5 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.9], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/sniper_trail',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: HIT },
    { name: 'impact', start: HIT, end: HIT + 0.3 },
    { name: 'linger', start: HIT + 0.3, end: DURATION },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: { physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, look[e.id]!])) } },
  materials: {
    // Vapour: soft, strongly warped and noise-eroded, so the line tears into ragged tufts as it ages.
    vapour: { nodes: [
      { node: 'distortion', strength: 0.08, scale: 0.8, scroll: [0.05, 0.12] },
      { node: 'noise', scale: 0.8, scroll: [0.03, 0.06], octaves: 3, seed: 9 },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.4, edgeColor: '#8e8a84' },
      { node: 'soft', distance: 0.3 },
    ] },
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#4a3e38' },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: look[e.id]! })),
  lights: [
    { id: 'muzzle', anchor: 'source', phase: 'anticipation', color: '#ffd8a0', intensity: [[0, 0], [0.4, 1.4], [1, 0]], range: 1.0 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#ffc890', intensity: [[0, 1.6], [0.3, 0.5], [1, 0]], range: 1.1 },
  ],
  feel: { hitstop: { seconds: 0.03 } },
});
