// slash/cleave, realistic (damage; fire, physical): a wide, flat, heavy half-circle sweep at waist height around the
// attacker. A dim steel glint behind the attacker on the near side, then the blade sweeps across the front, through the
// target and on to its far side in a near-horizontal plane tilted toward the camera, redrawn in short steps: a hot
// streak head (round end leading) over a dark steel body. It stops on the far side and leaves the heavy smear: a wide
// ragged air smear and dark body along the whole half circle, a long thin hot tail and the hot head, all eroding away
// by noise from the tail end, with a band of bent air over it. Fire: a sheet of flame torn off the blade along the
// smear (noise-eroded blackbody, hot inside, sooty at the edge), flame licks streaming on along the swing, embers riding
// the heat and a little soot (pre-lit plume flipbook) rising off the contact and outliving the swing. Physical: white-hot metal
// sparks thrown on along the swing with dark tails, angular chips arcing under gravity and settling, and a little brown
// dust (the same plume flipbook on a dark dust ramp) off the contact.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry, type Vec3 } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const PHYS: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const HIDDEN = g([0, '#000000', 0], [1, '#000000', 0]);
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;

/** Phase start of `impact` (s); emitter times below are effect seconds, converted with `at`. */
const T_IMPACT = 0.08;
const at = (t: number) =>
  t < T_IMPACT ? { phase: 'anticipation' as const, time: t } : { phase: 'impact' as const, time: t - T_IMPACT };
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Swing radius around the attacker (the target sits at yaw 0, 2 m away) and the tilt of the swing plane. */
const R = 1.95;
const TILT = 19;
const DEG = Math.PI / 180;
/** A point on the swing circle at yaw `d` (0 = at the target, + = far side, - = near side), relative to the attacker. */
const onSwing = (d: number, r = R, lift = 0): Vec3 =>
  [r3(r * Math.cos(d * DEG)), r3(r * Math.sin(d * DEG) * Math.sin(TILT * DEG) + lift), r3(-r * Math.sin(d * DEG) * Math.cos(TILT * DEG))];
/** Unit direction of the swing (head moving toward + yaw) at yaw `d`. */
const along = (d: number): Vec3 =>
  [r3(-Math.sin(d * DEG)), r3(Math.cos(d * DEG) * Math.sin(TILT * DEG)), r3(-Math.cos(d * DEG) * Math.cos(TILT * DEG))];
/** Euler that lays a crescent in the swing plane centred at yaw `m`, mirrored so the streak's round head (u = 1) sits at
 * its + yaw end and leads: Rx(T) Ry(m) Rx(180) = Rx(T + 180) Ry(-m). */
const lay = (m: number): [number, number, number] => [TILT + 180, r3(-m), 0];
const crescent = (radius: number, width: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width, arc: Math.round(arc), segments: 96 });

/** The smear's fixed tail (behind the attacker, near side) and the blade's head per step, with the time it shows. */
const TAIL = -100;
const STEPS: [head: number, t: number][] = [[-62, 0.09], [-26, 0.12], [10, 0.15], [40, 0.18]];
const T_END = STEPS[STEPS.length - 1]![1];
const HEAD = STEPS[STEPS.length - 1]![0];
/** The head passes the target (yaw 0) between steps 2 and 3. */
const T_HIT = 0.14;

const look = (p: Palette, fire: boolean): Record<string, Gradient> => {
  const steel = fire ? '#3a2420' : '#3a3530';
  const steel2 = fire ? '#4a2a22' : '#4a423a';
  return {
    hidden: HIDDEN,
    windup_body: g([0, steel, 0.5], [0.5, steel2, 0.35], [1, steel2, 0]),
    windup: g([0, fire ? '#ffcf8a' : '#f2d8b0', 0.55], [0.5, fire ? '#e07a30' : '#c8a070', 0.3], [1, p[1], 0]),
    // moving steps: on for their frame only
    step_body: g([0, steel, 0.85], [0.5, steel2, 0.6], [1, steel2, 0]),
    step_head: g([0, '#fff6e4', 0.95], [0.5, fire ? '#ffc860' : '#f6dcb0', 0.75], [1, p[2], 0]),
    // the held smear
    smear: g([0, '#5a544c', 0], [0.06, fire ? '#5a3e34' : '#5a544c', 0.7], [0.45, fire ? '#4a3a34' : '#5a544c', 0.35], [1, '#4a443e', 0]),
    body: g([0, steel, 0.9], [0.4, steel2, 0.65], [1, steel2, 0]),
    sheet: fire ? g([0, '#ffffff', 0.95], [0.12, '#ffd8a0', 0.9], [0.35, '#e07a3a', 0.75], [0.7, '#6a2a18', 0.35], [1, '#3e3430', 0]) : HIDDEN,
    tail: g([0, fire ? '#ee5a14' : '#a8a4a0', 0.8], [0.3, fire ? '#a3200c' : '#8a8680', 0.55], [0.65, fire ? '#6a2a18' : '#6a6660', 0.25], [1, '#4a4642', 0]),
    head: g([0, '#fffaf0', 1], [0.2, '#fff2c8', 0.95], [0.45, fire ? '#ffb23a' : '#f2c98a', 0.8], [0.75, fire ? '#ee5a14' : '#e0a868', 0.45], [1, p[1], 0]),
    air: g([0, '#ffffff', 0], [0.1, '#ffffff', 0.9], [0.5, '#ffffff', 0.6], [1, '#ffffff', 0]),
    // the bite at the target: one or two frames of near white
    bite: g([0, '#ffffff', 1], [0.35, p[4], 0.8], [0.7, p[3], 0.3], [1, p[2], 0]),
    // along the swing
    flame: fire ? g([0, '#ffffff', 0.9], [0.2, '#fff0d8', 0.85], [0.5, '#e8a070', 0.65], [0.8, '#6a3a2c', 0.3], [1, '#3e3430', 0]) : HIDDEN,
    sparks: fire
      ? g([0, '#fff2c8', 1], [0.25, '#ffb23a', 1], [0.6, '#ee5a14', 0.85], [1, '#7a1e08', 0])
      : g([0, '#fffaf0', 1], [0.2, '#ffc860', 1], [0.55, '#e0661c', 0.85], [1, '#7a1e08', 0]),
    spark_tails: g([0, '#3a2a22', 0], [0.12, '#3a2a22', 0.55], [0.7, '#3a2a22', 0.35], [1, '#3a2a22', 0]),
    embers: fire ? g([0, p[4], 0], [0.1, p[3], 1], [0.55, p[2], 0.9], [1, p[1], 0]) : HIDDEN,
    chips: fire
      ? g([0, p[3], 1], [0.15, '#c87a48', 1], [0.4, '#9a7462', 1], [0.85, '#9a7462', 1], [1, '#9a7462', 0])
      : g([0, '#f2dcc0', 1], [0.3, '#d8c0a2', 1], [0.85, '#b8a088', 1], [1, '#b8a088', 0]),
    // smoke (fire: soot rising) / dust (physical: brown, low): the plume flipbook's own lit value over a tint
    smoke: fire
      ? g([0, '#ffffff', 0], [0.1, '#ffffff', 0.6], [0.55, '#ffffff', 0.45], [1, '#ffffff', 0])
      : HIDDEN,
    dust: fire ? HIDDEN : g([0, '#ffffff', 0], [0.1, '#ffffff', 0.6], [0.55, '#ffffff', 0.42], [1, '#ffffff', 0]),
  };
};
const ELEMENTS = { fire: look(FIRE, true), physical: look(PHYS, false) };
const keyOf = (id: string) => (id.endsWith('_carrier') ? 'hidden' : id.replace(/(_\d+)+$/, ''));

const blade = { anchor: 'source' as const, aim: true, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

/** The sweep: each step a dark body and a hot head streak spanning back from the head; on for one frame. */
const steps: Emitter[] = STEPS.slice(0, -1).flatMap(([h, t], i) => {
  const c = at(t);
  const len = Math.min(78, h - TAIL);
  return [
    { ...blade, id: `step_body_${i}`, phase: c.phase, ...once(c.time), lifetime: 0.034, size: 1, rotation3d: lay(h - len / 2 + 2),
      render: { mode: 'mesh', mesh: crescent(R + 0.03, 0.46, len + 6), texture: 'streak', blend: 'alpha', intensity: 1, cull: 'none' } },
    { ...blade, id: `step_head_${i}`, phase: c.phase, ...once(c.time), lifetime: 0.034, size: 1, rotation3d: lay(h - len / 2),
      render: { mode: 'mesh', mesh: crescent(R, 0.3, len), texture: 'streak', blend: 'additive', intensity: 1.4, cull: 'none' } },
  ] as Emitter[];
});

/** The held smear at the end of the swing, back to front. */
const E = at(T_END);
const held = (id: string, from: number, to: number, width: number, dr: number, life: number, tex: 'streak' | 'soft_circle',
  blend: 'additive' | 'alpha', intensity: number, material?: string): Emitter => ({
  ...blade, id, phase: E.phase, ...once(E.time), lifetime: life, size: 1, rotation3d: lay((from + to) / 2),
  sizeOverLifetime: [[0, 0.99], [0.2, 1], [1, 1.012]],
  render: { mode: 'mesh', mesh: crescent(R + dr, width, to - from), texture: tex, blend, intensity, cull: 'none', ...(material ? { material } : {}) },
});
const smear: Emitter[] = [
  held('air', TAIL - 6, HEAD + 2, 0.9, 0.12, 0.55, 'soft_circle', 'alpha', 1, 'air_bend'),
  held('smear', TAIL - 4, HEAD + 3, 0.8, 0.12, 0.62, 'soft_circle', 'alpha', 1, 'smear_streaks'),
  held('body', TAIL + 4, HEAD + 3, 0.46, 0.03, 0.55, 'soft_circle', 'alpha', 1, 'body_erode'),
  held('sheet', TAIL + 6, HEAD + 2, 0.74, 0.1, 0.6, 'streak', 'alpha', 1.4, 'fire_sheet'),
  held('tail', TAIL, HEAD - 20, 0.2, 0, 0.45, 'streak', 'additive', 0.9, 'tail_erode'),
  held('head', HEAD - 55, HEAD + 4, 0.4, 0, 0.45, 'streak', 'additive', 1.7, 'blade_erode'),
];

/** Shed along the swing as the head passes: carriers reach the rim and fire flames, sparks, chips and smoke there. */
const SHED: [yaw: number, t: number, smoke: number][] = [[-78, 0.085, 0], [-52, 0.1, 0], [-28, 0.118, 1], [-6, 0.135, 2], [18, 0.155, 1], [38, 0.178, 1]];
const CARRY = 0.035;
const sub = { sub: true, anchor: 'source' as const, aim: true, loop: false, rate: 0, space: 'world' as const, colorOverLifetime: [] };
const shed: Emitter[] = SHED.flatMap(([d, t, sm], k) => {
  const tg = along(d), p = onSwing(d), contact = k === 3;
  const fwd = (s: number, up: number, out = 0.2): Vec3 =>
    [r3(tg[0] * s + (p[0] / R) * out), r3(tg[1] * s + up), r3(tg[2] * s + (p[2] / R) * out)];
  const parts: Emitter[] = [
    {
      // fire: flame licks torn off the blade, streaming on along the swing and rising, cooling to soot
      ...sub, id: `flame_${k}`, maxParticles: 5, bursts: [{ time: 0, count: contact ? 4 : 3 }],
      lifetime: [0.3, 0.48], speed: [0.1, 0.35], size: [0.3, 0.46], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
      velocity: fwd(1.5, 0.5), sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.25]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'fire' },
    },
    {
      // dark tails under the sparks (light-background read), then the hot sparks themselves
      ...sub, id: `spark_tails_${k}`, maxParticles: contact ? 22 : 9, bursts: [{ time: 0, count: contact ? 18 : 7 }],
      lifetime: [0.25, 0.55], speed: [0.6, 2.0], size: [0.03, 0.045], shape: { type: 'sphere', radius: 0.06 },
      velocity: fwd(2.6, 1.3, 0.5), gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 },
    },
    {
      ...sub, id: `sparks_${k}`, maxParticles: contact ? 22 : 9, bursts: [{ time: 0, count: contact ? 18 : 7 }],
      lifetime: [0.25, 0.55], speed: [0.6, 2.0], size: [0.016, 0.028], shape: { type: 'sphere', radius: 0.06 },
      velocity: fwd(2.6, 1.3, 0.5), gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
      render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
    },
    {
      // angular chips knocked off, arcing up and on, landing, skipping once and settling
      ...sub, id: `chips_${k}`, maxParticles: contact ? 9 : 3, bursts: [{ time: 0.01, count: contact ? 8 : 2 }],
      lifetime: [0.75, 0.95], speed: [1.0, 2.0], size: [0.05, 0.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
      velocity: fwd(1.6, 2.6, 0.4), gravity: 16, collision: { plane: 'ground', bounce: 0.25, dampen: 0.75, lifetimeLoss: 0.1 },
      sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.2]],
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
    },
    {
      // fire: embers riding the heat up off the blade, wandering and cooling
      ...sub, id: `embers_${k}`, maxParticles: 6, bursts: [{ time: 0.04, count: contact ? 5 : 3 }],
      lifetime: [0.9, 1.5], speed: [0.2, 0.6], size: [0.024, 0.036], shape: { type: 'sphere', radius: 0.15 },
      velocity: fwd(0.15, 0.8), noise: { strength: 0.45, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 },
      render: { mode: 'stretched', stretch: 0.02, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
    },
    {
      // fire: soot, a few large pre-lit plume sprites rising off the swing, growing, shearing on with the swing
      ...sub, id: `smoke_${k}`, maxParticles: sm + 1,
      bursts: Array.from({ length: sm }, (_, i) => ({ time: 0.06 + 0.06 * ((k + i * 2) % 4), count: 1 })),
      lifetime: [0.85, 1.2], speed: [0.1, 0.35], size: [0.4, 0.85], rotation: [-60, 60], shape: { type: 'sphere', radius: 0.2 },
      velocity: fwd(0.25, 0.32),
      sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
      textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
      render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
    },
    {
      // physical: brown dust kicked off the swing, rolling on low and slowly settling
      ...sub, id: `dust_${k}`, maxParticles: sm + 1,
      bursts: Array.from({ length: sm }, (_, i) => ({ time: 0.04 + 0.06 * ((k + i * 2) % 4), count: 1 })),
      lifetime: [0.85, 1.2], speed: [0.1, 0.35], size: [0.4, 0.85], rotation: [-60, 60], shape: { type: 'sphere', radius: 0.2 },
      velocity: fwd(0.3, 0.08),
      sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]],
      textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
      render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'dust_plume', order: -1 },
    },
  ].filter((e) => sm || !/^(smoke|dust)_/.test(e.id));
  const c = at(t - CARRY);
  const carrier: Emitter = {
    id: `shed_${k}_carrier`, phase: c.phase, anchor: 'source', aim: true, ...once(c.time),
    lifetime: CARRY, size: 0.02, shape: { type: 'point' }, space: 'local', velocity: carry(p, CARRY),
    colorOverLifetime: [], subEmitters: parts.map((e) => ({ trigger: 'death' as const, emitter: e.id })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  };
  return [carrier, ...parts];
});

const HIT = at(T_HIT);
const emitters: Emitter[] = [
  {
    // anticipation: the blade cocked behind the attacker on the near side, a dim steel glint on its edge
    ...blade, id: 'windup_body', phase: 'anticipation', ...once(0.0), lifetime: 0.09, size: 1, rotation3d: lay(-90),
    sizeOverLifetime: [[0, 0.9], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(R + 0.02, 0.3, 40), texture: 'streak', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    ...blade, id: 'windup', phase: 'anticipation', ...once(0.0), lifetime: 0.09, size: 1, rotation3d: lay(-88),
    sizeOverLifetime: [[0, 0.9], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(R, 0.18, 34), texture: 'streak', blend: 'additive', intensity: 1.2, cull: 'none' },
  },
  ...steps,
  ...smear,
  ...shed,
  {
    // the bite: where the blade meets the target, a short ragged flare stretched along the swing (never a disc)
    id: 'bite', phase: HIT.phase, anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 4,
    bursts: [{ time: HIT.time, count: 3 }], lifetime: [0.06, 0.09], speed: [0.6, 1.2], size: [0.22, 0.34],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.15, -1.4], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'flare', order: 2 },
  },
];

const fan = (gr: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, gr[keyOf(e.id)]!]));

const SOOT: Gradient = g([0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]);
const DUST: Gradient = g([0, '#2a221c', 1], [0.45, '#4e4234', 1], [1, '#7e6c58', 1]);

export default defineEffect({
  id: 'slash/cleave',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: 0.7 },
    { name: 'dissipation', start: 0.7, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: fan(v) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(ELEMENTS.fire)[e.id]! })),
  materials: {
    smear_streaks: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 2.5, scroll: [0, 0] },
      { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 7 },
      { node: 'ramp', input: 'mask', gradient: g([0, '#4a443e', 1], [0.5, '#6a625a', 1], [1, '#8a8278', 1]) },
      { node: 'dissolve', from: 0, to: 0.7, edge: 0.15, edgeColor: '#3a3430' },
    ] },
    blade_erode: { nodes: [
      { node: 'noise', scale: 5, scroll: [0, 0], octaves: 3, seed: 11 },
      { node: 'dissolve', from: 0.15, to: 0.95, edge: 0.08, edgeColor: '#e07a30' },
    ] },
    tail_erode: { nodes: [
      { node: 'noise', scale: 4, scroll: [0, 0], octaves: 3, seed: 13 },
      { node: 'dissolve', from: 0.3, to: 1, edge: 0.08, edgeColor: '#6a2a18' },
    ] },
    body_erode: { nodes: [
      { node: 'noise', scale: 2, scroll: [0, 0], octaves: 3, seed: 4 },
      { node: 'dissolve', from: 0, to: 0.85, edge: 0.1, edgeColor: '#2a2420' },
    ] },
    // fire: the flame sheet torn off the blade; its alpha picks a blackbody ramp, so it is hot along the middle of the
    // smear and ragged and sooty at its edges, and noise eats it away
    fire_sheet: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 2.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 2.4, scroll: [0, 0.2], octaves: 3, seed: 21 },
      { node: 'ramp', input: 'alpha', gradient: g([0, '#2a2220', 1], [0.2, '#5a2a18', 1], [0.4, '#b4481a', 1], [0.6, '#ee8a32', 1], [0.8, '#ffd08a', 1], [1, '#fff6e0', 1]) },
      { node: 'dissolve', from: 0, to: 0.85, edge: 0.2, edgeColor: '#2a1a14' },
    ] },
    fire: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 1.0, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 9 },
      { node: 'ramp', input: 'alpha', gradient: g([0, '#2a2220', 1], [0.2, '#5a2a18', 1], [0.4, '#b4481a', 1], [0.6, '#ee8a32', 1], [0.8, '#ffd08a', 1], [1, '#fff6e0', 1]) },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.25, edgeColor: '#2a1a14' },
      { node: 'soft', distance: 0.5 },
    ] },
    air_bend: { nodes: [{ node: 'refraction', strength: 0.014, scale: 6, scroll: [0, 0.3], source: 'noise' }] },
    flare: { nodes: [{ node: 'distortion', strength: 0.22, scale: 1.4, scroll: [0, 0.25] }, { node: 'soft', distance: 0.8 }] },
    plume: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'ramp', input: 'luma', gradient: SOOT },
      { node: 'soft', distance: 0.3 },
    ] },
    dust_plume: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'ramp', input: 'luma', gradient: DUST },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  lights: [
    { id: 'contact', anchor: 'target', phase: 'impact', color: 'element',
      intensity: [[0, 0], [0.07, 0], [0.1, 3.5], [0.25, 1.2], [0.5, 0.3], [0.7, 0]], range: 1.6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 22, seconds: 0.18 }], hitstop: { seconds: 0.06 } },
});
