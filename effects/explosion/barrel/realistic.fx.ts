// explosion/barrel, realistic (fire; damage): a fuel barrel going up. Medium and low: the blast spreads wide along the
// ground rather than climbing (a squat fireball from the generated clip, textures/flipbooks/k6lite/fire_explosion_s13.png,
// plus two flanking copies thrown out sideways), heavy debris chunks and hot sparks thrown out at ~45 degrees that fall
// under gravity and skip on the ground, a dust skirt rolling out, a heat-haze quad, then grey-brown smoke from the
// generated puff clips (k6lite/smoke_puff_s21/s22) that outlives the fire and a scorch that stays to the end.
// Anticipation: a short hiss of sparks and a glow at the base before the burst. Numbers are art, tuned by eye on the
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;
const BLAST = { file: 'textures/flipbooks/k6lite/fire_explosion_s13.png' } as const;
const PUFF_A = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
const PUFF_B = { file: 'textures/flipbooks/k6lite/smoke_puff_s22.png' } as const;
/** The puff atlases' late cells are cut flat at the cell edge (hard X/A lines once rotated): play frames 0-6 only. */
const UNCUT = 0.4;
/** Smoke: desaturated warm grey, darker as it thickens, fading by alpha. */
const SMOKE: Gradient = [
  { t: 0, color: '#4e4038', a: 0 }, { t: 0.2, color: '#4e4038', a: 0.95 }, { t: 0.4, color: '#46403c', a: 0.85 }, { t: 0.65, color: '#46403c', a: 0.5 },
  { t: 0.85, color: '#4a4542', a: 0.18 }, { t: 1, color: '#4a4542', a: 0 },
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
    ...rest, id: `${e.id}_shade`, size: scaleSize(e.size, 1.1),
    colorOverLifetime: e.colorOverLifetime.map((k) => ({ ...k, a: Math.min(1, k.a * 0.95 * (1 + 0.8 * k.t)) })),
    render: { ...e.render, texture: 'soft_circle', material: 'shade', order: 1 },
  };
  return [{ ...e, colorOverLifetime: e.colorOverLifetime.map((k) => ({ ...k, color: '#ffffff', a: k.a * 0.2 })) }, shade];
});

const emitters: Emitter[] = withShade([
  {
    // Scorch: a dark burn on the ground, laid under everything, stays to the end.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 3.3, size: 2.4, bursts: [{ time: 0.04, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[0], a: 0 }, { t: 0.05, color: '#1e1410', a: 0.8 }, { t: 0.75, color: '#1e1410', a: 0.65 }, { t: 1, color: '#1e1410', a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.08, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Ground flash: the ground lit white-hot under the blast for a few frames.
    id: 'ground_flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.6, size: 2.6, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.3, color: F[3], a: 0.6 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: -1 },
  },
  {
    // Anticipation: a glow building at the base of the barrel.
    id: 'fuse_glow', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.16, size: 0.9, bursts: [{ time: 0, count: 1 }], velocity: [0, 0, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[2], a: 0 }, { t: 1, color: F[3], a: 0.8 }],
    sizeOverLifetime: [[0, 0.4], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  {
    // Smoke: grey-brown clips that rise slowly from the blast and outlive the fire by seconds.
    id: 'smoke', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [3.1, 3.3], speed: [0.05, 0.15], size: [1.9, 2.2], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.55, 0],
    colorOverLifetime: SMOKE,
    sizeOverLifetime: [[0, 0.6], [0.4, 1.05], [1, 1.35]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'lifetime', cycles: UNCUT },
    render: { mode: 'billboard', texture: PUFF_A, blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    id: 'smoke_b', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [2.9, 3.1], speed: [0.05, 0.15], size: [1.7, 1.9], bursts: [{ time: 0.08, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 0.4, 0],
    colorOverLifetime: SMOKE,
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.3]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'lifetime', cycles: UNCUT },
    render: { mode: 'billboard', texture: PUFF_B, blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    // Dust skirt: low dusty puffs rolling out along the ground from the base.
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [1.0, 1.3], speed: [0.45, 0.7], size: [0.7, 0.85], bursts: [{ time: 0.04, count: 9 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 86, radius: 0.3 }, space: 'world', velocity: [0, 0.1, 0],
    colorOverLifetime: [{ t: 0, color: '#a08068', a: 0 }, { t: 0.12, color: '#a08068', a: 0.5 }, { t: 1, color: '#8a807a', a: 0 }],
    sizeOverLifetime: [[0, 0.5], [1, 1.25]],
    textureSheet: { cols: 4, rows: 4, frames: 16, mode: 'lifetime', cycles: UNCUT },
    render: { mode: 'billboard', texture: PUFF_B, blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  ...([['flank_l', -1], ['flank_r', 1]] as const).map(([id, sx]): Emitter => ({
    // Flank fireballs: smaller copies of the clip thrown out low to each side, so the blast is wide and squat.
    id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    // Not a mirrored pair: the left one low, wide and early; the right one small, late, higher and toward the camera.
    lifetime: sx < 0 ? 1.9 : 1.4, size: sx < 0 ? 1.5 : 1.0, bursts: [{ time: sx < 0 ? 0.02 : 0.12, count: 1 }],
    rotation: sx < 0 ? 40 : 290, velocity: sx < 0 ? [-1.7, 0.2, -0.2] : [0.9, 0.75, 0.5], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 0.55], [0.12, 1], [0.3, 1], [0.6, 0]]),
    sizeOverLifetime: [[0, 0.7], [0.15, 1], [0.5, 1.15], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime' },
    render: { mode: 'billboard', texture: BLAST, blend: 'alpha', intensity: 1, material: 'clip', order: 0 },
  })),
  {
    // The main fireball: the generated clip, squat and close to the ground, rising only a little.
    id: 'fireball', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.4, size: 2.5, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.55, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 0.55], [0.12, 1], [0.3, 1], [0.6, 0]]),
    sizeOverLifetime: [[0, 0.8], [0.15, 1], [0.5, 1.1], [1, 1.1]],
    textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime' },
    render: { mode: 'billboard', texture: BLAST, blend: 'alpha', intensity: 1, material: 'clip', order: 0 },
  },
  {
    // Heat haze: one large subtle quad over the fire.
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.3, size: 2.2, bursts: [{ time: 0.05, count: 1 }], velocity: [0, 0.6, 0],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: white([[0, 0], [0.2, 1], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Debris: dark barrel chunks thrown out at ~45 degrees, falling under gravity and skipping before they settle.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 18,
    lifetime: [1.0, 1.4], speed: [3, 5], size: [0.05, 0.09], bursts: [{ time: 0.02, count: 16 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 55, radius: 0.25 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.5 },
    colorOverLifetime: [{ t: 0, color: F[2], a: 1 }, { t: 0.3, color: '#4a3226', a: 1 }, { t: 0.7, color: '#3a2a22', a: 0.9 }, { t: 1, color: '#3a2a22', a: 0 }],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: hot streaks out and up in a few jets, falling and skipping on the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
    lifetime: [0.6, 1.0], speed: [4, 6.5], size: [0.04, 0.07], bursts: [{ time: 0.01, count: 34 }],
    shape: { type: 'cone', angle: 62, radius: 0.3 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.4, color: F[3], a: 1 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // Anticipation hiss: a few sparks spitting from the base just before the burst.
    id: 'hiss', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.2, 0.3], speed: [2, 3], size: [0.03, 0.04], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'cone', angle: 30, radius: 0.1 }, space: 'world', gravity: 6,
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 1, color: F[2], a: 0 }],
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  {
    // Embers: a few slow glowing bits drifting up through the smoke after the fire.
    id: 'embers', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [1.2, 1.8], speed: [0.3, 0.7], size: [0.025, 0.04], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, 0.8, 0], gravity: -0.2,
    noise: { strength: 0.6, frequency: 2, scrollSpeed: 1, octaves: 2 },
    colorOverLifetime: [{ t: 0, color: F[3], a: 0 }, { t: 0.1, color: F[3], a: 1 }, { t: 1, color: F[1], a: 0 }],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.8 },
  },
]);

export default defineEffect({
  id: 'explosion/barrel',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 3.6,
  seed: 3,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.45 },
    { name: 'hold', start: 0.45, end: 1.2 },
    { name: 'linger', start: 1.2, end: 2.4 },
    { name: 'dissipation', start: 2.4, end: 3.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.4 }] },
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'soft', distance: 0.6 }] },
    shade: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 1.5, scroll: [0.02, 0.05] },
        { node: 'soft', distance: 0.6 },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffb347', intensity: [[0, 7], [0.5, 4], [1, 1.5]], range: 7 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 22, seconds: 0.3 }] },
});
