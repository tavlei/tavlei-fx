// impact/critical, realistic (damage, neutral in a cool slate ramp): a heavy blow that lands hard and drives through.
// Anticipation: a thin cool glint pinches in on the contact. Peak: one bold silhouette, a white-hot flash stretched
// along the line of the blow (down to the right) with a white core, on a solid dark slate backing that bulges back up
// the blow, so it reads the same on dark and light ground; a dense jet of streaks thrown out the far side that arcs
// over and skips, a short spray kicked back up the other way, angular stone chips and grit that bounce once and settle.
// Residue: a blue-slate dust plume blown along the blow that thins out slowly. No rings, no round flash.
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

/** Procedural rock textures (tools/textures/procedural/rock_chips.py): grey luma, the colour keys give the hue. */
const ROCK = {
  chips: { file: 'textures/procedural/rock_chips.png' },
  grit: { file: 'textures/procedural/rock_grit.png' },
};

const emitters: Emitter[] = [
  {
    // Plume: blue-grey dust blown out along the blow, uneven lumps of different size and speed, thinning slowly.
    id: 'plume', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.9, 1.3], speed: [0.1, 0.35], size: [0.6, 0.95], bursts: [{ time: AT + 0.01, count: 4 }, { time: AT + 0.06, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [1.1, 0.25, 0.2], gravity: -0.3,
    colorOverLifetime: [{ t: 0, color: DUST[2], a: 0 }, { t: 0.06, color: DUST[1], a: 0.6 }, { t: 0.35, color: DUST[1], a: 0.46 }, { t: 0.7, color: DUST[0], a: 0.24 }, { t: 1, color: DUST[0], a: 0 }],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Chips: angular slate chips (a 4x4 atlas, one random chip each) knocked out along the blow, arcing over,
    // bouncing once and settling.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.8, 1.1], speed: [0.6, 1.8], size: [0.09, 0.17], bursts: [{ time: AT + 0.01, count: 13 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [1.7, 2.0, 0.4], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0.05 },
    colorOverLifetime: [{ t: 0, color: S.light, a: 1 }, { t: 0.85, color: S.mid, a: 1 }, { t: 1, color: S.mid, a: 0 }],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: ROCK.chips, blend: 'alpha', intensity: 1 },
  },
  {
    // Grit: a few puffs of fine stone grit thrown along the blow, falling out of the plume.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.55, 0.8], speed: [0.2, 0.6], size: [0.45, 0.7], bursts: [{ time: AT + 0.01, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [1.4, 0.7, 0.3], gravity: 2.5,
    colorOverLifetime: [{ t: 0, color: S.light, a: 0 }, { t: 0.08, color: S.light, a: 0.9 }, { t: 0.6, color: S.mid, a: 0.6 }, { t: 1, color: S.mid, a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: ROCK.grit, blend: 'alpha', intensity: 1, order: 0 },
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
    id: 'shell', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.24, 0.3], speed: [0.2, 0.6], size: [0.85, 1.1], bursts: [{ time: AT, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.16 }, space: 'world', velocity: [-BLOW[0] * 0.8, -BLOW[1] * 0.8, 0],
    colorOverLifetime: [{ t: 0, color: S.deep, a: 1 }, { t: 0.4, color: S.dark, a: 0.95 }, { t: 0.75, color: S.dark, a: 0.5 }, { t: 1, color: S.dark, a: 0 }],
    sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'backing', order: 0 },
  },
  {
    // Flash: one ragged soft flash stretched along the blow, two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...one(AT), space: 'world',
    lifetime: 0.24, size: 0.62, velocity: [BLOW[0] * 4, BLOW[1] * 4, 0],
    colorOverLifetime: [{ t: 0, color: S.white, a: 1 }, { t: 0.4, color: S.white, a: 1 }, { t: 0.7, color: S.pale, a: 0.8 }, { t: 1, color: S.light, a: 0 }],
    sizeOverLifetime: [[0, 0.8], [0.25, 1], [1, 0.75]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'backing', order: 1 },
  },
  // Main jet out the far side of the blow, long and dense; a short spray kicked back up the other way.
  jet('jet', 48, [3.8, 1.0, 0.8], [0.4, 2.0], [0.35, 0.65], [0.045, 0.07], 0.075, AT),
  jet('kick', 12, [-1.8, 2.8, -0.3], [0.2, 1.0], [0.25, 0.45], [0.036, 0.05], 0.045, AT + 0.015),
  {
    // Core: the white-hot contact point, the brightest thing in the peak frame.
    id: 'core', phase: 'impact', anchor: 'target', ...one(AT), space: 'world',
    lifetime: 0.2, size: 0.34,
    colorOverLifetime: [{ t: 0, color: S.white, a: 1 }, { t: 0.5, color: S.white, a: 0.9 }, { t: 1, color: S.pale, a: 0 }],
    sizeOverLifetime: [[0, 1], [0.4, 0.9], [1, 0.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, order: 2 },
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
    // Backing: a solid, warped lump (no erosion), for the bold dark backing and the white flash on it.
    backing: { nodes: [{ node: 'distortion', strength: 0.1, scale: 0.7, scroll: [0, 0.2] }, { node: 'soft', distance: 0.3 }] },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#dfe6f2', intensity: [[0, 0], [0.3, 3], [0.6, 1], [1, 0]], range: 2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 26, seconds: 0.14 }], hitstop: { seconds: 0.06 } },
});
