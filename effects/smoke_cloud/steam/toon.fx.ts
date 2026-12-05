// smoke_cloud/steam, toon (water; basic): a puff of steam hisses up from a spot. A small hard ring snaps out at the
// base, a short column of lobed puffs shoots up fast and slows (fast in, slow out), each puff popping to over-size and
// then tapering into thin wisps on top: a blue outline layer behind, blue shadow lobes, pale blue-grey front lobes
// (flat bands, so the white steam keeps a silhouette on light backgrounds too). A few droplets spit out and fall.
// Nothing stays behind. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const W: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const gradients: Record<string, Gradient> = {
  ring: bandsAt([[0, W[3], 1], [0.5, W[2], 1]]),
  outline: bandsAt([[0, W[1], 1]]),
  shade: bandsAt([[0, W[2], 1]]),
  steam: bandsAt([[0, W[4], 1], [0.2, W[3], 1]]),
  drops: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
};

/** Pop to over-size, settle, then taper away as it rises (the column ends in thin wisps, no fade). */
const PUFF: [number, number][] = [[0, 0.2], [0.07, 1.15], [0.16, 1], [0.45, 1.05], [1, 0.12]];
/** Shoot up and keep rising as a column: 2 m/s up, decelerating gently at 1.1 m/s² (gravity), ~1.7 m in ~1.3 s. */
const puffs = (id: string, size: Emitter['size'], order: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: true, maxParticles: 20,
  lifetime: [1.15, 1.35], speed: [0.05, 0.15], size, rate: 40, bursts: [{ time: 0, count: 3 }],
  shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.0, 0], gravity: 1.1, rotation: [0, 360],
  noise: { strength: 0.05, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  {
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.35, speed: 0, size: 1.38, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // A blue outline layer behind, pale-blue shadow lobes, near-white front lobes.
  puffs('outline', [0.48, 0.56], 0),
  puffs('shade', [0.38, 0.46], 1),
  puffs('steam', [0.26, 0.32], 2),
  {
    // Droplets spit out of the base and fall back.
    id: 'drops', phase: 'impact', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.45, 0.6], speed: [0.8, 1.3], size: [0.05, 0.07], rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9.8,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'smoke_cloud/steam',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.9,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.25 },
    { name: 'linger', start: 0.25, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 1.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradients[e.id]! })),
});
