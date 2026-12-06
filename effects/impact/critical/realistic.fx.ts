// impact/critical, realistic (damage, neutral in a cool slate ramp): a heavy blow that lands hard and drives through.
// Anticipation: a cool glint pinches in on the contact for a few frames. Peak: one ragged white-hot flash stretched
// along the line of the blow (down to the right), over a darker slate shell so it keeps its shape on a light ground,
// with a white-hot core; a dense jet of streaks of mixed length thrown out the far side of the blow that arcs over
// under gravity and skips on the ground, a short spray kicked back up the other way, and angular slate chips that
// tumble out, bounce once and settle. Residue: a blue-grey dust plume blown along the blow (darker than the hit,
// noise-eroded) that thins out slowly, a faint air shimmer, and a low haze that hangs last. No rings, no round flash.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light (reference; the look below cools it toward slate). */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** Cool slate ramp: dark outline, mid body, light, near-white core. */
const S = { dark: '#2c3340', deep: '#46505f', mid: '#6c7889', light: '#aeb9c8', pale: '#dbe2ec', white: '#f6f9fd' } as const;
/** Dust: blue-grey, below the hit in value and saturation. */
const DUST = ['#3a4454', '#4e5a6c', '#66748a'] as const;

/** The line of the blow: in from the upper left, out to the lower right (and a little toward the camera). */
const BLOW: Vec3 = [0.86, -0.42, 0.28];
const AT = 0.12;
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });

/** A jet of streaks along `v` (m/s) with a random part `spread`, falling and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number], stretch: number, time: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4,
  lifetime: life, speed: spread, size, bursts: [{ time, count }],
  shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.4, dampen: 0.45, lifetimeLoss: 0.3 },
  colorOverLifetime: [{ t: 0, color: S.white, a: 1 }, { t: 0.06, color: S.pale, a: 1 }, { t: 0.2, color: S.mid, a: 1 }, { t: 0.8, color: S.deep, a: 0.9 }, { t: 1, color: S.dark, a: 0 }],
  sizeOverLifetime: [[0, 1], [1, 0.45]],
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1.25, order: 1 },
});

/** Chip mesh: a small three-sided pyramid, so each chip shows hard facets. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.9, segments: 3 };

const emitters: Emitter[] = [
  {
    // Haze: a faint low slate haze that hangs over the spot after everything else.
    id: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [1.2, 1.4], speed: [0.05, 0.12], size: [1.0, 1.3], bursts: [{ time: AT + 0.12, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0.15, 0.12, 0],
    colorOverLifetime: [{ t: 0, color: DUST[1], a: 0 }, { t: 0.25, color: DUST[1], a: 0.22 }, { t: 0.7, color: DUST[0], a: 0.12 }, { t: 1, color: DUST[0], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Plume: blue-grey dust blown out along the blow, uneven lumps of different size and speed, thinning slowly.
    id: 'plume', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.9, 1.3], speed: [0.2, 0.8], size: [0.35, 0.85], bursts: [{ time: AT + 0.01, count: 5 }, { time: AT + 0.06, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [1.1, 0.25, 0.2], gravity: -0.3,
    colorOverLifetime: [{ t: 0, color: DUST[2], a: 0 }, { t: 0.06, color: DUST[1], a: 0.6 }, { t: 0.35, color: DUST[1], a: 0.46 }, { t: 0.7, color: DUST[0], a: 0.24 }, { t: 1, color: DUST[0], a: 0 }],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Shimmer: one subtle air-distortion quad over the contact.
    id: 'shimmer', phase: 'impact', anchor: 'target', ...one(AT), space: 'world',
    lifetime: 0.35, size: 1.1,
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 0 }, { t: 0.15, color: '#ffffff', a: 0.8 }, { t: 1, color: '#ffffff', a: 0 }],
    sizeOverLifetime: [[0, 0.6], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'shimmer' },
  },
  {
    // Chips: angular slate chips knocked out along the blow, arcing over, bouncing once and settling.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.8, 1.1], speed: [0.6, 1.8], size: [0.07, 0.12], bursts: [{ time: AT + 0.01, count: 11 }], rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [1.7, 2.0, 0.4], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    colorOverLifetime: [{ t: 0, color: S.mid, a: 1 }, { t: 0.85, color: S.deep, a: 1 }, { t: 1, color: S.deep, a: 0 }],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pinch (anticipation): a cool glint that tightens on the contact for a few frames before the blow lands.
    id: 'pinch', phase: 'impact', anchor: 'target', ...one(0), space: 'world',
    lifetime: AT + 0.01, size: 0.22, velocity: [BLOW[0] * 0.5, BLOW[1] * 0.5, 0],
    colorOverLifetime: [{ t: 0, color: S.light, a: 0 }, { t: 0.5, color: S.pale, a: 0.6 }, { t: 1, color: S.white, a: 1 }],
    sizeOverLifetime: [[0, 0.4], [1, 1]],
    render: { mode: 'stretched', stretch: 1.2, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Shell: darker slate lobes under the flash along the blow, so the peak keeps a ragged shape on a light ground.
    id: 'shell', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.18, 0.24], speed: [0.3, 0.9], size: [0.7, 0.95], bursts: [{ time: AT, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.24 }, space: 'world', velocity: [-BLOW[0] * 1.1, -BLOW[1] * 1.1, 0],
    colorOverLifetime: [{ t: 0, color: S.deep, a: 0.95 }, { t: 0.3, color: S.deep, a: 0.9 }, { t: 0.7, color: S.dark, a: 0.5 }, { t: 1, color: S.dark, a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: 0 },
  },
  {
    // Flash: one ragged soft flash stretched along the blow, two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...one(AT), space: 'world',
    lifetime: 0.2, size: 0.5, velocity: [BLOW[0] * 6, BLOW[1] * 6, 0],
    colorOverLifetime: [{ t: 0, color: S.white, a: 1 }, { t: 0.3, color: S.pale, a: 1 }, { t: 0.65, color: S.light, a: 0.7 }, { t: 1, color: S.mid, a: 0 }],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'cloud', order: 1 },
  },
  {
    // Flecks: short fast flecks off the contact in uneven directions, one to two frames.
    id: 'flecks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.1, 0.16], speed: [1.6, 3.4], size: [0.035, 0.05], bursts: [{ time: AT, count: 12 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [1.2, 0.4, 0],
    colorOverLifetime: [{ t: 0, color: S.white, a: 1 }, { t: 0.5, color: S.pale, a: 1 }, { t: 1, color: S.mid, a: 0 }],
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  // Main jet out the far side of the blow, long and dense; a short spray kicked back up the other way.
  jet('jet', 48, [3.8, 1.0, 0.8], [0.4, 2.0], [0.35, 0.65], [0.045, 0.07], 0.075, AT),
  jet('jet_low', 16, [3.0, -0.4, 0.5], [0.3, 1.2], [0.25, 0.45], [0.04, 0.055], 0.05, AT + 0.01),
  jet('kick', 12, [-1.8, 2.8, -0.3], [0.2, 1.0], [0.25, 0.45], [0.036, 0.05], 0.045, AT + 0.015),
  {
    // Core: the white-hot contact point, the brightest thing in the peak frame.
    id: 'core', phase: 'impact', anchor: 'target', ...one(AT), space: 'world',
    lifetime: 0.17, size: 0.42,
    colorOverLifetime: [{ t: 0, color: S.white, a: 1 }, { t: 0.4, color: S.pale, a: 0.6 }, { t: 1, color: S.light, a: 0 }],
    sizeOverLifetime: [[0, 1], [0.3, 0.85], [1, 0.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
];

export default defineEffect({
  id: 'impact/critical',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.1 },
    { name: 'dissipation', start: 1.1, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  materials: {
    // Soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 7 },
      { node: 'dissolve', from: 0.05, to: 0.45, edge: 0.3, edgeColor: '#4a5362' },
      { node: 'soft', distance: 0.3 },
    ] },
    shimmer: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.01, scale: 4, scroll: [0, 0.5], source: 'noise' }] },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#dfe6f2', intensity: [[0, 0], [0.3, 5], [0.6, 1.5], [1, 0]], range: 3 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 26, seconds: 0.14 }], hitstop: { seconds: 0.06 } },
});
