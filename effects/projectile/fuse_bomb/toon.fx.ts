// projectile/fuse_bomb, toon: a classic round cartoon bomb lobbed from `from` on a high arc onto `to` (damage
// intensity, fire). Anticipation: the bomb sits in the hand and its fuse catches: a small outlined star pops at the fuse
// tip and it starts to spit sparks. Travel: the bomb tumbles end over end (the fuse swings round it, forward, about one
// and a half turns): a round iron body (dark outline shell, an ember-red rim, slate iron, a dark shadow crescent on its
// underside fixed to the light while the fuse turns), a dark neck and a
// rope fuse standing off it, a re-rolled four-point star sputtering at the fuse tip, short sparks spat off the fuse and a
// thin smoke thread of small grey puffs left on the arc. Impact (its own: a cartoon blast): an outlined six-ray flash,
// a lobed fireball in three bands round a hot heart, a ring of outlined smoke puffs thrown out, iron shell chunks
// thrown up and falling, hot sparks, and a spiky scorch on the ground. Linger: smoke puffs rising and embers falling.
// Light-background read: every shape is alpha with the ramp's darkest stop as its outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
/** Bomb iron, dark to light: shadow, body, shell chunks (a cool slate so the hot fuse and rim pop). */
const IRON = ['#22202c', '#4a4860', '#6e6c88'] as const;
/** Rope fuse. */
const ROPE = '#b0844e';
/** Smoke: low-saturation warm greys, dark to light (the outro sits below the hot burst). */
const SMOKE = ['#3e3834', '#655d56', '#968c82'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  scorch: bandsAt([[0, p[0], 0], [0.05, p[0], 0.85], [0.6, p[0], 0.6], [0.85, p[0], 0.3]]),
  thread: bandsAt([[0, SMOKE[2], 0.9], [0.35, SMOKE[1], 0.75], [0.7, SMOKE[0], 0.45]]),
  smoke_outline: bandsAt([[0, p[0], 0.95], [0.5, SMOKE[0], 0.8]]),
  smoke: bandsAt([[0, p[3], 1], [0.12, SMOKE[2], 0.95], [0.45, SMOKE[1], 0.85], [0.8, SMOKE[0], 0.6]]),
  linger: bandsAt([[0, SMOKE[1], 0.8], [0.45, SMOKE[0], 0.6], [0.8, SMOKE[0], 0.3]]),
  fspark: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  embers: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  chunks: bandsAt([[0, IRON[2], 1], [0.5, IRON[1], 1]]),
  neck_outline: bandsAt([[0, p[0], 1]]),
  neck: bandsAt([[0, IRON[1], 1]]),
  fuse_outline: bandsAt([[0, p[0], 1]]),
  fuse: bandsAt([[0, ROPE, 1]]),
  b_outline: bandsAt([[0, p[0], 1]]),
  b_rim: bandsAt([[0, p[1], 1]]),
  b_body: bandsAt([[0, IRON[1], 1]]),
  b_shade: bandsAt([[0, IRON[0], 1]]),
  tip_outline: bandsAt([[0, p[0], 1]]),
  tip: bandsAt([[0, p[4], 1]]),
  burst_outline: bandsAt([[0, p[0], 1]]),
  burst: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
  burst_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
/** Emitters that share a look: `fuse@3` and `b_body_hold` take `fuse` and `b_body`. */
const key = (id: string) => id.split('@')[0]!.replace(/_(hand)$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const sprite = (texture: 'disc' | 'crescent' | 'star' | 'flash' | 'puff', order: number): Emitter['render'] =>
  ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });

type Phase = 'anticipation' | 'travel';
type Anchor = 'source' | 'projectile';

/** Bomb body diameter (m). */
const B = 0.62;
/** The round body, riding its anchor, re-spawned every frame; the shading crescents keep to the light. */
function body(phase: Phase, anchor: Anchor): Emitter[] {
  const suffix = phase === 'anticipation' ? '_hand' : '';
  const ride = { phase, anchor, loop: true, rate: 60, bursts: [{ time: 0, count: 1 }], maxParticles: 4, lifetime: 0.03, speed: 0,
    shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
  return [
    { id: `b_outline${suffix}`, ...ride, size: B + 0.09, render: sprite('disc', 2) },
    { id: `b_rim${suffix}`, ...ride, size: B + 0.03, render: sprite('disc', 2) },
    { id: `b_body${suffix}`, ...ride, size: B - 0.02, render: sprite('disc', 2) },
    { id: `b_shade${suffix}`, ...ride, size: B - 0.02, rotation: 225, render: sprite('crescent', 3) },
  ];
}

/** Fuse geometry: the neck and the rope stand off the body's edge along the pose's axis. */
const NECK = { w: 0.16, l: B / 2 + 0.07 };
const FUSE = { w: 0.06, l: B / 2 + 0.24 };
const TIP = FUSE.l - 0.01;
const DRIFT = 0.01;
/**
 * The fuse spark: stars ride out from the centre along the fuse under the body (so the body hides them) and die at the
 * tip; only the ones past the body's edge show, sputtering along the outer fuse.
 */
const TIP_LIFE = 4 * STEP;

/**
 * A burst time that fires on the simulation step at `t`: a burst fires once the emitter's clock reaches its time, so a
 * time rounded up past the step (1/60 is not exact) would fire a step late; aim a hair before it.
 */
const at = (t: number) => Math.max(0, Math.round((t - 0.002) * 1e4) / 1e4);

/**
 * One held pose of the fuse: neck and rope bands along `angle` (degrees in the screen plane), from `time`
 * (phase-relative) for `steps` simulation steps, with its fuse spark.
 */
function pose(k: string, phase: Phase, anchor: Anchor, time: number, steps: number, angle: number): Emitter[] {
  const a = (angle * Math.PI) / 180;
  const dir: [number, number, number] = [Math.cos(a), Math.sin(a), 0];
  // One burst per simulation step of the pose (each band lives a step and a half), so the pose shows on exactly its steps.
  const stepBursts = Array.from({ length: steps }, (_, j) => ({ time: at(time + j * STEP), count: 1 }));
  // A stretched band keeps its head at the particle and grows back against its drift: drift toward the centre.
  const band = (id: string, width: number, length: number, order: number): Emitter => ({
    id: `${id}@${k}`, phase, anchor, loop: false, rate: 0, bursts: stepBursts, maxParticles: 3,
    lifetime: 1.5 * STEP, speed: 0, size: width, shape: { type: 'point' }, space: 'local',
    velocity: [-dir[0] * DRIFT, -dir[1] * DRIFT, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: (length - width) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1, order },
  });
  const v = TIP / TIP_LIFE;
  const tip = (id: string, size: [number, number]): Emitter => ({
    id: `${id}@${k}`, phase, anchor, loop: false, rate: 0, bursts: stepBursts, maxParticles: 5, lifetime: TIP_LIFE,
    speed: 0, size, rotation: [0, 90], shape: { type: 'point' }, space: 'local',
    velocity: [dir[0] * v, dir[1] * v, 0], colorOverLifetime: [],
    render: sprite('star', 1),
  });
  return [
    band('fuse_outline', FUSE.w + 0.04, FUSE.l + 0.02, 1),
    band('fuse', FUSE.w, FUSE.l, 1),
    band('neck_outline', NECK.w + 0.05, NECK.l + 0.025, 1),
    band('neck', NECK.w, NECK.l, 1),
    tip('tip_outline', [0.26, 0.34]), tip('tip', [0.18, 0.24]),
    {
      // Short sparks spat off the fuse: born under the body, flung out along the fuse (no outline: sparks).
      id: `fspark@${k}`, phase, anchor, loop: false, rate: 0, maxParticles: 8,
      bursts: stepBursts,
      lifetime: [0.1, 0.14], speed: [0.6, 1.4], size: [0.045, 0.06], shape: { type: 'sphere', radius: 0.02 },
      space: 'world', velocity: [dir[0] * 3.4, dir[1] * 3.4, 0], gravity: 4, colorOverLifetime: [],
      sizeOverLifetime: [[0, 1], [1, 0.5]],
      render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    },
  ];
}

// Timeline (seconds).
const ANTIC = 0.15;
const POSE_STEPS = 3;
const POSES = 12;
const TRAVEL = POSES * POSE_STEPS * STEP; // 0.6
const IMPACT_END = ANTIC + TRAVEL + 0.2;
const DURATION = IMPACT_END + 0.5;
// Tumble: forward (clockwise as it flies right), about one and a half turns over the flight.
const travelPoses = Array.from({ length: POSES }, (_, k) =>
  pose(String(k), 'travel', 'projectile', k * POSE_STEPS * STEP, POSE_STEPS, 110 - k * 45)).flat();
// In the hand: the fuse up and back, lit from 0.03 s.
const HAND_STEPS = Math.round(ANTIC / STEP);
const handPose = pose('hand', 'anticipation', 'source', 0, HAND_STEPS, 110);

// Draw order: -1 the scorch; 0 the smoke thread, impact smoke, linger, small stretched sparks and chunks;
// 1 the fuse (neck and rope, under the body), its spat sparks and its star; 2 the bomb discs; 3 its shading crescent; 5 the blast (fireball, flash) over everything.
const emitters: Emitter[] = [
  {
    // A spiky scorch left on the ground under the blast.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.66, size: 1.5, rotation: 20,
    shape: { type: 'point' }, space: 'world', velocity: [0, -59, 0], colorOverLifetime: [],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [0.8, 1], [1, 0.6]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Smoke thread: small grey puffs left on the arc behind the tumbling bomb, rising and swelling.
    id: 'thread', phase: 'travel', anchor: 'projectile', loop: true, rate: 36, bursts: [], maxParticles: 24,
    lifetime: [0.45, 0.6], speed: [0, 0.06], size: [0.11, 0.15], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.7, 1.4], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Blast smoke: outlined puffs thrown out round the blast, slowing, then shrinking away.
    id: 'smoke_outline', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    lifetime: 0.42, speed: 2.6, size: 0.56, bursts: [{ time: 0.03, count: 8 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    lifetime: 0.42, speed: 2.6, size: 0.46, bursts: [{ time: 0.03, count: 8 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.12 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: smoke puffs rising off the blast, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.4, 0.48], speed: [0.15, 0.3], size: [0.42, 0.52], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.75, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Iron shell chunks thrown up out of the blast, falling.
    id: 'chunks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.42, 0.55], speed: [2.4, 3.4], size: [0.13, 0.18], bursts: [{ time: 0.02, count: 7 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 60, radius: 0.1 }, space: 'world', gravity: 10, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    render: sprite('star', 0),
  },
  {
    // Hot sparks sprayed out of the blast (no outline: sparks).
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.14, 0.2], speed: [4.2, 5.6], size: [0.06, 0.08], bursts: [{ time: 0, count: 14 }],
    shape: { type: 'circle', radius: 0.06 }, space: 'world', gravity: 4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: embers dropping out of the smoke.
    id: 'embers', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.3, 0.4], speed: [0.6, 1.2], size: [0.06, 0.08], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 1, 0], gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...handPose,
  ...travelPoses,
  ...body('anticipation', 'source'),
  ...body('travel', 'projectile'),
  {
    // Blast: an outlined lobed fireball in three bands round a hot heart, popping past full size, then shrinking away.
    id: 'burst_outline', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 0.22, size: 1.45, rotation: 30,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.2, 1.15], [0.5, 1], [1, 0.15]],
    render: sprite('puff', 5),
  },
  {
    id: 'burst', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 0.22, size: 1.25, rotation: 30,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.2, 1.15], [0.5, 1], [1, 0.15]],
    render: sprite('puff', 5),
  },
  {
    id: 'burst_hot', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 0.15, size: 0.7, rotation: 75,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.25, 1.2], [0.6, 0.9], [1, 0.1]],
    render: sprite('puff', 5),
  },
  {
    // Outlined six-ray flash at a slant, popping past full size, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.1, size: 1.9, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: sprite('flash', 5),
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.1, size: 1.55, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: sprite('flash', 5),
  },
];

export default defineEffect({
  id: 'projectile/fuse_bomb',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: Math.round(DURATION * 1e4) / 1e4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: Math.round((ANTIC + TRAVEL) * 1e4) / 1e4 },
    { name: 'impact', start: Math.round((ANTIC + TRAVEL) * 1e4) / 1e4, end: Math.round(IMPACT_END * 1e4) / 1e4 },
    { name: 'linger', start: Math.round(IMPACT_END * 1e4) / 1e4, end: Math.round(DURATION * 1e4) / 1e4 },
  ],
  motion: { kind: 'arc', height: 0.9 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[key(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[key(e.id)]! })),
  feel: { hitstop: { seconds: 0.06 }, shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.16 }] },
});
