// projectile/sniper_trail, realistic (physical, damage): a high-speed round from `from` to `to` that leaves a long
// straight vapour contrail. Anticipation: a muzzle flash of hot tongues torn forward at uneven angles and a gout of dark muzzle smoke blown
// out ahead and to one side. Travel (very fast): a white-hot tracer slug over a warm backing (so it reads on light
// ground) with a short hot streak behind it (FXIR trail). The wake: a thin continuous ribbon thread plus dense runs of
// small vapour wisps laid on the line every step, each stretched along its slow drift down the flight line so they
// overlap into one sheared streak; they widen, curl on position noise and erode at the edges into ragged strands.
// The runs nearer the muzzle die sooner, so the contrail breaks up from the start end, slowly, never as one tube,
// a chain of beads or round puffs.
// The contrail runs warm, dense and dark at the muzzle (hot gas) to thin cool blue-grey downrange, with a lighter
// core line. Impact (a punch-through, the brightest frame): torn hot streaks over a dark scorch of burnt gas, a
// dense white-hot spray and a spray of metal sparks out
// the far side and a few kicked back, angular chips (textures/procedural/rock_chips.png) that arc down and bounce
// once, and a tan dust puff that rolls out and settles. Numbers are art, tuned by eye on the factory renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;

const ANTIC = 0.06;
const FLIGHT = 0.56;
const HIT = ANTIC + FLIGHT;
const DURATION = 2.2;
/** Ribbon thread length, in seconds of record. */
const THREAD = 1.4;
/** Burst times (s into travel) of the vapour runs: every step of the flight. */
const STEPS = Array.from({ length: Math.round(FLIGHT * 60) }, (_, j) => j / 60);
/** Lifetime of each vapour run, muzzle end first. */
const VAPOUR_RUNS: [number, number][] = [[0.95, 1.2], [1.05, 1.35], [1.15, 1.45], [1.2, 1.5]];

/** Vapour: a cool pale grey on dark ground with a warmer, darker under-tone so the wake still reads on light ground. */
const VAPOUR = '#6a665f';
const VAPOUR_DEEP = '#57534d';
const DUST = '#7a6a58';
const SMOKE = '#5e5650';

const look: Record<string, Gradient> = {
  muzzle_smoke: g([[0, '#8a6a50', 0], [0.06, '#5e5048', 0.7], [0.5, '#4a4440', 0.4], [1, '#4a4440', 0]]),
  muzzle_flash: g([[0, '#ffffff', 1], [0.4, P[4], 0.9], [1, P[3], 0]]),
  // The deep under-tone of the wake: a little darker, a little less wide, fading before the pale body.
  vapour: g([[0, '#9a968e', 0], [0.03, '#8a867f', 0.65], [0.2, VAPOUR, 0.5], [0.6, VAPOUR_DEEP, 0.3], [1, VAPOUR_DEEP, 0]]),
  thread: g([[0, '#f4f0ea', 0], [0.05, '#e4e6ea', 0.9], [FLIGHT / (FLIGHT + THREAD), '#c8ccd2', 0.6], [1, '#c8ccd2', 0]]),
  streak: g([[0, P[3], 0], [0.1, P[3], 1], [0.7, P[3], 1], [1, P[3], 0]]),
  head_back: g([[0, '#3a2a20', 0.95], [1, '#3a2a20', 0.95]]),
  head: g([[0, P[4], 1], [1, P[4], 1]]),
  dust: g([[0, DUST, 0], [0.06, DUST, 0.75], [0.5, '#7a6e62', 0.45], [1, '#827870', 0]]),
  chips: g([[0, '#e0c49a', 1], [0.1, '#94846e', 1], [0.85, '#7a6c5c', 1], [1, '#7a6c5c', 0]]),
  hit_flash: g([[0, '#ffffff', 1], [0.4, P[4], 0.9], [1, P[3], 0]]),
  hit_smoke: g([[0, '#4a3a30', 0], [0.05, '#3a302a', 0.75], [0.4, '#45403c', 0.45], [1, '#4e4a48', 0]]),
  hit_core: g([[0, '#ffffff', 1], [0.5, P[4], 0.9], [1, P[3], 0]]),
  hit_spray: g([[0, '#ffffff', 1], [0.3, '#fff0c8', 1], [0.7, '#f2b060', 0.9], [1, '#9a4a1c', 0]]),
  sparks: g([[0, '#ffffff', 1], [0.1, '#fff0c8', 1], [0.4, '#f2b060', 1], [0.8, '#9a4a1c', 0.8], [1, '#6a3010', 0]]),
};
const SPARK_JETS: [string, number, Vec3][] = [
  ['sparks', 26, [1.1, 1.3, 0.3]],
  ['sparks_b', 14, [1.3, -0.6, -0.5]],
  ['sparks_c', 10, [-1.6, 1.6, 0.4]],
];
for (const [id] of SPARK_JETS.slice(1)) look[id] = look.sparks!;
/** Each run its own value, so the trail is not one flat grey: fresh vapour light, older runs darker, unevenly. */
const RUN_TONES: [string, string][] = [['#6a5646', '#3e342e'], ['#6e655c', '#46413c'], ['#7c8086', '#55595e'], ['#9098a2', '#646b74']];
/** Wisps per step in each run: dense hot gas at the muzzle, thinner downrange. */
const RUN_COUNT = [11, 8, 6, 5];
const RUN_SIZE: [number, number][] = [[0.05, 0.085], [0.04, 0.07], [0.035, 0.06], [0.03, 0.05]];
VAPOUR_RUNS.forEach((_, k) => {
  const [fresh, old] = RUN_TONES[k]!;
  const a0 = k === 0 ? 0.8 : 0.7 - k * 0.06;
  look[`vapour_${k}`] = g([[0, fresh, 0], [0.03, fresh, a0], [0.25, fresh, a0 * 0.8], [0.6, old, a0 * 0.5], [1, old, 0]]);
});
// The shade: a darker under-layer of vapour sagging just below the line, so the contrail has a lit top and a shadowed belly.
look.vapour_shade = g([[0, '#4e4a46', 0], [0.05, '#3e3c3c', 0.4], [0.5, '#3a3a3e', 0.25], [1, '#3a3a3e', 0]]);

const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
const ride = { anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [{ time: 0, count: 1 }], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };

const emitters: Emitter[] = [
  // ---- residue first ----
  {
    id: 'muzzle_smoke', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, bursts: [{ time: 0.02, count: 9 }], maxParticles: 12,
    lifetime: [0.9, 1.3], speed: [0.15, 0.5], size: [0.14, 0.24], rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', velocity: [0.7, 0.2, 0.25], colorOverLifetime: [], noise: { strength: 0.08, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.9]],
    render: { mode: 'stretched', stretch: 0.6, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  },
  {
    id: 'vapour_shade', phase: 'travel', anchor: 'projectile', aim: true, loop: false, rate: 0, maxParticles: 80,
    bursts: STEPS.filter((_, j) => j % 2 === 0).map((time) => ({ time, count: 5 })),
    lifetime: [1.1, 1.8], speed: [0.0, 0.05], size: [0.04, 0.07], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [0.28, -0.05, 0], noise: { strength: 0.08, frequency: 0.9, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.15, 1.3], [0.5, 2.6], [1, 3.6]],
    render: { mode: 'stretched', stretch: 1.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  },
  // The contrail: four stretches of it (muzzle end first), each a dense run of small vapour wisps burst on the round's
  // path every step; the stretches nearer the muzzle die sooner, so the trail goes from the start end.
  ...VAPOUR_RUNS.map((life, k): Emitter => ({
    id: `vapour_${k}`, phase: 'travel', anchor: 'projectile', aim: true, loop: false, rate: 0, maxParticles: 160,
    bursts: STEPS.filter((_, j) => Math.floor((j * VAPOUR_RUNS.length) / STEPS.length) === k).map((time) => ({ time, count: RUN_COUNT[k]! })),
    lifetime: life, speed: [0.0, 0.07], size: RUN_SIZE[k]!, rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [0.3, 0.035, 0], noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.4, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.12, 1.3], [0.5, 3], [1, 4.4]],
    // Stretched along their drift (the flight line), so neighbours overlap into one sheared streak, never round puffs.
    render: { mode: 'stretched', stretch: 1.7, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  })),
  {
    // The thread: one continuous thin ribbon of fresh vapour along the line, its oldest (muzzle) end thinning first.
    id: 'thread', phase: 'travel', anchor: 'projectile', ...once(), lifetime: FLIGHT + THREAD, size: 0.022, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [],
    trail: { lifetime: THREAD / (FLIGHT + THREAD), width: [[0, 0.5], [0.15, 1], [1, 1.8]], colorOverTrail: g([[0, '#ffffff', 1], [0.3, '#ffffff', 0.55], [1, '#ffffff', 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 0 },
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
    // Muzzle flash: a few hot tongues torn forward and out at uneven angles (never a disc), over a warm core.
    id: 'muzzle_flash', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, bursts: [{ time: 0.03, count: 4 }],
    maxParticles: 6, lifetime: [0.06, 0.09], speed: [0.6, 1.4], size: [0.06, 0.09], shape: { type: 'cone', angle: 35, radius: 0.01 },
    space: 'local', velocity: [1.2, 0.05, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.18, texture: 'spark', blend: 'additive', intensity: 3, order: 1 },
  },
  {
    // A short hot streak right behind the round (FXIR trail, about 0.04 s of flight).
    id: 'streak', phase: 'travel', anchor: 'projectile', ...once(), lifetime: FLIGHT + 0.06, size: 0.035, shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    trail: { lifetime: 0.05 / (FLIGHT + 0.06), width: [[0, 1], [0.5, 0.6], [1, 0]], colorOverTrail: g([[0, '#ffffff', 1], [0.5, '#ffffff', 0.6], [1, '#ffffff', 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    id: 'head_back', phase: 'travel', ...ride, size: 0.13, velocity: [2, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.16, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'head', phase: 'travel', ...ride, size: 0.075, velocity: [2, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.2, texture: 'spark', blend: 'additive', intensity: 3.6, order: 2 },
  },
  // ---- impact ----
  {
    // A dark scorch of burnt gas blown through the target: the backing that makes the flash read on light ground.
    id: 'hit_smoke', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], maxParticles: 10,
    lifetime: [0.8, 1.1], speed: [0.2, 0.6], size: [0.18, 0.28], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [0.3, 0.35, 0], noise: { strength: 0.06, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 1.7]],
    render: { mode: 'stretched', stretch: 0.6, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: 0 },
  },
  {
    // The contact flash: hot streaks torn out of the hit at uneven angles, the brightest thing in the effect.
    id: 'hit_flash', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, bursts: [{ time: 0, count: 7 }], maxParticles: 9,
    lifetime: [0.18, 0.26], speed: [0.8, 2.2], size: [0.08, 0.12], shape: { type: 'sphere', radius: 0.02 },
    space: 'local', velocity: [1.0, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'additive', intensity: 3.4, order: 3 },
  },
  {
    id: 'hit_core', phase: 'impact', anchor: 'target', aim: true, ...once(0), lifetime: 0.22, size: 0.2, shape: { type: 'point' },
    space: 'local', velocity: [0.6, 0.05, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'spark', blend: 'additive', intensity: 3, order: 3 },
  },
  {
    // A dense white-hot spray punched out of the far side, long streaks that arc down.
    id: 'hit_spray', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, bursts: [{ time: 0, count: 50 }], maxParticles: 54,
    lifetime: [0.2, 0.36], speed: [0.5, 1.5], size: [0.018, 0.03], shape: { type: 'cone', angle: 40, radius: 0.02 }, space: 'world',
    velocity: [0.9, 0.7, 0], gravity: 9.8, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.07, texture: 'spark', blend: 'additive', intensity: 2.8, order: 3 },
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
