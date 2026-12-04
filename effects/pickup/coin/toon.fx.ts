// pickup/coin, toon: marks a coin to collect and confirms the collection. Loop (idle glint): a low warm glow, hard
// four-point stars that pop in and out around the coin, and a few motes drifting up. Proc (collect): a one-frame white
// flash, a thin ring that snaps out, and a burst of stars that fly out and shrink away. Clean sparks and rings only
// (element neutral): white to mid grey, value steps down over each layer's life. Numbers are art, tuned by eye on the T18 renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** Glow colour: the light neutral band. */
const GLOW = N[3];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;

export default defineEffect({
  id: 'pickup/coin',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'mobile' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters: [
    {
      // Halo behind the coin: a hard disc at low alpha whose stepped opacity breathes.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.8, speed: 0, size: [0.44, 0.46], rate: 2.5, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, GLOW, 0.025], [0.25, GLOW, 0.045], [0.75, GLOW, 0.025]]),
      sizeOverLifetime: [[0, 0.85], [0.5, 1.05], [1, 0.9]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Motes: tiny dots drifting up, white then grey.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
      lifetime: [0.9, 1.2], speed: 0, size: [0.035, 0.05], rate: 6, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.32 }, space: 'world', velocity: [0, 0.35, 0],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 0.9], [0.8, N[2], 0.7]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.8, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Glints: hard four-point stars that pop in big, settle and shrink out.
      id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [0.42, 0.52], speed: 0, size: [0.26, 0.42], rate: 2.6, bursts: [{ time: 0.15, count: 1 }],
      shape: { type: 'sphere', radius: 0.16 }, space: 'local', rotation: [-12, 12],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1], [0.8, N[2], 1]]),
      sizeOverLifetime: [[0, 0], [0.18, 1.25], [0.35, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: a big near-white star pops for a couple of frames.
      id: 'flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.12, speed: 0, size: 0.75, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.6, N[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.6]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: a thin ring snaps out and thins away.
      id: 'ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.3, speed: 0, size: 1.7, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.4, N[2], 0.85], [0.75, N[2], 0.55]]),
      sizeOverLifetime: [[0, 0.25], [0.4, 1.1], [1, 1]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: stars fly out, slow down and shrink away.
      id: 'stars', phase: 'proc', anchor: 'source', loop: false, maxParticles: 12,
      lifetime: [0.5, 0.6], speed: [2.2, 3], size: [0.2, 0.26], rate: 0, bursts: [{ time: 0.03, count: 6 }],
      shape: { type: 'circle', radius: 0.35 }, space: 'world', gravity: 2.5, rotation: [-15, 15],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.4, N[3], 1], [0.7, N[2], 1], [0.85, N[2], 0]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.5, 1], [0.85, 0.6], [1, 0.6]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
  ],
});
