// smoke_cloud/puff, toon, neutral: a poof of smoke that hides or marks a spot. A thin ring snaps out, a clump of flat
// lobed puffs pops past full size, settles and drifts up while it thins; a few lighter puffs sit on top, star sparks
// fly out first. Smoke is alpha blended (a dark mid band as the silhouette, a lighter band on top), so it reads on light
// and dark backgrounds. Numbers are art, tuned by eye on the render sheets.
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

export default defineEffect({
  id: 'smoke_cloud/puff',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'linger', start: 0.2, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters: [
    {
      // Dark base puffs: the silhouette. Pop past full size in the first frames, then settle and swell slowly.
      id: 'body', phase: 'impact', anchor: 'target', loop: false, maxParticles: 12,
      lifetime: [1.3, 1.6], speed: [0.2, 0.7], size: [0.95, 1.25], rate: 0, bursts: [{ time: 0, count: 9 }],
      shape: { type: 'circle', radius: 0.45 }, space: 'world', velocity: [0, 0.45, 0], rotation: [0, 360],
      colorOverLifetime: [{ t: 0, color: N[1], a: 1 }, { t: 1, color: N[1], a: 1 }],
      sizeOverLifetime: [[0, 0.2], [0.1, 1.15], [0.25, 0.95], [0.75, 1.05], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    },
    {
      // Light puffs on top: smaller, brighter, they melt away before the base does.
      id: 'light', phase: 'impact', anchor: 'target', loop: false, maxParticles: 6,
      lifetime: [1.0, 1.3], speed: [0.2, 0.6], size: [0.85, 1.05], rate: 0, bursts: [{ time: 0.02, count: 4 }],
      shape: { type: 'circle', radius: 0.2 }, space: 'world', velocity: [0, 0.75, 0], rotation: [0, 360],
      colorOverLifetime: [{ t: 0, color: N[3], a: 1 }, { t: 1, color: N[3], a: 1 }],
      sizeOverLifetime: [[0, 0.2], [0.1, 1.2], [0.28, 0.95], [0.7, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    },
    {
      // Ring: a thin hard ring snaps out and is gone first.
      id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
      lifetime: 0.5, speed: 0, size: 2.4, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: N[1], a: 1 }, { t: 1, color: N[1], a: 1 }],
      sizeOverLifetime: [[0, 0.25], [0.3, 1.1], [0.8, 1.25], [1, 0]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Sparks: a few star glints thrown out with the pop.
      id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 8,
      lifetime: [0.3, 0.45], speed: [1.8, 2.8], size: [0.14, 0.2], rate: 0, bursts: [{ time: 0, count: 6 }],
      shape: { type: 'sphere', radius: 0.15 }, space: 'world', gravity: 2, rotation: [-20, 20],
      colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1], [0.8, N[2], 0.8]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Dust: a low ring of small flat puffs kicked out along the ground; it dies before the smoke.
      id: 'dust', phase: 'impact', anchor: 'target', loop: false, maxParticles: 8,
      lifetime: [0.35, 0.5], speed: [1.2, 1.8], size: [0.3, 0.4], rate: 0, bursts: [{ time: 0, count: 7 }],
      shape: { type: 'circle', radius: 0.2 }, space: 'world', velocity: [0, 0.1, 0], rotation: [0, 360],
      colorOverLifetime: [{ t: 0, color: N[2], a: 1 }, { t: 1, color: N[2], a: 1 }],
      sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    },
    {
      // Debris: a few dark specks thrown up that fall back.
      id: 'debris', phase: 'impact', anchor: 'target', loop: false, maxParticles: 6,
      lifetime: [0.35, 0.5], speed: [1.0, 1.8], size: [0.09, 0.14], rate: 0, bursts: [{ time: 0, count: 5 }],
      shape: { type: 'cone', angle: 50, radius: 0.1 }, space: 'world', gravity: 3,
      colorOverLifetime: [{ t: 0, color: N[0], a: 1 }, { t: 1, color: N[0], a: 1 }],
      sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
  ],
});
