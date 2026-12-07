// shield/deflect, toon: a projectile glances off a unit's barrier (defensive intensity). It plays from the attacker
// (source) to the shielded unit (target); the target point is where the shot meets the barrier's face, which is tilted
// so the shot ricochets up and back toward the attacker's side. Anticipation: a short banded bolt flies in and a thin
// arc of the barrier wakes faintly where it will land. Impact: the arc flares, an angled glint (a long tapered lens
// along the face, a small six-ray core) flashes for two frames, and the bolt leaves along its reflected path as a
// bright head drawing a tapering ribbon; sparks spray along that new path and fall (physical: hot metal sparks and a
// few dull chips; lightning: crackling forks that flicker along the face). Dissipation: the ribbon peels off from its
// tail, the arc steps out, a low slate puff of dust (physical) or ozone (lightning) drifts off and lasts longest.
// Defensive tier: low saturation (muted ramp), medium size. Numbers are art, tuned by eye; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
/** Cool slate ramp for dust / ozone residue (dark outline, mid body, light top). */
const SLATE = ['#3a4250', '#6c7686', '#9aa3b2'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', aim: true, loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Low-saturation tiers: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;

// Geometry (aimed local frame: +X from attacker to target, +Y up). The face normal leans 20 degrees up from the
// attacker direction, so the shot (+X) reflects up and back.
const TILT = (20 * Math.PI) / 180;
const N: Vec3 = [-Math.cos(TILT), Math.sin(TILT), 0];
const dotIn = N[0]; // (1,0,0) . N
const REFL: Vec3 = [1 - 2 * dotIn * N[0], -2 * dotIn * N[1], 0];
const TAN: Vec3 = [N[1], -N[0], 0]; // along the face, upward
const scale = (v: Vec3, k: number): Vec3 => [v[0] * k, v[1] * k, v[2] * k];
const deg = (v: Vec3) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

const IN_T = 0.16;
const CARRIER_LIFE = 0.05;
const FACE_LIFE = 0.6;
const FACE_L = 1.5; // arc length along the face (m)
const FACE_W = 0.42; // quad width across the face; the crescent mask's band is ~0.28 of it
const FACE_DIR = -1; // drift sign: the head sits at the carrier point, the quad trails back up the face // bolt flight time, source to target (rig: 2 m)
const IN_V = 2 / IN_T;

const build = (p: Palette, el: 'physical' | 'lightning'): Emitter[] => [
  // Anticipation: the incoming bolt (dark backing band + light body), aimed at the target, dies on contact.
  em({
    id: 'bolt_back', phase: 'anticipation', anchor: 'source', lifetime: IN_T, size: 0.24, velocity: [IN_V, 0, 0],
    colorOverLifetime: bandsAt([[0, p[1], 0.9]]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'bolt', phase: 'anticipation', anchor: 'source', lifetime: IN_T, size: 0.15, velocity: [IN_V, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    render: { mode: 'stretched', stretch: 0.042, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // The barrier face: a thin arc (crescent) facing the attacker, tilted with the face. It wakes faintly, flares on the
  // hit and steps out.
  // A hidden carrier puts the arc's lower end on the face (FXIR spawns only at the anchor); the arc bands are spawned
  // there and reach up along the face (a stretched crescent mask squashed across: a thin bowed sliver).
  em({
    id: 'face_carrier', phase: 'anticipation', lifetime: CARRIER_LIFE, size: 0.01, space: 'world', aim: false,
    bursts: [{ time: 0.02, count: 1 }], velocity: carry(scale(TAN, FACE_DIR * FACE_L / 2), CARRIER_LIFE),
    subEmitters: [{ trigger: 'death', emitter: 'face_back' }, { trigger: 'death', emitter: 'face' }],
    colorOverLifetime: hidden,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'face_back', sub: true, phase: undefined, aim: false, space: 'world', lifetime: FACE_LIFE, size: FACE_W * 1.6,
    velocity: scale(TAN, FACE_DIR * 0.1),
    colorOverLifetime: bandsAt([[0, p[1], 0.6], [0.09, p[0], 0.85], [0.45, p[0], 0.5], [0.7, p[0], 0.2]]),
    sizeOverLifetime: [[0, 0.9], [0.09, 0.9], [0.12, 1.08], [0.22, 1], [1, 1]],
    render: { mode: 'stretched', stretch: (FACE_L * 1.05 - FACE_W * 1.6) / 0.1, texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'face', sub: true, phase: undefined, aim: false, space: 'world', lifetime: FACE_LIFE, size: FACE_W,
    velocity: scale(TAN, FACE_DIR * 0.1),
    colorOverLifetime: bandsAt([[0, p[2], 0.3], [0.09, p[4], 1], [0.35, p[3], 0.85], [0.65, p[2], 0.35]]),
    sizeOverLifetime: [[0, 0.9], [0.09, 0.9], [0.12, 1.08], [0.22, 1], [1, 1]],
    render: { mode: 'stretched', stretch: (FACE_L - FACE_W) / 0.1, texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Impact: the angled glint, a long lens along the face made of two tapered halves (heads meet at the contact).
  em({
    id: 'glint_back', phase: 'impact', lifetime: 0.13, size: 0.3, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }], velocity: scale(TAN, 0.1),
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.5]]),
    sizeOverLifetime: [[0, 1.2], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 9, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'glint_back2', phase: 'impact', lifetime: 0.13, size: 0.3, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }], velocity: scale(TAN, -0.1),
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.5]]),
    sizeOverLifetime: [[0, 1.2], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 7, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'glint', phase: 'impact', lifetime: 0.13, size: 0.2, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }], velocity: scale(TAN, 0.1),
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 9, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'glint2', phase: 'impact', lifetime: 0.13, size: 0.2, maxParticles: 2,
    bursts: [{ time: 0, count: 1 }], velocity: scale(TAN, -0.1),
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 7, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'core_back', phase: 'impact', lifetime: 0.1, size: 0.78, rotation: deg(TAN) - 90,
    colorOverLifetime: bandsAt([[0, p[1], 0.95], [0.4, p[0], 0.8]]),
    sizeOverLifetime: [[0, 1.3], [0.4, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.1, size: 0.55, rotation: deg(TAN) - 90,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
    sizeOverLifetime: [[0, 1.3], [0.4, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The ricochet: the bolt's head leaves along the reflected path and draws a tapering ribbon behind it.
  em({
    id: 'ricochet_back', phase: 'impact', space: 'world', lifetime: 0.38, size: 0.2, velocity: scale(REFL, 5.2), maxParticles: 1,
    trail: { lifetime: 0.45, width: [[0, 1], [0.4, 0.7], [1, 0.1]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.5, p[1], 0.6], [0.8, p[1], 0.3]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.4]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ricochet', phase: 'impact', space: 'world', lifetime: 0.38, size: 0.12, velocity: scale(REFL, 5.2), maxParticles: 1,
    trail: { lifetime: 0.45, width: [[0, 1], [0.4, 0.7], [1, 0.1]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.8]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.4]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Sparks spray along the new path and fall.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.22, 0.4], size: [0.08, 0.12], speed: [0.8, 2.2], maxParticles: 20,
    bursts: [{ time: 0, count: 16 }], shape: { type: 'sphere', radius: 0.05 }, velocity: scale(REFL, 3.2), gravity: 7,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.6], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Element flavour: lightning forks crackle along the face (hidden for physical); dull metal chips (hidden for
  // lightning).
  em({
    id: 'forks', phase: 'impact', lifetime: [0.05, 0.09], size: [0.16, 0.22], speed: [0.1, 0.1], rotation: [0, 360], maxParticles: 10,
    bursts: [{ time: 0, count: 3 }, { time: 0.05, count: 2 }, { time: 0.1, count: 2 }, { time: 0.17, count: 1 }],
    shape: { type: 'sphere', radius: 0.2 },
    colorOverLifetime: el === 'lightning' ? bandsAt([[0, p[4], 1], [0.35, p[2], 1], [0.7, p[1], 1]]) : hidden,
    sizeOverLifetime: [[0, 1.3], [0.4, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 5, texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'chips', phase: 'impact', lifetime: [0.4, 0.55], size: [0.07, 0.1], speed: [0.6, 1.4], rotation: [0, 360], maxParticles: 8,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.05 }, velocity: scale(REFL, 1.8), gravity: 9,
    colorOverLifetime: el === 'physical' ? bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.8, p[1], 0.5]]) : hidden,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Residue: a low slate puff where the shot struck, drifting back along the face; the last layer to go.
  em({
    id: 'puff', phase: 'impact', lifetime: [0.45, 0.6], size: [0.24, 0.34], speed: [0.2, 0.4], rotation: [0, 360], maxParticles: 6,
    bursts: [{ time: 0.06, count: 4 }], shape: { type: 'sphere', radius: 0.12 }, velocity: scale(REFL, 0.9),
    colorOverLifetime: bandsAt([[0, SLATE[2], 0.6], [0.35, SLATE[1], 0.45], [0.65, SLATE[1], 0.25], [0.85, SLATE[1], 0.1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
];

const tier = (p: Palette): Palette => muted(p, 0.35);
const grads = (el: 'physical' | 'lightning') =>
  Object.fromEntries(build(tier(RAMPS[el]!), el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'shield/deflect',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IN_T },
    { name: 'impact', start: IN_T, end: 0.3 },
    { name: 'dissipation', start: 0.3, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, lightning: { gradients: grads('lightning') } },
  emitters: build(tier(RAMPS.physical!), 'physical'),
});
