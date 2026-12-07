// explosion/vehicle, realistic (fire; game_changer): a vehicle's fuel tank goes up. Anticipation: the fuel catches,
// a few flame licks and a hiss of sparks at the base under a thin wisp of smoke. Peak: a white-hot flash spread wide and
// low along the ground for two or three frames, then a wide low fuel blast thrown out sideways, out of which a big
// turbulent fireball lifts and rolls upward, swelling as it climbs. No atlas (round 1: the burst atlas has flat-cut
// cells, the puff atlas reads as round puffs): fire and soot are many overlapping soft quads warped by distortion and
// eroded by noise + dissolve. Fire ramps on alpha (dense middle white-yellow, orange body, red and soot at the eroded
// rims) and cools as its alpha falls; hot white-yellow knots sit inside it for the first frames. A heavy soot column
// (noise-ramped near-black folds and dark grey-brown curls) is fed behind the fireball and keeps climbing long after it.
// Debris: dark angular wreck pieces (textures/procedural/rock_chips.png) thrown high that arc down under gravity,
// bounce and settle, a few burning pieces trailing smoke, dense uneven spark jets and slow embers. Residue: the wreck
// keeps burning: ragged clusters of flickering flame licks (the same alpha-ramped fire bits, small, jittered by noise)
// under their own smoke, dying down to the end, over a scorch that stays. A dust skirt rolls out along the ground and a
// heat-haze quad sits over the fire. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light. */
const F: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const GFLASH = { file: 'textures/procedural/ground_flash_a.png' } as const;
/** Soot bits, noise -> heavy fuel soot: near-black folds, dark grey-brown curls, a little lighter where lit. */
const SOOT_RAMP: Gradient = g([[0, '#1e1a18', 1], [0.35, '#2a2522', 1], [0.55, '#38322e', 1], [0.75, '#4c4540', 1], [1, '#625952', 1]]);
/** Fire bits, alpha -> blackbody: thin rim soot, dark red, orange body, yellow, white-hot in the dense middle. */
const FIRE_RAMP: Gradient = g([[0, '#100a08', 1], [0.08, '#2a140e', 1], [0.16, '#6e2410', 1], [0.26, '#c64c16', 1], [0.38, '#ff8a26', 1], [0.52, '#ffc256', 1], [0.68, '#ffeaa8', 1], [0.85, '#ffffff', 1]]);
const W = '#ffffff';

const AT = 0.45; // the blast, after the fuel catches

const FIRE: Record<string, Gradient> = {
  scorch: g([[0, '#1c1412', 0], [0.03, '#1c1412', 0.85], [0.8, '#1c1412', 0.75], [1, '#1c1412', 0]]),
  catch: g([[0, F[3], 0], [0.15, F[3], 0.9], [0.5, F[2], 0.8], [0.8, '#7a3418', 0.5], [1, '#3a2a24', 0]]),
  wisp: g([[0, '#3e3834', 0], [0.2, '#3e3834', 0.5], [1, '#4a4440', 0]]),
  hiss: g([[0, F[4], 1], [0.4, F[3], 1], [1, F[2], 0]]),
  flash: g([[0, '#ffffff', 1], [0.35, F[4], 0.9], [1, F[3], 0]]),
  flash_ground: g([[0, '#ffffff', 1], [0.35, F[4], 0.8], [1, F[3], 0]]),
  // Fire bits (fire material): alpha is the temperature, so these are white with alpha keys only.
  core: g([[0, W, 1], [0.45, W, 1], [0.8, W, 0.8], [1, W, 0]]),
  blast: g([[0, W, 1], [0.15, W, 0.92], [0.45, W, 0.6], [0.75, W, 0.32], [1, W, 0]]),
  fireball: g([[0, W, 0.8], [0.08, W, 1], [0.25, W, 0.85], [0.5, W, 0.58], [0.72, W, 0.32], [0.88, W, 0.12], [1, W, 0]]),
  // Soot bits (soot material): the ramp carries the value; alpha is the density. They outlive the fire.
  soot: g([[0, W, 0], [0.08, W, 0.95], [0.5, W, 0.85], [0.8, W, 0.45], [1, W, 0]]),
  column: g([[0, W, 0], [0.1, W, 0.9], [0.5, W, 0.75], [0.8, W, 0.38], [1, W, 0]]),
  dust: g([[0, '#6e625a', 0], [0.1, '#6e625a', 0.55], [0.6, '#5e5650', 0.3], [1, '#5e5650', 0]]),
  haze: g([[0, '#ffffff', 0], [0.2, '#ffffff', 1], [1, '#ffffff', 0]]),
  sparks: g([[0, '#ffffff', 1], [0.12, F[4], 1], [0.45, F[3], 1], [0.85, F[2], 0.9], [1, F[1], 0]]),
  debris: g([[0, F[3], 0], [0.07, F[2], 0], [0.1, F[2], 1], [0.2, '#5a3a2a', 1], [0.4, '#4a3e38', 1], [0.85, '#4a3e38', 1], [1, '#4a3e38', 0]]),
  smokers: g([[0, F[4], 1], [0.2, F[3], 1], [0.6, F[2], 1], [1, '#5a2a18', 0]]),
  embers: g([[0, F[4], 0], [0.1, F[3], 1], [0.6, F[2], 0.9], [1, F[1], 0]]),
  // Wreck fire: small flame tongues, white-yellow at the root to dull orange, then soot at the tips.
  // Wreck fire: alpha-ramped fire bits, hot at the root (yellow-orange), red and soot at the tips.
  wreck_fire: g([[0, W, 0], [0.08, W, 0.78], [0.35, W, 0.6], [0.7, W, 0.32], [1, W, 0]]),
  wreck_bed: g([[0, W, 0], [0.15, W, 0.5], [0.6, W, 0.42], [1, W, 0]]),
  wreck_smoke: g([[0, W, 0], [0.12, W, 0.7], [0.6, W, 0.5], [1, W, 0]]),
};

const once = { loop: false, rate: 0, speed: 0 } as const;

/** Uneven jets of hot streaks thrown from the blast, falling and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
});
/** Ragged flame licks off the wreck: clusters of small eroded fire bits rising, flickering in the noise, shrinking
 * as they burn out (one emitter per phase it burns in). */
const wreckFire = (id: string, phase: 'linger' | 'dissipation', rate: number): Emitter => ({
  id, phase, anchor: 'target', loop: true, rate, maxParticles: 60, bursts: [],
  lifetime: [0.4, 0.65], speed: [0.05, 0.2], size: [0.8, 1.2], rotation: [0, 360], shape: { type: 'sphere', radius: 0.18 },
  space: 'world', velocity: [0.08, 1.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.3, 1], [1, 0.5]],
  noise: { strength: 0.35, frequency: 1.4, scrollSpeed: 1.2, octaves: 2 },
  collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 0 },
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wreck', order: 1 },
});
/** The body of the wreck fire: a few big, dim flame bodies under the licks that join them into one fire. */
const wreckBed = (id: string, phase: 'linger' | 'dissipation', rate: number): Emitter => ({
  id, phase, anchor: 'target', loop: true, rate, maxParticles: 12, bursts: [],
  lifetime: [0.7, 0.9], speed: [0.02, 0.1], size: [1.25, 1.5], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
  space: 'world', velocity: [0.05, 1.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.25], [0.45, 1], [1, 0.7]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wreck', order: 0 },
});
/** A thin column of smoke off the burning wreck. */
const wreckSmoke = (id: string, phase: 'linger' | 'dissipation', rate: number): Emitter => ({
  id, phase, anchor: 'target', loop: true, rate, maxParticles: 24, bursts: [],
  lifetime: [1.6, 2.0], speed: [0.05, 0.2], size: [0.7, 1.0], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
  space: 'world', velocity: [0.15, 0.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.9]],
  noise: { strength: 0.15, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soot_b', order: -1 },
});

// Draw order: scorch and flash on the ground (-2); smoke, soot and dust (-1); blast and fireball (0); core, flash,
// sparks, debris, wreck fire and embers on top.
const emitters: Emitter[] = [
  {
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0.03, count: 1 }],
    lifetime: 4.3, size: 3.4, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.05, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  {
    id: 'flash_ground', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.22, size: 3.6, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: GFLASH, blend: 'additive', intensity: 1.6, order: -2 },
  },
  {
    // Anticipation: a thin wisp of smoke off the catching fuel.
    id: 'wisp', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.05, count: 3 }],
    lifetime: [0.7, 0.9], speed: [0.05, 0.15], size: [0.3, 0.45], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    space: 'world', velocity: [0.1, 0.7, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Soot: rolls up behind the fireball as it lifts, the dark mass of the cloud.
    id: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    bursts: [{ time: 0.06, count: 5 }, { time: 0.16, count: 5 }, { time: 0.28, count: 4 }, { time: 0.4, count: 3 }],
    lifetime: [2.7, 3.3], speed: [0.1, 0.5], size: [1.15, 1.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.55 },
    space: 'world', velocity: [0.08, 0.55, 0], gravity: 0.08, colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.3, 1], [1, 1.45]],
    noise: { strength: 0.12, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
  },
  {
    // Soot column: fed from the burning base behind the fireball, climbing and leaning downwind.
    id: 'column', phase: 'hold', anchor: 'target', loop: true, rate: 8, maxParticles: 30, bursts: [],
    lifetime: [2.4, 2.8], speed: [0.05, 0.25], size: [0.95, 1.3], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [0.12, 0.85, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    noise: { strength: 0.12, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soot_b', order: -1 },
  },
  wreckSmoke('wreck_smoke', 'linger', 7),
  wreckSmoke('wreck_smoke_b', 'dissipation', 5),
  {
    // Dust skirt: low dust rolling out along the ground from the base, slowing (no ring).
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14, bursts: [{ time: 0.04, count: 12 }],
    lifetime: [1.3, 1.7], speed: [0.7, 1.2], size: [0.8, 1.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.5 },
    space: 'world', velocity: [0, 0.15, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.4]],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fuel blast: flame thrown out wide and low along the ground (lopsided: more to the left).
    id: 'blast', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18, bursts: [{ time: 0, count: 16 }],
    lifetime: [0.6, 0.95], speed: [0.6, 1.8], size: [0.6, 0.95], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [-0.5, 0.35, 0.1], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.25]],
    collision: { plane: 'ground', bounce: 0, dampen: 0.2, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'fire' },
  },
  {
    // The fireball: many overlapping flame rolls lifting off the blast and climbing, swelling, cooling to soot.
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 32,
    bursts: [{ time: 0.02, count: 10 }, { time: 0.1, count: 7 }, { time: 0.2, count: 4 }],
    lifetime: [0.9, 1.3], speed: [0.15, 0.55], size: [1.35, 1.8], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0.08, 1.0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'fire' },
  },
  {
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, bursts: [{ time: 0.05, count: 1 }],
    lifetime: 1.8, size: 3.2, shape: { type: 'point' }, space: 'world', velocity: [0, 1.0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Anticipation: the fuel catches, a few flame licks at the base.
    id: 'catch', phase: 'anticipation', anchor: 'target', loop: true, rate: 22, maxParticles: 12, bursts: [{ time: 0.02, count: 2 }],
    lifetime: [0.25, 0.4], speed: [0.05, 0.2], size: [0.14, 0.22], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0, 1.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'flame', order: 1 },
  },
  {
    id: 'hiss', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 10, bursts: [{ time: 0.12, count: 8 }],
    lifetime: [0.25, 0.35], speed: [0.8, 1.6], size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0.3, 2.0, 0], gravity: 8, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  {
    // Hot core: the white-yellow heart of the blast, over the fireball, dying first.
    id: 'core', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10, bursts: [{ time: 0, count: 4 }, { time: 0.1, count: 2 }],
    lifetime: [0.4, 0.7], speed: [0.2, 0.6], size: [0.9, 1.25], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0, 1.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'fire', order: 1 },
  },
  {
    // Flash: white-hot, spread wide and low (a few noise-broken lobes stretched sideways), two or three frames.
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.16, 0.22], speed: [0.1, 0.3], size: [1.3, 1.8], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'cloud', order: 1 },
  },
  jet('sparks', 30, [0.9, 3.4, 0.2], [0.8, 1.9], [0.7, 1.1], [0.03, 0.045]),
  jet('sparks_b', 24, [-2.2, 2.6, -0.3], [1.0, 2.8], [0.6, 1.0], [0.028, 0.042]),
  jet('sparks_c', 16, [0.3, 5.2, 0.3], [1.0, 2.5], [0.8, 1.2], [0.026, 0.038]),
  jet('sparks_d', 12, [-0.8, 1.4, 0.6], [1.0, 2.5], [0.5, 0.8], [0.026, 0.038]),
  {
    // Debris: dark angular wreck pieces thrown high, arcing down under gravity, bouncing once and settling.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26, bursts: [{ time: 0.01, count: 24 }],
    lifetime: [1.6, 2.2], speed: [1.4, 3.4], size: [0.09, 0.18], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0.2, 5.0, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.15 },
    colorOverLifetime: [], textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Burning pieces flung high on long arcs, trailing smoke.
    id: 'smokers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8, bursts: [{ time: 0.01, count: 6 }],
    lifetime: [1.5, 1.9], speed: [2.0, 3.5], size: [0.06, 0.08], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0.3, 5.5, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.6 },
    colorOverLifetime: [],
    trail: { lifetime: 0.4, width: [[0, 0.3], [0.5, 1], [1, 1.6]], colorOverTrail: g([[0, '#4e4642', 0], [0.4, '#4e4642', 0.5], [1, '#5a524c', 0.85]]), minVertexDistance: 0.03 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  wreckFire('wreck_fire', 'linger', 24),
  wreckFire('wreck_fire_b', 'dissipation', 16),
  wreckBed('wreck_bed', 'linger', 9),
  wreckBed('wreck_bed_b', 'dissipation', 7),
  {
    id: 'embers', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 22, bursts: [{ time: 0, count: 20 }],
    lifetime: [1.4, 2.0], speed: [0.2, 0.6], size: [0.025, 0.04], shape: { type: 'sphere', radius: 0.6 }, space: 'world',
    velocity: [0.05, 1.2, 0], noise: { strength: 0.25, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
];

const GRADS: Record<string, Gradient> = {
  ...FIRE,
  sparks_b: FIRE.sparks!, sparks_c: FIRE.sparks!, sparks_d: FIRE.sparks!,
  wreck_fire_b: FIRE.wreck_fire!, wreck_smoke_b: FIRE.wreck_smoke!, wreck_bed_b: FIRE.wreck_bed!,
};

export default defineEffect({
  id: 'explosion/vehicle',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 4.8,
  seed: 5,
  phases: [
    { name: 'anticipation', start: 0, end: AT },
    { name: 'impact', start: AT, end: 0.85 },
    { name: 'hold', start: 0.85, end: 1.8 },
    { name: 'linger', start: 1.8, end: 3.4 },
    { name: 'dissipation', start: 3.4, end: 4.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: GRADS } },
  materials: {
    cloud: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.6, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.35, scroll: [0, 0.05], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.18, edge: 0.3, edgeColor: '#5e5650' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Fire bits: warped soft quads; the ramp reads their alpha (dense middle hot, thin rim soot), noise erodes the rim.
    fire: { nodes: [
      { node: 'distortion', strength: 0.07, scale: 0.5, scroll: [0.05, 0.3] },
      { node: 'noise', scale: 0.3, scroll: [0, 0.22], octaves: 2, seed: 11 },
      { node: 'ramp', input: 'alpha', gradient: FIRE_RAMP },
      { node: 'dissolve', from: 0.02, to: 0.28, edge: 0.25, edgeColor: '#5a1e0c' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Wreck fire: the fire stack with a light erosion that never hollows a lick into a ring.
    wreck: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 0.6, scroll: [0, 0.45] },
      { node: 'noise', scale: 0.35, scroll: [0, 0.4], octaves: 2, seed: 17 },
      { node: 'ramp', input: 'alpha', gradient: FIRE_RAMP },
      { node: 'dissolve', from: 0.04, to: 0.26, edge: 0.18, edgeColor: '#7a2a0e' },
      { node: 'soft', distance: 0.3 },
    ] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 1.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 2, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
    // Soot bits: warped soft quads; the ramp reads the noise (lit curls, near-black folds), the same noise eats them.
    // Broad noise (about two folds per bit), a low-contrast ramp and an edge colour inside the ramp: no stamped detail.
    soot: { nodes: [
      { node: 'distortion', strength: 0.07, scale: 0.5, scroll: [0.03, 0.1] },
      { node: 'noise', scale: 0.2, scroll: [0.02, 0.05], octaves: 2, seed: 7 },
      { node: 'ramp', input: 'mask', gradient: SOOT_RAMP },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.35, edgeColor: '#38322e' },
      { node: 'soft', distance: 0.6 },
    ] },
    soot_b: { nodes: [
      { node: 'distortion', strength: 0.06, scale: 0.45, scroll: [-0.03, 0.12] },
      { node: 'noise', scale: 0.26, scroll: [-0.02, 0.07], octaves: 2, seed: 23 },
      { node: 'ramp', input: 'mask', gradient: SOOT_RAMP },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.35, edgeColor: '#38322e' },
      { node: 'soft', distance: 0.6 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.014, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADS[e.id]! })),
  lights: [
    { id: 'blast', anchor: 'target', phase: 'impact', color: '#ffb870', intensity: [[0, 9], [0.4, 5], [1, 3]], range: 9 },
    { id: 'wreck', anchor: 'target', phase: 'linger', color: '#ffa860', intensity: [[0, 3.5], [0.5, 3], [1, 2.2]], range: 4 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.09, frequency: 20, seconds: 0.4 }] },
});
