// explosion/nuke, realistic (fire; ultimate): the largest blast, told by its rise. A swelling point of light, then a
// white sky-wide flash; the generated fireball (textures/flipbooks/k6lite/fire_explosion_s13.png, three copies) climbs
// and slows under its own weight into the head of the cloud; a stem of smoke (k6lite/smoke_puff_s21/s22) is fed from
// the ground behind it, lit orange from below at first; a cap of big smoke clips rises on the same path, spreads and
// hangs; a base surge of dust rolls out along the ground; debris and sparks are thrown high and fall; a scorch stays.
// Smoke is desaturated warm grey and outlives the fire by seconds. Numbers are art, tuned by eye on the renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;
const BLAST = { file: 'textures/flipbooks/k6lite/fire_explosion_s13.png' } as const;
const PUFF_A = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
const PUFF_B = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
/** Rise of the cloud: start speed up and the slowing (m/s, m/s^2). Fire, cap and stem share it, so they stack. */
const RISE = 1.02;
const SLOW = 0.28;

/** Smoke lit from the fire below at first, cooling to warm grey, fading by alpha. */
const smoke = (hot: number, a = 0.9): Gradient => [
  { t: 0, color: '#b07a58', a: 0 }, { t: 0.06, color: '#b07a58', a }, { t: hot, color: '#6e6864', a: a * 0.95 },
  { t: 0.75, color: '#6e6864', a: a * 0.7 }, { t: 1, color: '#6e6864', a: 0 },
];

/** Size range scaled. */
const scaleSize = (s: Emitter['size'], k: number): Emitter['size'] => (typeof s === 'number' ? s * k : [s[0] * k, s[1] * k]);
/** Flipbooks carry their own colour (white keys only, the full atlas): the authored smoke tint moves to a soft,
 * noise-broken shade twin drawn over the clips (order 1), which turns the white clip smoke warm grey and gives it its
 * value on a light ground. The fire clips draw over the shades (order 2). */
const withShade = (list: Emitter[]): Emitter[] => list.flatMap((e) => {
  if (!e.textureSheet || e.colorOverLifetime.every((k) => k.color.toLowerCase() === '#ffffff')) return [e];
  const { textureSheet: _sheet, ...rest } = e;
  const shade: Emitter = {
    ...rest, id: `${e.id}_shade`, size: scaleSize(e.size, 1),
    colorOverLifetime: e.colorOverLifetime.map((k) => ({ ...k, a: Math.min(1, k.a * 0.9) })),
    render: { ...e.render, texture: 'soft_circle', material: 'shade', order: 1 },
  };
  return [{ ...e, colorOverLifetime: e.colorOverLifetime.map((k) => ({ ...k, color: '#ffffff' })) }, shade];
});

const emitters: Emitter[] = withShade([
  {
    // Scorch: a wide burn on the ground under everything, stays to the end.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 5.6, size: 3.4, bursts: [{ time: 0.1, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: '#1e1410', a: 0 }, { t: 0.05, color: '#1e1410', a: 0.8 }, { t: 0.8, color: '#1e1410', a: 0.65 }, { t: 1, color: '#1e1410', a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.1, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Ground flash: the ground lit white-hot far around the blast.
    id: 'ground_flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.1, size: 3.8, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.3, color: F[3], a: 0.6 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.3, order: -1 },
  },
  {
    // Anticipation: a point of light swelling on the ground before the burst.
    id: 'swell', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.2, size: 1.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[3], a: 0.2 }, { t: 1, color: F[4], a: 1 }],
    sizeOverLifetime: [[0, 0.2], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
  },
  // Base surge: dust rolling out low along the ground to both sides, slow and heavy.
  ...([['surge_l', -1], ['surge_r', 1]] as const).map(([id, sx]): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [2.2, 2.7], speed: [0.05, 0.15], size: [0.8, 1.0], bursts: [{ time: 0.08, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0.45 * sx, 0.04, 0],
    colorOverLifetime: [{ t: 0, color: '#a08068', a: 0 }, { t: 0.1, color: '#a08068', a: 0.6 }, { t: 0.6, color: '#8a7c72', a: 0.4 }, { t: 1, color: '#8a807a', a: 0 }],
    sizeOverLifetime: [[0, 0.5], [1, 1.3]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF_A, blend: 'alpha', intensity: 1, material: 'smoke' },
  })),
  // Stem: smoke fed from the ground through the hold and linger, rising slower than the head, so it stacks into a
  // column that stays joined to the ground under the cap.
  ...(['hold', 'linger'] as const).map((phase): Emitter => ({
    id: `stem_${phase}`, phase, anchor: 'target', loop: true, maxParticles: 24,
    lifetime: [2.3, 2.6], speed: 0, size: [0.65, 0.75], rate: 10, bursts: [], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.72, 0], gravity: 0.06,
    colorOverLifetime: [
      { t: 0, color: '#8a7466', a: 0 }, { t: 0.12, color: '#8a7466', a: 0.7 }, { t: 0.4, color: '#827c78', a: 0.65 },
      { t: 0.8, color: '#827c78', a: 0.45 }, { t: 1, color: '#827c78', a: 0 },
    ],
    sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 1.35]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF_B, blend: 'alpha', intensity: 1, material: 'smoke' },
  })),
  // Cap: big smoke clips rising on the head's path; the side ones drift out, so the head spreads wide and flat.
  ...([['cap', 0, 3], ['cap_l', -0.4, 3], ['cap_r', 0.4, 3]] as const).map(([id, vx, n]): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n,
    lifetime: [5, 5.4], speed: [0.05, 0.15], size: vx === 0 ? [1.4, 1.6] : [1.3, 1.45], bursts: [{ time: vx === 0 ? 0.25 : 0.4, count: n }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [vx, RISE, 0], gravity: SLOW,
    colorOverLifetime: smoke(0.35),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.3]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF_A, blend: 'alpha', intensity: 1, material: 'smoke' },
  })),
  ...([['cap_fire_l', -0.4, 0.1, 1.6], ['cap_fire_r', 0.45, 0.16, 1.45]] as const).map(([id, vx, time, size]): Emitter => ({
    // Cap fire: smaller fireballs riding up to either side of the main one, so the head is broad.
    id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 4.3, size, bursts: [{ time, count: 1 }], rotation: vx < 0 ? 120 : 300,
    shape: { type: 'point' }, space: 'world', velocity: [vx, RISE + 0.35, 0], gravity: SLOW * 2.2,
    colorOverLifetime: white([[0, 1], [0.18, 1], [0.31, 0]]),
    sizeOverLifetime: [[0, 0.7], [0.14, 1], [0.47, 1.15], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime' },
    render: { mode: 'billboard', texture: BLAST, blend: 'alpha', intensity: 1, material: 'clip', order: 2 },
  })),
  {
    // The main fireball: the generated clip, large, climbing and slowing into the head of the cloud.
    id: 'fireball', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 5.1, size: 2.3, bursts: [{ time: 0, count: 1 }], velocity: [0, RISE + 0.45, 0], gravity: SLOW * 2.2,
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.165, 1], [0.28, 0]]),
    sizeOverLifetime: [[0, 0.75], [0.12, 1], [0.47, 1.1], [1, 1.1]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime' },
    render: { mode: 'billboard', texture: BLAST, blend: 'alpha', intensity: 1.1, material: 'clip', order: 2 },
  },
  {
    // Heat haze: one large subtle quad over the fire, rising with it.
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.2, size: 3.2, bursts: [{ time: 0.05, count: 1 }], velocity: [0, RISE, 0], gravity: SLOW * 2,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: white([[0, 0], [0.2, 1], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Flash: a white bloom that washes the view for a moment, then dies over a few frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.7, size: 2.3, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.8, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.2, color: F[4], a: 0.45 }, { t: 0.6, color: F[3], a: 0.12 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.15, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2 },
  },
  {
    // Debris: dark chunks thrown high at ~45 degrees, falling under gravity and skipping before they settle.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    lifetime: [1.6, 2.2], speed: [2.8, 4.2], size: [0.05, 0.09], bursts: [{ time: 0.03, count: 22 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 38, radius: 0.4 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.5 },
    colorOverLifetime: [{ t: 0, color: F[3], a: 1 }, { t: 0.15, color: '#5a3426', a: 1 }, { t: 0.5, color: '#3a2a22', a: 0.9 }, { t: 1, color: '#3a2a22', a: 0 }],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: hot streaks in jets, out and up, falling and skipping on the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 60,
    lifetime: [0.8, 1.2], speed: [2.6, 4], size: [0.045, 0.075], bursts: [{ time: 0.02, count: 54 }],
    shape: { type: 'cone', angle: 42, radius: 0.4 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.4, color: F[3], a: 1 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.3 },
  },
  {
    // Embers: glowing bits carried up inside the column, cooling as they climb.
    id: 'embers', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    lifetime: [1.6, 2.4], speed: [0.2, 0.5], size: [0.025, 0.045], bursts: [{ time: 0, count: 22 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, RISE, 0], gravity: -0.1,
    noise: { strength: 0.5, frequency: 2, scrollSpeed: 1, octaves: 2 },
    colorOverLifetime: [{ t: 0, color: F[3], a: 0 }, { t: 0.1, color: F[3], a: 1 }, { t: 1, color: F[1], a: 0 }],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.8 },
  },
]);

export default defineEffect({
  id: 'explosion/nuke',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: 6,
  seed: 7,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'impact', start: 0.18, end: 0.6 },
    { name: 'hold', start: 0.6, end: 2.2 },
    { name: 'linger', start: 2.2, end: 4.2 },
    { name: 'dissipation', start: 4.2, end: 6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.5 }] },
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'soft', distance: 0.8 }] },
    shade: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 1.5, scroll: [0.02, 0.05] },
        { node: 'soft', distance: 0.6 },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.5 }, { node: 'refraction', strength: 0.014, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffc070', intensity: [[0, 12], [0.4, 8], [1, 4]], range: 12 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 16, seconds: 0.6 }] },
});
