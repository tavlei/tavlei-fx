// pickup/coin, toon: marks a coin to collect and confirms the collection. Loop (idle): a flat banded token (dark outline,
// light rim, mid face) that reads on dark and light backgrounds, a big four-point glint that pops on the face on a steady
// beat (every 0.8 s), small sparkles that pop around the edge between beats, and a few motes drifting up. Proc (collect):
// the token scale-pops and vanishes, a one-frame white star flash, a hard ring that snaps out, and a burst of stars that
// fly out and step down in value. Element neutral: value bands of the neutral ramp, no hue. Numbers are art, tuned by eye
// on the renders (T18, then the critic fixes of 2026-12-05).
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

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
      // Token outline: the darkest band, a little larger than the rim, so the silhouette reads on a light background.
      id: 'outline', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 0.8, speed: 0, size: 0.5, rate: 2.5, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[0], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Token rim: the light band.
      id: 'rim', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 0.8, speed: 0, size: 0.44, rate: 2.5, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[3], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Token face: the mid band inside the rim, so the glint has something darker to pop against.
      id: 'face', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 0.8, speed: 0, size: 0.32, rate: 2.5, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[2], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Glint: the focal beat. A big white star pops on the face (scale pop), holds a moment and snaps shut, every 0.8 s.
      id: 'glint', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
      lifetime: 0.36, speed: 0, size: 0.44, rate: 1.25, bursts: [{ time: 0.1, count: 1 }],
      shape: { type: 'sphere', radius: 0.05 }, space: 'local', rotation: [-8, 8],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.6, N[3], 1]]),
      sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.7, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Sparkles: small stars that pop in and out around the edge between the glint beats.
      id: 'sparkles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [0.3, 0.4], speed: 0, size: [0.12, 0.18], rate: 3.75, bursts: [{ time: 0.45, count: 1 }],
      shape: { type: 'sphere', radius: 0.3 }, space: 'local', rotation: [-12, 12],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1], [0.8, N[2], 1]]),
      sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.4, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Motes: tiny dots drifting up, stepping down from white to mid grey.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
      lifetime: [0.9, 1.2], speed: 0, size: [0.05, 0.07], rate: 4, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.35, 0],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1], [0.8, N[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.8, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: right after the flash the token scale-pops (light band, then mid) and shrinks to nothing.
      id: 'pop', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.2, speed: 0, size: 0.5, rate: 0, bursts: [{ time: 0.07, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.5, N[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.3, 1.4], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: a big white star flashes for a couple of frames.
      id: 'flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.12, speed: 0, size: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.6, N[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.6]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: a hard ring snaps out, stepping down from light to dark grey so it reads on both backgrounds.
      id: 'ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.28, speed: 0, size: 1.2, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, N[3], 1], [0.2, N[2], 1], [0.55, N[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.35, 1.1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: stars fly out, slow down, step down in value and shrink away.
      id: 'stars', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.5, 0.6], speed: [2, 2.6], size: [0.2, 0.26], rate: 0, bursts: [{ time: 0.03, count: 7 }],
      shape: { type: 'circle', radius: 0.3 }, space: 'world', gravity: 2.5, rotation: [-15, 15],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.2, N[3], 1], [0.45, N[2], 1], [0.75, N[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.5, 1], [0.85, 0.6], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
  ],
});
