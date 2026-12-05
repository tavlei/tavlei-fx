// status/freeze, toon, ice: a frozen unit. Proc: a hard ring and crackle streaks snap out as the ice grows. Loop: a hexagonal ice block
// around the body (banded blue, a dark outline shell behind it so it reads on light backgrounds), glints on its faces,
// frost mist at the feet. Outro: the block shatters into streak shards and star glints with a frost puff.
// Numbers are art, tuned by eye on the render sheets. Alpha-blended flat bands (dark mid band as the silhouette, lighter
// band on top) so it reads on light and dark backgrounds; additive only for a faint glow.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ramp of ice, dark to light. */
const P = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Fade in, hold, fade out (alpha only; colour is a hard band). */
const fade = (color: string, a: number, inn = 0.15, out = 0.6, color2 = color): Gradient => [
  { t: 0, color, a: 0 }, { t: inn, color, a }, { t: out, color: color2, a }, { t: 1, color: color2, a: 0 },
];
/** The tint fallback (other elements) maps each gradient's own luma range onto the element ramp, so a one-colour layer
 * would turn the brightest stop. Two invisible anchor keys (darkest and lightest ramp stop, alpha 0) pin the range. */
const anchor = (g: Gradient): Gradient => [
  { t: 0, color: P[0], a: 0 }, { t: 0.001, color: P[4], a: 0 },
  ...g.map((k) => ({ ...k, t: Math.round((0.002 + k.t * 0.998) * 1e4) / 1e4 })),
];

const LOOP_END = 1.8;
const END = 2.4;
const flat = (mode: 'billboard' | 'stretched' | 'horizontal', texture: 'disc' | 'ring_hard' | 'puff' | 'star' | 'streak' | 'soft_circle' | 'flash', blend: 'alpha' | 'additive' = 'alpha', stretch?: number) =>
  ({ mode, texture, blend, intensity: 1, ...(stretch ? { stretch } : {}), ...(texture === 'puff' ? { material: 'soft' } : {}) }) as Emitter['render'];

const HALF = 0.95;
const block = { procedural: 'cone' as const, radiusBottom: 0.52, radiusTop: 0.52, height: HALF, segments: 6 };
const shell = { procedural: 'cone' as const, radiusBottom: 0.58, radiusTop: 0.58, height: HALF + 0.05, segments: 6 };
/** Loop layers: short overlapping particles; a fully opaque new one fades in over the old one, which ends under it. */
const PERIOD = 0.25;
const LIFE = 0.3;
const FADE = (LIFE - PERIOD) / LIFE;
const steady = (color: string, a: number): Gradient => [{ t: 0, color, a: 0 }, { t: FADE, color, a }, { t: 1, color, a }];
const meshR = (mesh: typeof block, material: string): Emitter['render'] => ({ mode: 'mesh', mesh, texture: 'noise', blend: 'alpha', intensity: 1, material });
const halves = (e: Emitter): Emitter[] => [e, { ...e, id: `${e.id}_low`, rotation3d: [180, 0, 0] }];
const loopMesh = (id: string, mesh: typeof block, material: string, size: number, color: string, a: number): Emitter[] => halves({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
  lifetime: LIFE, speed: 0, size, rate: 1 / PERIOD, bursts: [],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: steady(color, a),
  render: meshR(mesh, material),
});

const emitters: Emitter[] = [
  { // Frost at the feet: flat mist band under the block.
    id: 'mist', phase: 'loop', anchor: 'source', loop: true, maxParticles: 14,
    lifetime: [0.9, 1.2], speed: 0, size: [0.45, 0.6], rate: 6, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0, -0.5, 0], rotation: [0, 360],
    colorOverLifetime: fade(P[2], 0.6, 0.2, 0.55, P[2]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.2]],
    render: flat('billboard', 'puff'),
  },
  ...loopMesh('outline', shell, 'outline', 1, P[1], 1),
  ...loopMesh('block', block, 'block', 1, P[2], 1),
  { // Glints on the faces: light stars twinkle.
    id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 14,
    lifetime: [0.3, 0.45], speed: 0, size: [0.16, 0.26], rate: 12, bursts: [],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]),
    sizeOverLifetime: [[0, 0], [0.25, 1.2], [0.6, 0.9], [1, 0]],
    render: flat('billboard', 'star'),
  },
  { // Outro: the block shatters. Shards fly out, flat puffs rise, glints scatter.
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.16, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 0.9]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1]],
    render: flat('billboard', 'flash'),
  },
  {
    id: 'break_shards', phase: 'outro', anchor: 'source', loop: false, maxParticles: 24,
    lifetime: [0.4, 0.55], speed: [1.4, 2.6], size: [0.14, 0.22], rate: 0, bursts: [{ time: 0, count: 18 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 5,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.4, P[2], 1], [0.7, P[1], 1]]),
    sizeOverLifetime: [[0, 0.7], [0.15, 1.2], [1, 0.3]],
    render: flat('stretched', 'streak', 'alpha', 0.08),
  },
  {
    id: 'break_puff', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.5, 0.6], speed: [0.3, 0.9], size: [0.5, 0.7], rate: 0, bursts: [{ time: 0.02, count: 6 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', rotation: [0, 360],
    colorOverLifetime: fade(P[2], 0.8, 0.1, 0.35, P[1]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 1.3]],
    render: flat('billboard', 'puff'),
  },
  {
    id: 'break_stars', phase: 'outro', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.35, 0.5], speed: [1.5, 2.6], size: [0.14, 0.2], rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 3, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1], [0.8, P[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: flat('billboard', 'star'),
  },
  { // Proc: freeze-in crackle. A hard ring, thin streaks cracking outward, a flash.
    id: 'proc_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.36, speed: 0, size: 1.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.4, P[2], 0.7], [0.75, P[1], 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 1.2]],
    render: flat('billboard', 'ring_hard'),
  },
  {
    id: 'proc_cracks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 12,
    lifetime: [0.25, 0.35], speed: [2.6, 3.8], size: [0.12, 0.16], rate: 0, bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1], [0.8, P[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.2], [1, 0.2]],
    render: flat('stretched', 'streak', 'alpha', 0.1),
  },
  {
    id: 'proc_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.16, speed: 0, size: 1.2, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.6, P[3], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 1]],
    render: flat('billboard', 'flash'),
  },
];

export default defineEffect({
  id: 'status/freeze',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  materials: { soft: { nodes: [{ node: 'soft', distance: 0.25 }] }, // Ice block: banded blue from noise, clear in the middle and solid toward the rim (fresnel).
    block: {
      nodes: [
        { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 1, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: bandsAt([[0, P[2], 1], [0.4, P[3], 1], [0.75, P[4], 1]]) },
        { node: 'fresnel', power: 1.1, bias: 0.55 },
      ],
    },
    // Outline: a slightly larger dark shell, solid at the silhouette; keeps the block readable on light backgrounds.
    outline: {
      nodes: [
        { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 3 },
        { node: 'fresnel', power: 0.8, bias: 0.7 },
      ],
    } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: anchor(e.colorOverLifetime) })),
});
