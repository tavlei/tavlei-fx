// impact/counter, realistic (damage; physical, lightning): a hit that is caught and thrown back. Everything is aimed
// (local +X is the hit direction, so the attacker is at -X). Frame 1: a white-hot pinpoint at the contact inside a
// ragged burst of hot tongues (textures/procedural/contact_burst.png) over a darker torn shell, held for a few frames
// (the freeze-frame) and then gone; a fringe of short hot flecks kicks out unevenly around it instead of a ring. Then
// the counter: three uneven jets of hot streaks are thrown back at the attacker, up and to the left, drooping under
// gravity and skipping on the ground, with metal chips that arc out the same way, land, settle and fade. Dust is
// shoved out toward the attacker as several pre-lit plume sprites (procedural textures/procedural/smoke_plume.png, lit
// tops and shaded undersides on a dust ramp), born over 0.3 s, each growing, turning and drifting on its own so the
// mass keeps changing shape over ~2 s, with a faint haze that hangs last. A cooling ember glow and a faint dark dent
// mark stay at the hit point after the flash; a small heat-haze quad wobbles over it. Lightning keeps the shapes,
// swaps the chips for forked arcs (storm_bolt channels whose own glow is ramped to a thin dark-grey rim, so they read
// on a light ground) that crack back toward the attacker and re-strike weaker, and thins the dust to a blue-grey haze.
// No rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Look = {
  /** taxonomy/element.yaml ramp, dark to light. */
  P: readonly [string, string, string, string, string];
  /** Streak cooling, hot to cold (blackbody for physical). */
  HOT: readonly [string, string, string, string];
  /** Darker torn shell under the flash, so it keeps its shape on a light ground. */
  SHELL: string;
  /** Dust: lit top, body, shadowed base; and an alpha scale for all smoke. */
  DUST: readonly [string, string, string];
  /** Tint over the lit smoke ramp (near white: the ramp carries the value). */
  TINT: string;
  smoke: number;
  /** Alpha scale of the dark shell under the flash. */
  shell: number;
  chips: boolean;
  arcs: boolean;
};
const PHYSICAL: Look = {
  P: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  HOT: ['#fff6e6', '#f6c27a', '#d8742c', '#8a3a14'],
  SHELL: '#5a3a22',
  DUST: ['#b4aa9c', '#8a8076', '#5c544c'],
  TINT: '#fff4ea',
  smoke: 1,
  shell: 1,
  chips: true,
  arcs: false,
};
const LIGHTNING: Look = {
  P: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  HOT: ['#ffffff', '#c4d2ff', '#7e8ee0', '#3e3c86'],
  SHELL: '#2a2660',
  DUST: ['#a4aac0', '#7c8298', '#565a70'],
  TINT: '#e4ecff',
  smoke: 0.55,
  shell: 0.35,
  chips: false,
  arcs: true,
};

/** Plume brightness (its baked top light) -> dust greys: shaded underside, body, lit top (never near white). */
const DUST_RAMP: Gradient = [
  { t: 0, color: '#2e2a27', a: 1 }, { t: 0.3, color: '#4a4440', a: 1 }, { t: 0.6, color: '#6e655e', a: 1 },
  { t: 0.85, color: '#8e847a', a: 1 }, { t: 1, color: '#a09588', a: 1 },
];
/** Bolt alpha -> colour: the faint glow at the channel's edge goes dark grey (a thin rim), the channel white-blue. */
const BOLT_RAMP: Gradient = [
  { t: 0, color: '#2a2c38', a: 1 }, { t: 0.3, color: '#40445c', a: 1 }, { t: 0.55, color: '#9aa8e8', a: 1 },
  { t: 0.8, color: '#e4ecff', a: 1 }, { t: 1, color: '#ffffff', a: 1 },
];
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const BURST = { file: 'textures/procedural/contact_burst.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const at = { phase: 'impact' as const, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
const one = { ...at, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
const sub = { sub: true, anchor: 'target' as const, aim: true, loop: false, rate: 0 };
/** Direction back at the attacker: `deg` degrees above -X, at speed `v`. */
const back = (deg: number, v: number): [number, number, number] => [-Math.cos((deg * Math.PI) / 180) * v, Math.sin((deg * Math.PI) / 180) * v, 0];
const CARRY = 0.02;

const build = (L: Look): Emitter[] => {
  const { P, HOT, DUST } = L;
  const on = (v: boolean, a: number) => (v ? a : 0);
  const s = L.smoke;

  /** One jet of hot streaks thrown back at the attacker, drooping and skipping on the ground. */
  const jet = (id: string, deg: number, v: number, count: number, time: number, life: [number, number]): Emitter => ({
    ...at, id, maxParticles: count + 4, bursts: [{ time, count }],
    lifetime: life, speed: [0.4, 1.4], size: [0.034, 0.05],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: back(deg, v), gravity: 7,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, HOT[0], 1], [0.15, HOT[1], 1], [0.45, HOT[2], 1], [0.8, HOT[3], 0.8], [1, HOT[3], 0]),
    sizeOverLifetime: [[0, 1], [1, 0.45]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 1 },
  });

  /** Dust plume: pre-lit plume sprites (every atlas frame once), each growing, turning and drifting on its own. */
  const plume = (id: string, o: Partial<Emitter> & Pick<Emitter, 'bursts' | 'lifetime' | 'size' | 'speed' | 'velocity'>, a: number): Emitter => ({
    ...at, id, maxParticles: 8, rotation: [-35, 35], shape: { type: 'sphere', radius: 0.18 }, space: 'world', gravity: -0.1,
    colorOverLifetime: g([0, L.TINT, 0], [0.06, L.TINT, a * s], [0.45, L.TINT, 0.8 * a * s], [0.8, L.TINT, 0.35 * a * s], [1, L.TINT, 0]),
    sizeOverLifetime: [[0, 0.45], [0.25, 0.9], [1, 1.45]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
    ...o,
  });

  /** One beat of arcs: forked white-blue channels cracking back toward the attacker from the arc carrier. */
  const arcs = (id: string, count: number, peak: number): Emitter => ({
    ...sub, id, maxParticles: count + 2, bursts: [{ time: 0, count }],
    lifetime: [0.07, 0.11], speed: [0.2, 0.8], size: [0.42, 0.52],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: back(25, 3.2),
    colorOverLifetime: g([0, P[4], on(L.arcs, peak)], [0.3, P[3], on(L.arcs, 0.9 * peak)], [0.6, P[4], on(L.arcs, 0.8 * peak)], [1, P[3], 0]),
    textureSheet: { cols: 1, rows: 2, mode: 'fps', fps: 0.001, startFrame: [0, 1.99] },
    render: { mode: 'stretched', stretch: 0.11, texture: BOLT, blend: 'alpha', intensity: 1.6, material: 'bolt', order: 1 },
  });
  /** Carrier for one beat of arcs: shoots back toward the attacker and opens the beat where it dies. */
  const arcCarrier = (id: string, time: number, beat: string, out: number, up: number): Emitter => ({
    ...one, id, bursts: [{ time, count: 1 }], lifetime: CARRY, size: 0.01, space: 'world',
    velocity: [-out / CARRY, up / CARRY, 0], colorOverLifetime: g([0, '#ffffff', 0], [1, '#ffffff', 0]),
    subEmitters: [{ trigger: 'death' as const, emitter: `arcs${beat}` }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  });

  return [
    {
      // Haze: faint thin dust that hangs over the spot after the billows have thinned; the last thing left.
      ...at, id: 'haze', maxParticles: 3, speed: [0.03, 0.08], bursts: [{ time: 0.12, count: 3 }], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', lifetime: [1.8, 2.05], size: [1.3, 1.7], velocity: [-0.12, 0.14, 0],
      colorOverLifetime: g([0, DUST[1], 0], [0.2, DUST[1], 0.14 * s], [0.6, DUST[2], 0.09 * s], [1, DUST[2], 0]),
      sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.3]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
    },
    // Smoke: plume sprites shoved back and up toward the attacker, born over 0.3 s so the mass grows unevenly.
    plume('smoke', {
      bursts: [{ time: 0.03, count: 2 }, { time: 0.12, count: 1 }, { time: 0.22, count: 1 }],
      lifetime: [1.6, 2.05], speed: [0.1, 0.4], size: [0.95, 1.25], velocity: back(40, 0.5),
    }, 0.95),
    // A lower, smaller pair dragged out along the ground under the chips, so the mass is lopsided.
    plume('smoke_low', {
      bursts: [{ time: 0.07, count: 2 }],
      lifetime: [1.2, 1.5], speed: [0.1, 0.3], size: [0.6, 0.8], velocity: back(10, 0.65), gravity: 0,
    }, 0.8),
    {
      // Dent: a faint dark scuffed mark left at the hit point, fading slowly after the rest (residue).
      ...one, id: 'dent', lifetime: 1.6, size: 0.42, rotation: [0, 360], bursts: [{ time: 0.06, count: 1 }], space: 'world',
      colorOverLifetime: g([0, P[0], 0], [0.08, P[0], 0.5], [0.6, P[0], 0.35], [1, P[0], 0]),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
    },
    {
      // Ember: the hit point cooling after the flash, hot amber to dull red over a few frames.
      ...one, id: 'ember', lifetime: 0.55, size: 0.2, rotation: [0, 360], bursts: [{ time: 0.08, count: 1 }], space: 'world',
      colorOverLifetime: g([0, HOT[1], 0.95], [0.3, HOT[2], 0.85], [0.7, HOT[3], 0.5], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flare', order: 1 },
    },
    {
      // Heat haze: one small subtle quad wobbling over the contact.
      ...one, id: 'heat', lifetime: 0.6, size: 0.9, bursts: [{ time: 0.02, count: 1 }], space: 'world', velocity: [0, 0.35, 0],
      colorOverLifetime: g([0, '#ffffff', 0], [0.2, '#ffffff', 1], [1, '#ffffff', 0]),
      sizeOverLifetime: [[0, 0.7], [1, 1.2]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
    },
    {
      // Chips: metal and grit fragments thrown back up toward the attacker, tumbling, falling and skipping (physical).
      ...at, id: 'chips', maxParticles: 14, bursts: [{ time: 0.01, count: 11 }],
      lifetime: [1.15, 1.45], speed: [0.4, 1.2], size: [0.08, 0.13], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: back(50, 2.6), gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.8, lifetimeLoss: 0 },
      // lands by ~0.5 of its life, lies still, then fades and shrinks over the last half (several frames, no pop)
      colorOverLifetime: g([0, P[3], on(L.chips, 1)], [0.1, '#a08a74', on(L.chips, 1)], [0.5, '#6e5e52', on(L.chips, 1)], [0.8, '#6e5e52', on(L.chips, 0.5)], [1, '#6e5e52', 0]),
      sizeOverLifetime: [[0, 1], [0.5, 1], [1, 0.55]],
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
    },
    // Counter sparks: three uneven jets thrown back at the attacker (a long main jet, a steep one, a short low one).
    jet('sparks', 28, 4.2, 30, 0.01, [0.35, 0.7]),
    jet('sparks_high', 55, 3.6, 14, 0.025, [0.3, 0.55]),
    jet('sparks_low', 8, 3.0, 10, 0.04, [0.18, 0.32]),
    // Arcs: three beats cracking back toward the attacker, the second weaker (lightning only).
    arcCarrier('arc_carrier', 0, '', 0.45, 0.18),
    arcCarrier('arc_carrier2', 0.07, '2', 0.6, 0.3),
    arcCarrier('arc_carrier3', 0.19, '3', 0.75, 0.42),
    arcs('arcs', 4, 1),
    arcs('arcs2', 3, 0.85),
    arcs('arcs3', 2, 0.6),
    {
      // Shell: a darker torn halo under the flash, so the frame-1 burst keeps its shape on a light ground.
      ...one, id: 'shell', lifetime: 0.15, size: 1.05, rotation: [0, 360], space: 'world',
      colorOverLifetime: g([0, L.SHELL, L.shell], [0.6, L.SHELL, 0.8 * L.shell], [1, P[1], 0]),
      sizeOverLifetime: [[0, 0.8], [0.15, 1], [0.7, 1.02], [1, 1.1]],
      render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'flare' },
    },
    {
      // Flash: the ragged burst of hot tongues at the contact; snaps out, holds still (the freeze-frame), then cools.
      ...one, id: 'flash', lifetime: 0.15, size: 0.85, rotation: [0, 360], space: 'world',
      colorOverLifetime: g([0, P[4], 1], [0.55, HOT[1], 0.9], [0.8, HOT[2], 0.5], [1, HOT[3], 0]),
      sizeOverLifetime: [[0, 0.75], [0.12, 1], [0.7, 1.02], [1, 1.08]],
      render: { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 1.6, material: 'flare', order: 2 },
    },
    {
      // Flecks: short hot flecks kicked out unevenly around the contact, one to two frames (no ring).
      ...at, id: 'flecks', maxParticles: 12, bursts: [{ time: 0, count: 10 }],
      lifetime: [0.05, 0.1], speed: [1.6, 3.4], size: [0.026, 0.04],
      shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [-1.2, 0.4, 0],
      colorOverLifetime: g([0, HOT[0], 1], [0.4, HOT[1], 1], [1, HOT[2], 0]),
      render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 2 },
    },
    {
      // Core: the white-hot contact point, the brightest thing in the first frames.
      ...one, id: 'core', lifetime: 0.13, size: 0.32, space: 'world',
      colorOverLifetime: g([0, '#ffffff', 1], [0.6, P[4], 0.75], [1, P[3], 0]),
      sizeOverLifetime: [[0, 0.8], [0.2, 1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
    },
  ];
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/counter',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'hold', start: 0.12, end: 0.45 },
    { name: 'linger', start: 0.45, end: 1.4 },
    { name: 'dissipation', start: 1.4, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, lightning: { gradients: grads(LIGHTNING) } },
  emitters: build(PHYSICAL),
  materials: {
    // Plume: the pre-lit atlas, frame-blended; its brightness picks the dust ramp; depth-faded.
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_RAMP }, { node: 'soft', distance: 0.5 }] },
    // Bolt: the channel's own alpha picks white-blue in the core and a thin dark-grey rim at the glow's edge.
    bolt: { nodes: [{ node: 'ramp', input: 'alpha', gradient: BOLT_RAMP }] },
    // Cloud: a soft blob warped and eaten by noise into a ragged, thinning wisp (never a clean puff).
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 1.2, scroll: [0.06, 0.04] },
      { node: 'noise', scale: 0.9, scroll: [0.04, 0.03], octaves: 3, seed: 7 },
      { node: 'dissolve', from: 0, to: 0.4, edge: 0.3, edgeColor: '#2a2422' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flare: the burst warped into an uneven, torn edge.
    flare: { nodes: [{ node: 'distortion', strength: 0.12, scale: 1.4, scroll: [0, 0.2] }, { node: 'soft', distance: 0.4 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 3.5], [0.5, 1], [1, 0]], range: 0.9 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 28, seconds: 0.1 }], hitstop: { seconds: 0.07 } },
});
