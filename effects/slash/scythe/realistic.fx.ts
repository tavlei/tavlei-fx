// slash/scythe, realistic: a wide, low reaping sweep. A dim steel glint of the blade raised high behind the attacker, then
// the blade sweeps along a big ellipse tilted toward the camera: from behind the attacker, down past the floor in front,
// and up into the target. The blade is ONE tapered curved stroke: a fat hot head (texture `streak`, round head leading)
// over a long thin tail that runs all the way back along the sweep and fades toward its far end, a dark steel body under
// it so it reads on a light background, and a wide ragged air smear. When the head bites the target a soft flare
// stretched along the blade blooms (the brightest frame), the tail erodes from its far end forward, dense sparks fly up
// off the rising blade and fall, angular grit chips are mown up off the floor along the low front, and grey-brown dust
// is left drifting along the sweep. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry, type Vec3 } from '../../../spec/src/bands';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** Phase start of `impact` (s); burst times below are effect seconds, converted with `at`. */
const T_IMPACT = 0.07;
const at = (t: number) =>
  t < T_IMPACT ? { phase: 'anticipation' as const, time: t } : { phase: 'impact' as const, time: t - T_IMPACT };
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** An unseen carrier fires its sub emitters about LEAD after its own burst (toon scythe, same rig). */
const LEAD = 0.08;
const CARRY = 0.035;

/** Sweep ellipse: centre (from the attacker, +x toward the target), radius, tilt of its plane toward the camera. */
const CENTRE: Vec3 = [0.72, -0.03, 0];
const R = 1.3;
const TILT = 36;
/** Angle 0 points at the target, 90 is the low front, 180 is behind the attacker. The tail runs back to TAIL_END. */
const TAIL_END = 232;
/** Head angle per sweep step and when it shows (effect seconds); the last step bites the target and holds. */
const STEPS: [head: number, t: number][] = [[118, 0.165], [56, 0.215], [4, 0.265]];
const T_HIT = STEPS[STEPS.length - 1]![1];
const crescent = (radius: number, width: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width, arc, segments: 128 });

const gradients: Record<string, Gradient> = {
  hidden: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
  windup: g([0, '#f2d8b0', 0.55], [0.5, '#c8a070', 0.3], [1, '#8a6a48', 0]),
  windup_body: g([0, '#3a3530', 0.45], [0.5, '#4a423a', 0.3], [1, '#4a423a', 0]),
  // moving steps: on for their frame only
  step_head: g([0, '#fff6e4', 0.9], [0.5, '#f6dcb0', 0.7], [1, '#e0a868', 0]),
  step_head_body: g([0, '#3a3530', 0.9], [0.5, '#4a423a', 0.7], [1, '#4a423a', 0]),
  head_body: g([0, '#3a3530', 0.85], [0.4, '#4a423a', 0.6], [1, '#4a423a', 0]),
  step_body: g([0, '#3a3530', 0.9], [0.5, '#4a423a', 0.7], [1, '#4a423a', 0]),
  step_smear: g([0, '#5a544c', 0.45], [0.5, '#5a544c', 0.3], [1, '#5a544c', 0]),
  // the blade at the bite: white-hot head, held, then eroded
  head: g([0, '#fff2dc', 0.9], [0.25, '#f2c98a', 0.8], [0.6, '#e0a868', 0.45], [1, '#a86a38', 0]),
  tail_far: g([0, '#e0a868', 0.75], [0.3, '#c88a4a', 0.45], [0.6, '#a86a38', 0.2], [1, '#6e5a4a', 0]),
  tail: g([0, '#f6dcb0', 0.85], [0.3, '#e0a868', 0.6], [0.65, '#c88a4a', 0.3], [1, '#a86a38', 0]),
  body: g([0, '#3a3530', 0.95], [0.4, '#4a423a', 0.7], [1, '#4a423a', 0]),
  smear: g([0, '#5a544c', 0], [0.06, '#5a544c', 0.72], [0.45, '#5a544c', 0.38], [1, '#4a443e', 0]),
  air: g([0, '#ffffff', 0], [0.1, '#ffffff', 0.9], [0.5, '#ffffff', 0.6], [1, '#ffffff', 0]),
  bite: g([0, '#ffffff', 1], [0.3, '#fff6e4', 0.85], [0.7, '#f6dcb0', 0.3], [1, '#e0a868', 0]),
  flare_core: g([0, '#fff6e4', 0.8], [0.4, '#f6dcb0', 0.5], [1, '#e0a868', 0]),
  flare: g([0, '#ffffff', 1], [0.3, '#fff6e4', 0.9], [0.7, '#f6dcb0', 0.35], [1, '#e0a868', 0]),
  sparks: g([0, '#fff6dc', 1], [0.25, '#ffc860', 1], [0.6, '#e0661c', 0.9], [1, '#7a1e08', 0]),
  spark_tails: g([0, '#4a423a', 0], [0.15, '#4a423a', 0.55], [0.7, '#4a423a', 0.35], [1, '#4a423a', 0]),
  chips: g([0, '#9a8874', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
  grit: g([0, '#8c7e70', 0], [0.08, '#8c7e70', 0.7], [0.6, '#665c50', 0.45], [1, '#665c50', 0]),
  dust: g([0, '#7a6c5e', 0], [0.1, '#7a6c5e', 0.4], [0.45, '#8c7e70', 0.22], [1, '#8c7e70', 0]),
};
const keyOf = (id: string) => (id.endsWith('_carrier') ? 'hidden' : id.replace(/(_\d+)+$/, ''));

interface Piece { id: string; from: number; to: number; width: number; dr: number; tex: 'streak' | 'soft_circle'; blend: 'additive' | 'alpha'; intensity: number; material?: string; dyaw?: number; life?: number }
/** The blade with its head at angle `h`, back to front: smear, dark body, long thin tail, fat head. */
const pieces = (h: number, last: boolean): Piece[] => {
  const end = last ? TAIL_END : Math.min(TAIL_END, h + 150);
  const p = last ? '' : 'step_';
  return [
    // air bent by the sweep: a wide refraction band along the whole stroke (last pose only)
    ...(last ? [{ id: 'air', from: end + 8, to: h - 2, width: 0.85, dr: 0.16, tex: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1, material: 'air_bend', dyaw: 4, life: 0.45 }] : []),
    { id: `${p}smear`, from: end + 6, to: h - 2, width: 0.62, dr: 0.12, tex: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks', dyaw: 3 },
    { id: `${p}body`, from: end, to: h - 4, width: 0.5, dr: 0.03, tex: 'soft_circle', blend: 'alpha', intensity: 1, material: last ? 'body_erode' : undefined },
    { id: `${p}head_body`, from: h + 80, to: h - 6, width: 0.54, dr: 0.04, tex: 'soft_circle', blend: 'alpha', intensity: 1, material: last ? 'body_erode' : undefined },
    // the tail in two overlapping lengths, so it thins and dims toward its far end instead of ending in a hard tip
    ...(last ? [{ id: 'tail_far', from: end, to: h + 85, width: 0.16, dr: 0, tex: 'soft_circle' as const, blend: 'additive' as const, intensity: 0.55, material: 'tail_erode' }] : []),
    { id: `${p}tail`, from: last ? h + 160 : end, to: h - 3, width: 0.2, dr: 0, tex: 'streak', blend: 'additive', intensity: 1.3, material: last ? 'tail_erode' : undefined },
    { id: `${p}head`, from: h + 95, to: h - 6, width: 0.34, dr: 0, tex: 'streak', blend: 'additive', intensity: last ? 1.5 : 1.2, material: last ? 'blade_erode' : undefined },
    // the bite: the last stretch of the blade itself flares white-hot for 1-2 frames, a bright arc hugging the tip
    // (the brightest moment; never a disc)
    ...(last ? [{ id: 'bite', from: h + 70, to: h - 7, width: 0.2, dr: 0.01, tex: 'soft_circle' as const, blend: 'additive' as const, intensity: 2.6, life: 0.1 }] : []),
  ];
};

/** One sweep step: an unseen carrier flies to the centre and fires every piece of the blade there. */
const step = (i: number): Emitter[] => {
  const [h, t] = STEPS[i]!;
  const last = i === STEPS.length - 1;
  const parts: Emitter[] = pieces(h, last).filter((q) => q.id !== 'step_tail').map((q) => ({
    id: `${q.id}_${i}`,
    sub: true, anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 1, speed: 0, size: 1,
    lifetime: q.life ?? (last ? (q.id === 'smear' ? 0.5 : 0.4) : 0.06), bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    // yaw turns the crescent (centred on +x) so its middle sits at the piece's mid angle; tilt lays the plane down. The
    // extra half turn about x mirrors the crescent's u, so the streak's round head leads (sits at the head end) and its
    // point trails back along the sweep: Rx(t) Ry(-m) Rx(180) = Rx(t + 180) Ry(m).
    rotation3d: [TILT + 180, (q.from + q.to) / 2 - (q.dyaw ?? 0), 0], colorOverLifetime: [],
    sizeOverLifetime: last ? [[0, 0.99], [0.2, 1], [1, 1.015]] : [[0, 1], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(R + q.dr, q.width, q.from - q.to), texture: q.tex, blend: q.blend, intensity: q.intensity, cull: 'none',
      ...(q.material ? { material: q.material } : {}) },
  }));
  const c = at(t - LEAD);
  const carrier: Emitter = {
    id: `step_${i}_carrier`, phase: c.phase, anchor: 'source', aim: true, ...once(c.time),
    lifetime: CARRY, size: 0.02, shape: { type: 'point' }, space: 'local', velocity: carry(CENTRE, CARRY),
    colorOverLifetime: [], subEmitters: parts.map((p) => ({ trigger: 'death' as const, emitter: p.id })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  };
  return [carrier, ...parts];
};

/** A point on the sweep ellipse, relative to the attacker. */
const onSweep = (deg: number, lift = 0): Vec3 => {
  const a = (deg * Math.PI) / 180, s = Math.sin((TILT * Math.PI) / 180), c = Math.cos((TILT * Math.PI) / 180);
  return [CENTRE[0] + R * Math.cos(a), CENTRE[1] - R * Math.sin(a) * s + lift, R * Math.sin(a) * c];
};
/** Dust and grit mown up along the low front of the sweep as the head passes. */
const MOWN: [deg: number, t: number, i: number][] = [[140, 0.17, 0], [100, 0.2, 1], [62, 0.24, 2]];
const mown: Emitter[] = MOWN.flatMap(([deg, t, i]) => {
  const dust: Emitter = {
    id: `dust_${i}`, sub: true, anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 9,
    lifetime: [0.8, 1.15], speed: [0.02, 0.08], size: [0.08, 0.2], bursts: [{ time: 0, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0.34, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.05], [1, 1.7]], noise: { strength: 0.12, frequency: 1.2, scrollSpeed: 0.3, octaves: 2 },
    render: { mode: 'stretched', stretch: 0.9, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  };
  const grit: Emitter = {
    id: `grit_${i}`, sub: true, anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.55, 0.8], speed: [0.8, 1.8], size: [0.05, 0.1], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0.45, 1.6, 0.1], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 }, colorOverLifetime: [],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: { file: 'textures/procedural/rock_chips.png' }, blend: 'alpha', intensity: 1 },
  };
  const c = at(t - LEAD);
  const carrier: Emitter = {
    id: `mown_${i}_carrier`, phase: c.phase, anchor: 'source', aim: true, ...once(c.time),
    lifetime: CARRY, size: 0.02, shape: { type: 'point' }, space: 'local', velocity: carry(onSweep(deg, 0.05), CARRY),
    colorOverLifetime: [], subEmitters: [{ trigger: 'death', emitter: dust.id }, { trigger: 'death', emitter: grit.id }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  };
  return [carrier, dust, grit];
});

const HIT = at(T_HIT + 0.004);
/** Direction of the blade at the bite (moving up and on, toward -angle): along the ellipse tangent at angle ~4. */
const RISE: Vec3 = [0.2, 1, 0];
const spray = {
  phase: HIT.phase, anchor: 'target' as const, aim: true, loop: false, rate: 0, maxParticles: 34,
  bursts: [{ time: HIT.time, count: 20 }, { time: HIT.time + 0.035, count: 10 }], lifetime: [0.3, 0.6] as [number, number],
  speed: [1.0, 2.8] as [number, number], shape: { type: 'cone' as const, angle: 38, radius: 0.08 }, space: 'world' as const,
  velocity: [RISE[0] * 1.6, RISE[1] * 1.6, 0] as Vec3, gravity: 9.8,
  collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 }, colorOverLifetime: [],
};

const emitters: Emitter[] = [
  ...mown,
  {
    // anticipation: the blade raised high behind the attacker, a dim steel glint on its hooked edge
    id: 'windup_body', phase: 'anticipation', anchor: 'source', aim: true, ...once(0), lifetime: 0.1, size: 1,
    rotation3d: [84, -128, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: crescent(0.98, 0.3, 80), texture: 'streak', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(0), lifetime: 0.1, size: 1,
    rotation3d: [84, -128, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: crescent(0.96, 0.2, 72), texture: 'streak', blend: 'additive', intensity: 1.3, cull: 'none' },
  },
  ...STEPS.flatMap((_, i) => step(i)),
  {
    // a small hot core where the tip meets the target, inside the flaring arc
    id: 'flare_core', phase: HIT.phase, anchor: 'target', ...once(HIT.time), lifetime: 0.07, size: 0.24,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4 },
  },
  // metal sparks thrown up off the rising blade, arcing over and falling; dark tails so they read on a light background
  { ...spray, id: 'spark_tails', size: [0.03, 0.045], render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 } },
  { ...spray, id: 'sparks', size: [0.016, 0.03], render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.6 } },
  {
    // chips knocked off at the bite: angular, arcing, bounce once and settle
    id: 'chips', phase: HIT.phase, anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 9,
    bursts: [{ time: HIT.time + 0.01, count: 8 }], lifetime: [0.7, 1.0], speed: [0.4, 1.3], size: [0.06, 0.11], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', colorOverLifetime: [], velocity: [0.3, 1.9, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: { file: 'textures/procedural/rock_chips.png' }, blend: 'alpha', intensity: 1 },
  },
];

const fan = (): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, gradients[keyOf(e.id)]!]));

export default defineEffect({
  id: 'slash/scythe',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: 0.7 },
    { name: 'dissipation', start: 0.7, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: fan() } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan()[e.id]! })),
  materials: {
    smear_streaks: {
      nodes: [
        { node: 'distortion', strength: 0.14, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#5a544c', a: 1 }, { t: 0.5, color: '#7a7268', a: 1 }, { t: 1, color: '#a49a8e', a: 1 },
        ] },
        // no soft-particle fade: the sweep runs along the floor and would vanish into it
      ],
    },
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 6, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#e07a30' },
      ],
    },
    // the tail goes first: a coarser, earlier erosion
    tail_erode: {
      nodes: [
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 2, seed: 13 },
        { node: 'dissolve', from: 0.1, to: 1, edge: 0.05, edgeColor: '#c88a4a' },
      ],
    },
    body_erode: {
      nodes: [
        { node: 'noise', scale: 2, scroll: [0, 0], octaves: 3, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.85, edge: 0.1, edgeColor: '#2a2420' },
      ],
    },
    air_bend: { nodes: [{ node: 'refraction', strength: 0.012, scale: 6, scroll: [0, 0.3], source: 'noise' }] },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.5, scroll: [0, 0.04], octaves: 3, seed: 3 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#4a4038', a: 1 }, { t: 0.5, color: '#857868', a: 1 }, { t: 1, color: '#b8aa98', a: 1 },
        ] },
        { node: 'dissolve', from: 0.15, to: 0.8, edge: 0.08, edgeColor: '#5a5048' },
        { node: 'soft', distance: 0.5 },
      ],
    },
  },
  lights: [
    { id: 'contact', anchor: 'target', phase: 'impact', color: '#f2dcc0', range: 1.4,
      intensity: [[0, 0], [0.26, 0.3], [0.29, 4], [0.45, 1], [0.7, 0]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 22, seconds: 0.2 }], hitstop: { seconds: 0.05 } },
});
