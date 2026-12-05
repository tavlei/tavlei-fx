// status/chill, toon, ice: a chilled unit. Loop: a low frost mist of flat lobed puffs creeping around the feet, flat rings that spread
// on the ground like ice, and snowflake stars drifting down. Proc: a frost puff with small shards flying out. Outro: the
// mist thins and the last flakes fall.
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

/** Opaque flat colour; the particle leaves by shrinking, never by fading (no see-through overlaps). */
const solid = (color: string): Gradient => [{ t: 0, color, a: 1 }, { t: 1, color, a: 1 }];

const LOOP_END = 1.8;
const END = 2.4;
const flat = (mode: 'billboard' | 'stretched' | 'horizontal', texture: 'disc' | 'ring_hard' | 'puff' | 'star' | 'streak' | 'soft_circle' | 'flash', blend: 'alpha' | 'additive' = 'alpha', stretch?: number) =>
  ({ mode, texture, blend, intensity: 1, ...(stretch ? { stretch } : {}) }) as Emitter['render'];

const emitters: Emitter[] = [
  {
    // Ground rings: a thin hard ring spreads on the ground under the unit and fades; each its own particle.
    id: 'feet_ring', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: 0.9, speed: 0, size: 1.5, rate: 2.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, -1.0, 0],
    colorOverLifetime: [{ t: 0, color: P[1], a: 1 }, { t: 0.5, color: P[1], a: 1 }, { t: 0.5, color: P[2], a: 1 }, { t: 1, color: P[2], a: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.4, 0.85], [0.85, 1.2], [1, 0]],
    render: flat('horizontal', 'ring_hard'),
  },
  {
    // Mist: three flat opaque bands, big dark puffs under, mid puffs, a few light ones on top. Puffs leave by shrinking.
    id: 'mist', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [1.0, 1.3], speed: 0, size: [0.55, 0.75], rate: 4, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, -0.15, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: solid(P[1]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.1], [1, 0]],
    render: flat('billboard', 'puff'),
  },
  {
    id: 'mist_mid', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.9, 1.2], speed: 0, size: [0.36, 0.5], rate: 3, bursts: [{ time: 0.02, count: 2 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, -0.15, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: solid(P[2]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1.05], [1, 0]],
    render: flat('billboard', 'puff'),
  },
  {
    id: 'mist_light', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
    lifetime: [0.8, 1.0], speed: 0, size: [0.2, 0.28], rate: 2, bursts: [],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, -0.15, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: solid(P[3]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.7, 1], [1, 0]],
    render: flat('billboard', 'puff'),
  },
  {
    // Snowflakes: dark-blue star behind, light star in front, drifting down.
    id: 'flakes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20,
    lifetime: [1.0, 1.4], speed: 0, size: [0.22, 0.32], rate: 6, bursts: [],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, -0.3, 0], rotation: [0, 90],
    noise: { strength: 0.4, frequency: 1.3, scrollSpeed: 0.7, octaves: 1 },
    colorOverLifetime: fade(P[4], 1, 0.12, 0.7, P[3]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.7]],
    render: flat('billboard', 'star'),
  },
  {
    id: 'flakes_dark', phase: 'loop', anchor: 'source', loop: true, maxParticles: 14,
    lifetime: [1.0, 1.4], speed: 0, size: [0.3, 0.42], rate: 6, bursts: [],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, -0.35, 0], rotation: [0, 90],
    noise: { strength: 0.4, frequency: 1.3, scrollSpeed: 0.7, octaves: 1 },
    colorOverLifetime: fade(P[1], 1, 0.12, 0.7, P[1]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.7]],
    render: flat('billboard', 'star'),
  },
  {
    id: 'outro_puff', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.5, 0.6], speed: 0, size: [0.4, 0.5], rate: 0, bursts: [{ time: 0.02, count: 5 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 0.2, 0], rotation: [0, 360],
    colorOverLifetime: solid(P[1]),
    sizeOverLifetime: [[0, 0.8], [0.6, 1.1], [1, 0]],
    render: flat('billboard', 'puff'),
  },
  {
    // Ring underlay: a slightly larger mid-value ring behind the pale one, so the onset reads on light ground.
    id: 'proc_ring_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.36, speed: 0, size: 2.0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: solid(P[1]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [0.8, 1.2], [1, 0]],
    render: flat('billboard', 'ring_hard'),
  },
  {
    // Proc: a hard ring, a frost puff, and small shards thrown out.
    id: 'proc_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.36, speed: 0, size: 1.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: P[3], a: 1 }, { t: 0.4, color: P[3], a: 1 }, { t: 0.4, color: P[2], a: 1 }, { t: 1, color: P[2], a: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [0.8, 1.2], [1, 0]],
    render: flat('billboard', 'ring_hard'),
  },
  {
    id: 'proc_puff', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.45, 0.6], speed: [0.5, 1.1], size: [0.4, 0.55], rate: 0, bursts: [{ time: 0, count: 7 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', rotation: [0, 360],
    colorOverLifetime: [{ t: 0, color: P[3], a: 1 }, { t: 0.35, color: P[3], a: 1 }, { t: 0.35, color: P[1], a: 1 }, { t: 1, color: P[1], a: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.4, 1], [1, 0]],
    render: flat('billboard', 'puff'),
  },
  {
    id: 'proc_shards', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.3, 0.42], speed: [2.2, 3.4], size: [0.1, 0.14], rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', gravity: 3,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1], [0.8, P[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.2], [1, 0.1]],
    render: flat('stretched', 'streak', 'alpha', 0.07),
  },
];

export default defineEffect({
  id: 'status/chill',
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
  emitters,
});
