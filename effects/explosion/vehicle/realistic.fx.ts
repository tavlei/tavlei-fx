// explosion/vehicle, realistic (fire; game_changer): a vehicle's fuel tank goes up. Anticipation: the fuel catches,
// a few flame licks and a hiss of sparks at the base under a thin wisp of smoke. Peak: a white-hot flash spread wide and
// low along the ground for two or three frames, then a wide low fuel blast (generated burst atlas
// textures/flipbooks/k6lite/fire_burst_r6_s801.png kept white, its brightness mapped to a desaturated blackbody ramp)
// thrown out sideways, out of which a big turbulent fireball lifts and rolls upward, swelling as it climbs, cooling
// from white-yellow to dull orange to soot. A heavy soot column (k6lite/smoke_puff_r6_s802.png, luma mapped to a dark
// grey-brown ramp) is fed behind the fireball and keeps climbing long after it. Debris: dark angular wreck pieces
// (textures/procedural/rock_chips.png) thrown high that arc down under gravity, bounce and settle, a few burning
// pieces trailing smoke, dense uneven spark jets and slow embers. Residue: the wreck keeps burning, small flame tongues
// at the base under a thin column of smoke, dying down to the end, over a scorch that stays. A dust skirt rolls out
// along the ground and a heat-haze quad sits over the fire. Numbers are art, tuned by eye on the renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light. */
const F: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** Atlas layers keep a white tint (the atlas carries no colour); value and hue come from the material's luma ramp. */
const white = (gr: Gradient): Gradient => gr.map((k) => ({ ...k, color: '#ffffff' }));
/** A luma ramp scaled darker by f (0..1), so a smoke atlas reads as darker soot without tinting the atlas. */
const dim = (gr: Gradient, f: number): Gradient =>
  gr.map((k) => ({ ...k, color: '#' + [1, 3, 5].map((i) => Math.round(parseInt(k.color.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('') }));

const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const GFLASH = { file: 'textures/procedural/ground_flash_a.png' } as const;
/** Smoke atlas brightness -> heavy fuel soot: near-black folds, dark grey-brown curls, a little lighter on the rims. */
const SOOT_RAMP: Gradient = g([[0, '#181413', 1], [0.35, '#302a26', 1], [0.6, '#4c4540', 1], [0.85, '#726a63', 1], [1, '#8e857d', 1]]);

const AT = 0.45; // the blast, after the fuel catches

const FIRE: Record<string, Gradient> = {
  scorch: g([[0, '#1c1412', 0], [0.03, '#1c1412', 0.85], [0.8, '#1c1412', 0.75], [1, '#1c1412', 0]]),
  catch: g([[0, F[3], 0], [0.15, F[3], 0.9], [0.5, F[2], 0.8], [0.8, '#7a3418', 0.5], [1, '#3a2a24', 0]]),
  wisp: g([[0, '#3e3834', 0], [0.2, '#3e3834', 0.5], [1, '#4a4440', 0]]),
  hiss: g([[0, F[4], 1], [0.4, F[3], 1], [1, F[2], 0]]),
  flash: g([[0, '#ffffff', 1], [0.35, F[4], 0.9], [1, F[3], 0]]),
  flash_ground: g([[0, '#ffffff', 1], [0.35, F[4], 0.8], [1, F[3], 0]]),
  core: g([[0, '#ffffff', 1], [0.3, F[4], 0.9], [0.65, F[3], 0.5], [1, F[2], 0]]),
  // Smoke atlas layers stay white; the soot material's luma ramp carries the value.
  // Flame rolls: blackbody, white-yellow to orange, dull red, then soot as they burn out.
  // Desaturated blackbody (not a red-orange blob): pale yellow, dull orange, red-brown, then soot.
  blast: g([[0, '#fff4dc', 1], [0.15, '#f4cc88', 1], [0.4, '#d08a48', 0.95], [0.65, '#8a4a26', 0.85], [0.85, '#3a2e28', 0.55], [1, '#3a2e28', 0]]),
  fireball: g([[0, '#fff8e8', 0.9], [0.12, '#fff4dc', 1], [0.3, '#f4cc88', 1], [0.5, '#d08a48', 0.95], [0.68, '#8a4a26', 0.9], [0.85, '#3e322c', 0.65], [1, '#3e322c', 0]]),
  // Soot: its luma picks SOOT_RAMP; it fades smoothly and outlives the fire.
  soot: white(g([[0, '#a0a0a0', 0], [0.1, '#a0a0a0', 0.9], [0.5, '#b0b0b0', 0.72], [0.8, '#bcbcbc', 0.35], [1, '#c4c4c4', 0]])),
  column: white(g([[0, '#a8a8a8', 0], [0.1, '#a8a8a8', 0.85], [0.5, '#b4b4b4', 0.65], [0.8, '#c0c0c0', 0.3], [1, '#c8c8c8', 0]])),
  dust: g([[0, '#6e625a', 0], [0.1, '#6e625a', 0.55], [0.6, '#5e5650', 0.3], [1, '#5e5650', 0]]),
  haze: g([[0, '#ffffff', 0], [0.2, '#ffffff', 1], [1, '#ffffff', 0]]),
  sparks: g([[0, '#ffffff', 1], [0.12, F[4], 1], [0.45, F[3], 1], [0.85, F[2], 0.9], [1, F[1], 0]]),
  debris: g([[0, F[3], 0], [0.07, F[2], 0], [0.1, F[2], 1], [0.2, '#5a3a2a', 1], [0.4, '#4a3e38', 1], [0.85, '#4a3e38', 1], [1, '#4a3e38', 0]]),
  smokers: g([[0, F[4], 1], [0.2, F[3], 1], [0.6, F[2], 1], [1, '#5a2a18', 0]]),
  embers: g([[0, F[4], 0], [0.1, F[3], 1], [0.6, F[2], 0.9], [1, F[1], 0]]),
  // Wreck fire: small flame tongues, white-yellow at the root to dull orange, then soot at the tips.
  wreck_fire: g([[0, F[4], 0], [0.1, F[3], 1], [0.4, F[2], 0.9], [0.7, '#7a3418', 0.55], [1, '#3a2a24', 0]]),
  wreck_smoke: white(g([[0, '#a0a0a0', 0], [0.15, '#a8a8a8', 0.45], [0.6, '#b4b4b4', 0.3], [1, '#bcbcbc', 0]])),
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
/** Small flame tongues licking up off the wreck (one emitter per phase it burns in). */
const wreckFire = (id: string, phase: 'linger' | 'dissipation', rate: number): Emitter => ({
  id, phase, anchor: 'target', loop: true, rate, maxParticles: 30, bursts: [],
  lifetime: [0.35, 0.55], speed: [0.05, 0.3], size: [0.16, 0.26], shape: { type: 'sphere', radius: 0.35 },
  space: 'world', velocity: [0.05, 1.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.4]],
  collision: { plane: 'ground', bounce: 0, dampen: 0, lifetimeLoss: 0 },
  render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'flame', order: 1 },
});
/** A thin column of smoke off the burning wreck. */
const wreckSmoke = (id: string, phase: 'linger' | 'dissipation', rate: number): Emitter => ({
  id, phase, anchor: 'target', loop: true, rate, maxParticles: 24, bursts: [],
  lifetime: [1.6, 2.0], speed: [0.05, 0.2], size: [0.65, 0.85], rotation: [0, 360], shape: { type: 'sphere', radius: 0.25 },
  space: 'world', velocity: [0.15, 1.0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.9]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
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
    id: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.08, count: 5 }, { time: 0.22, count: 4 }],
    lifetime: [2.9, 3.3], speed: [0.1, 0.3], size: [1.25, 1.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [0.04, 0.88, 0], gravity: 0.08, colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.3, 1], [1, 1.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
  },
  {
    // Soot column: fed from the burning base behind the fireball, climbing and leaning downwind.
    id: 'column', phase: 'hold', anchor: 'target', loop: true, rate: 7, maxParticles: 12, bursts: [],
    lifetime: [2.4, 2.8], speed: [0.05, 0.2], size: [1.0, 1.3], rotation: [0, 360], shape: { type: 'sphere', radius: 0.35 },
    space: 'world', velocity: [0.08, 1.25, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.6]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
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
    id: 'blast', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12, bursts: [{ time: 0, count: 10 }],
    lifetime: [0.7, 1.0], speed: [0.3, 1.0], size: [0.8, 1.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.4 },
    space: 'world', velocity: [-0.5, 0.35, 0.1], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.25]],
    collision: { plane: 'ground', bounce: 0, dampen: 0.2, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'fire' },
  },
  {
    // The fireball: many overlapping flame rolls lifting off the blast and climbing, swelling, cooling to soot.
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    bursts: [{ time: 0.02, count: 12 }, { time: 0.1, count: 9 }],
    lifetime: [1.3, 1.7], speed: [0.2, 0.9], size: [0.85, 1.15], rotation: [0, 360], shape: { type: 'sphere', radius: 0.5 },
    space: 'world', velocity: [0.08, 1.45, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.2, 1], [1, 1.4]],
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
    id: 'core', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.4, 0.55], speed: [0.2, 0.5], size: [1.1, 1.4], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0, 1.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'cloud', order: 1 },
  },
  {
    // Flash: white-hot, spread wide and low (a few noise-broken lobes stretched sideways), two or three frames.
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.16, 0.22], speed: [0.1, 0.3], size: [1.3, 1.8], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'cloud', order: 1 },
  },
  jet('sparks', 30, [1.4, 3.4, 0.2], [1.0, 2.6], [0.7, 1.1], [0.03, 0.045]),
  jet('sparks_b', 24, [-2.2, 2.6, -0.3], [1.0, 2.8], [0.6, 1.0], [0.028, 0.042]),
  jet('sparks_c', 16, [0.3, 5.2, 0.3], [1.0, 2.5], [0.8, 1.2], [0.026, 0.038]),
  jet('sparks_d', 12, [-0.8, 1.4, 0.6], [1.0, 2.5], [0.5, 0.8], [0.026, 0.038]),
  {
    // Debris: dark angular wreck pieces thrown high, arcing down under gravity, bouncing once and settling.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26, bursts: [{ time: 0.01, count: 24 }],
    lifetime: [1.6, 2.2], speed: [1.5, 4.0], size: [0.09, 0.18], rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 },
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
  wreckFire('wreck_fire_b', 'dissipation', 12),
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
  wreck_fire_b: FIRE.wreck_fire!, wreck_smoke_b: FIRE.wreck_smoke!,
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
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2220' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Fire rolls: warped, noise-eroded edges that char dark as they burn away.
    fire: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 1.0, scroll: [0, 0.25] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.12], octaves: 3, seed: 9 },
      { node: 'dissolve', from: 0.05, to: 0.45, edge: 0.2, edgeColor: '#3a2a22' },
      { node: 'soft', distance: 0.4 },
    ] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 1.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 2, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: dim(SOOT_RAMP, 0.7) }, { node: 'soft', distance: 0.6 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.014, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: GRADS[e.id]! })),
  lights: [
    { id: 'blast', anchor: 'target', phase: 'impact', color: '#ffb870', intensity: [[0, 9], [0.4, 5], [1, 3]], range: 9 },
    { id: 'wreck', anchor: 'target', phase: 'linger', color: '#ffa860', intensity: [[0, 2.5], [0.5, 2], [1, 1.5]], range: 3 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.09, frequency: 20, seconds: 0.4 }] },
});
