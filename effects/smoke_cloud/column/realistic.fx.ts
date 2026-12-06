// smoke_cloud/column, realistic: a column of smoke rising from the ground, from a generated smoke column loop
// (Kandinsky 6 Lite video in the monochrome wording, recut as a seamless loop -> 8x8 flipbook,
// textures/flipbooks/k6lite/smoke_column_r5_s704.png: billowing smoke rolling up) alpha blended, with authored layers:
// a dense puff at the root, soft puffs rolling off the column's sides and a thin haze left behind. The clip still has
// a blue cast, so its brightness picks an authored neutral grey ramp (luma ramp); other elements retint it. The
// column rises as it plays (velocity slowed by gravity to a stop at the end of its life) so its root stays near the
// ground. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light. */
const G = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SMOKE = { file: 'textures/flipbooks/k6lite/smoke_column_r5_s704.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
/** Clip brightness -> grey: the shadowed folds stay dark, the lit tops pale. */
const GREY_RAMP: Gradient = [
  { t: 0, color: '#1c1c20', a: 1 },
  { t: 0.4, color: G[1], a: 1 },
  { t: 0.75, color: G[2], a: 1 },
  { t: 1, color: G[3], a: 1 },
];
const LIFE = 2.7;
const RISE = 1.5;

export default defineEffect({
  id: 'smoke_cloud/column',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 3,
  seed: 1,
  phases: [
    { name: 'release', start: 0, end: 0.3 },
    { name: 'hold', start: 0.3, end: 1.4 },
    { name: 'dissipation', start: 1.4, end: 3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: GREY_RAMP }] } },
  emitters: [
    {
      // A dense puff at the root as the smoke bursts out.
      id: 'root', phase: 'release', anchor: 'source', loop: false, rate: 0, maxParticles: 8,
      lifetime: [0.9, 1.3], speed: [0.4, 0.8], size: [0.6, 0.8], bursts: [{ time: 0, count: 7 }],
      shape: { type: 'circle', radius: 0.25 }, space: 'world', rotation: [0, 360],
      colorOverLifetime: [{ t: 0, color: G[1], a: 0.8 }, { t: 0.5, color: G[1], a: 0.5 }, { t: 1, color: G[0], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [1, 1.4]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
    },
    {
      // The generated column, rising as it rolls; plays the loop once over its life.
      id: 'column', phase: 'release', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 2.8, bursts: [{ time: 0.05, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 0], [0.1, 0.95], [0.55, 0.9], [1, 0]]),
      sizeOverLifetime: [[0, 0.55], [0.3, 1], [1, 1.2]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: SMOKE, blend: 'alpha', intensity: 1, material: 'clip' },
    },
    {
      // Soft puffs rolling off the column's sides.
      id: 'rolls', phase: 'hold', anchor: 'source', loop: false, rate: 6, maxParticles: 12,
      lifetime: [1.1, 1.6], speed: [0.2, 0.4], size: [0.5, 0.7], bursts: [],
      shape: { type: 'circle', radius: 0.4 }, space: 'world', velocity: [0, 0.9, 0], rotation: [0, 360],
      colorOverLifetime: [{ t: 0, color: G[2], a: 0 }, { t: 0.3, color: G[2], a: 0.3 }, { t: 1, color: G[1], a: 0 }],
      sizeOverLifetime: [[0, 0.6], [1, 1.5]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
    },
    {
      // A thin haze left behind.
      id: 'haze', phase: 'dissipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.6, size: 2.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, 0.4, 0],
      colorOverLifetime: [{ t: 0, color: G[2], a: 0.18 }, { t: 1, color: G[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
  ],
});
