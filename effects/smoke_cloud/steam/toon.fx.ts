// smoke_cloud/steam, toon (water; basic): a puff of steam hisses up from a spot. A small ring snaps out at the base,
// a short column of lobed puffs shoots up fast and slows (fast in, slow out), each puff popping to over-size and then
// swelling: blue shadow lobes behind, pale lobes over them (flat bands, the toon shading, so the white steam keeps a
// silhouette on light backgrounds too). A few droplets spit out and fall. The puffs swell and then shrink away on top
// until nothing is left. Numbers are art, tuned by eye on the factory renders; none is a target.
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
  ring_back: bandsAt([[0, W[1], 0.85], [0.5, W[1], 0.5], [0.8, W[1], 0.2]]),
  ring: bandsAt([[0, W[4], 1], [0.5, W[3], 0.7], [0.8, W[3], 0.3]]),
  shade: bandsAt([[0, W[2], 1], [0.6, W[2], 0.9], [0.8, W[2], 0.75]]),
  steam: bandsAt([[0, W[4], 1], [0.15, W[3], 1], [0.6, W[3], 0.9], [0.8, W[3], 0.75]]),
  drops: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
};

/** Pop to over-size, settle, swell, then shrink away (toon dissipation). */
const PUFF: [number, number][] = [[0, 0.2], [0.07, 1.15], [0.16, 1], [0.65, 1.35], [1, 0.3]];
/** Shoot up fast and slow down: 3.2 m/s up, decelerating at 2.4 m/s² (gravity), apex ~1.9 m after ~1.3 s. */
const puffs = (id: string, size: Emitter['size'], order: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: true, maxParticles: 20,
  lifetime: [1.15, 1.35], speed: [0.2, 0.45], size, rate: 40, bursts: [{ time: 0, count: 3 }],
  shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.6, 0], gravity: 2.4, rotation: [0, 360],
  noise: { strength: 0.2, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  {
    id: 'ring_back', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.35, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.35, speed: 0, size: 1.38, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  puffs('shade', [0.42, 0.52], 1),
  puffs('steam', [0.28, 0.36], 2),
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
