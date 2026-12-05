// impact/flash, realistic (basic): a hit that reads as light, not matter. A white-hot pinpoint and a brief ragged burst
// of lit glow (a few soft blobs warped ragged by a distortion material, white-hot to amber to rust, rising a little),
// a soft bloom that dies over three frames, a short heat shimmer, two or three tight jets of hot streaks and one dark wisp of smoke that the
// flash leaves behind (Kandinsky 6 Lite video -> 4x4 flipbook, textures/flipbooks/k6lite/smoke_puff_s21.png, untinted,
// over a faint veil in the element's smoke colour), rising and thinning. Almost no debris; the opposite of blunt. No rings. `neutral` plays it
// cool slate blue.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Look = {
  /** taxonomy/element.yaml ramp, dark to light. */
  ramp: readonly [string, string, string, string, string];
  /** Smoke greys, dark to light (lower saturation than the ramp). */
  smoke: readonly [string, string, string];
  /** Glint cooling, hot to cold. */
  hot: readonly [string, string, string];
  /** Bloom strength: a grey-white bloom reads larger than a warm one, so neutral's is weaker. */
  bloom: number;
};
const PHYSICAL: Look = {
  // a real hue: white-hot core, amber body, rust edge; warm brown smoke
  ramp: ['#3a1a0c', '#7a3416', '#cc6a26', '#f6b25a', '#fff6e4'],
  smoke: ['#3e2e24', '#5a4638', '#7a6454'],
  hot: ['#fff4e0', '#f6c27a', '#c8682a'],
  bloom: 1,
};
const NEUTRAL: Look = {
  // a definite cool blue: blue-white core, steel-blue body, dark blue edge; blue-grey smoke
  ramp: ['#14223a', '#2e5080', '#5a8cc8', '#a8ccf4', '#f0f8ff'],
  smoke: ['#1c2c46', '#30466a', '#4e6890'],
  hot: ['#f0f8ff', '#a8ccf4', '#4a7cbc'],
  bloom: 0.35,
};
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_s21.png' } as const;
const one = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** The burst stands a little above the contact: it rises `RISE` over `LIFE` and stops (v = 2h / life, g = v / life). */
const LIFE = 0.38;
const RISE = 0.18;
const lift = { velocity: [0, (2 * RISE) / LIFE, 0] as [number, number, number], gravity: (2 * RISE) / LIFE / LIFE };

const build = ({ ramp: P, smoke: S, hot: H, bloom: B }: Look): Emitter[] => [
  {
    // Wisp: one thin curl of smoke left behind, rising and thinning; the residue.
    id: 'wisp', phase: 'impact', anchor: 'target', ...one, space: 'world',
    bursts: [{ time: 0.07, count: 1 }], lifetime: 1.0, size: 1.0, rotation: -12, velocity: [0.04, 0.55, 0],
    // the atlas carries the colour (white tint); the element's smoke colour is the veil under it
    colorOverLifetime: g([0, '#ffffff', 0], [0.1, '#ffffff', 0.2], [0.6, '#ffffff', 0.1], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.45], [0.4, 0.85], [1, 1.15]],
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    // Shimmer: hot air over the hit, bent for a few frames (white keeps the scene colour; alpha sets the strength).
    id: 'shimmer', phase: 'impact', anchor: 'target', ...one, space: 'world',
    lifetime: 0.5, size: 1.3, velocity: [0, 0.5, 0],
    colorOverLifetime: g([0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [0.6, '#ffffff', 0.4], [1, '#ffffff', 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Bloom: the soft light the flash throws, wide and low, dying over three frames.
    id: 'bloom', phase: 'impact', anchor: 'target', ...one, space: 'world', ...lift,
    lifetime: 0.2, size: 0.8,
    colorOverLifetime: g([0, P[3], 0.4 * B], [0.3, P[2], 0.16 * B], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.55], [0.2, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3 },
  },
  {
    // Veil: the element's smoke colour, a faint ragged cast under the untinted wisp.
    id: 'veil', phase: 'impact', anchor: 'target', ...one, space: 'world',
    bursts: [{ time: 0.07, count: 1 }], lifetime: 1.0, size: 1.1, rotation: 30, velocity: [0.04, 0.55, 0],
    colorOverLifetime: g([0, S[0], 0], [0.12, S[0], 0.75], [0.6, S[0], 0.4], [1, S[0], 0]),
    sizeOverLifetime: [[0, 0.45], [0.4, 0.85], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ragged' },
  },
  {
    // Burst: the ragged lit body of the flash, a few soft blobs warped ragged, white-hot to amber to rust (slate in
    // neutral), rising a little and gone in a third of a second.
    id: 'burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.3, 0.4], speed: [0.4, 0.9], size: [0.45, 0.8], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', ...lift,
    colorOverLifetime: g([0, P[3], 0.9], [0.2, P[3], 1], [0.5, P[2], 0.85], [0.8, P[1], 0.45], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.55], [0.3, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ragged' },
  },
  // Jets: two or three tight jets of hot streaks flicked out of the flash in uneven directions; the only debris.
  ...([['jet_a', [2.6, 2.2, 0.2], 5], ['jet_b', [-2.2, 1.4, 0.3], 4], ['jet_c', [0.6, -1.2, 0.4], 3]] as const).map(([id, v, n]): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: n + 2,
    lifetime: [0.14, 0.24], speed: [0.3, 0.8], size: [0.026, 0.036], bursts: [{ time: 0, count: n }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [v[0], v[1], v[2]], gravity: 6,
    colorOverLifetime: g([0, H[0], 1], [0.25, H[1], 1], [0.6, H[2], 0.9], [1, H[2], 0]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3 },
  })),
  {
    // Blaze: a few small ragged hot blobs at the contact, so the first frame is torn, not a disc.
    id: 'blaze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.08, 0.13], speed: [0.3, 0.8], size: [0.18, 0.3], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', ...lift,
    colorOverLifetime: g([0, P[4], 1], [0.35, P[3], 0.85], [0.7, P[2], 0.4], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'ragged', order: 1 },
  },
  {
    // Core: a white-hot pinpoint, the brightest value of the whole effect, gone in two frames.
    id: 'core', phase: 'impact', anchor: 'target', ...one, space: 'world', ...lift,
    lifetime: 0.12, size: 0.3,
    colorOverLifetime: g([0, P[4], 1], [0.4, P[4], 0.6], [1, P[3], 0]),
    sizeOverLifetime: [[0, 0.7], [0.25, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 1 },
  },
];

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/flash',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'hold', start: 0.1, end: 0.35 },
    { name: 'linger', start: 0.35, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(PHYSICAL),
  materials: {
    // warped uvs break a round sprite into a ragged blob (no ramp: the element's gradient keeps its colour)
    ragged: {
      nodes: [{ node: 'distortion', strength: 0.12, scale: 1.2, scroll: [0.02, 0.08] }, { node: 'soft', distance: 0.3 }],
    },
    smoke: { nodes: [{ node: 'flipbook', blend: true, recolor: true }, { node: 'soft', distance: 0.4 }] },
    heat_haze: {
      nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }],
    },
  },
  lights: [{ id: 'flash', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 5], [0.4, 1.5], [1, 0]], range: 3 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 30, seconds: 0.08 }] },
});
