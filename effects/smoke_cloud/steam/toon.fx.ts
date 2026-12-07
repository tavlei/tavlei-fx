// smoke_cloud/steam, toon (water; basic): a puff of steam hisses up from a spot. A small hard ring snaps out at the
// base, then a column of lobed puffs shoots up fast and slows (fast in, slow out); each puff pops to over-size, then
// keeps swelling as it rises and spreads, so the cloud widens upward like steam. Puffs are near-white with a pale
// blue-grey shadow band and a slate outline that both lag a little below them, so the shadow sits on the underside and
// the steam keeps a silhouette on light backgrounds. Puffs of very different lives shrink away one by one (no soft
// fade), and a few small wisps rise faster and outlive the column, so the steam thins out at the top. A few
// droplets spit out and fall. Nothing stays behind. Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const W: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];
/** Steam greys: a desaturated slate outline and a pale blue-grey shadow, so the white reads as vapour, not water. */
const SLATE = '#4f7598';
const SHADOW = '#b4cee2';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const gradients: Record<string, Gradient> = {
  ring: bandsAt([[0, W[3], 1], [0.4, W[2], 1], [0.72, W[2], 0.35]]),
  outline: bandsAt([[0, SLATE, 1]]),
  shade: bandsAt([[0, SHADOW, 1]]),
  steam: bandsAt([[0, '#ffffff', 1], [0.15, W[4], 1], [0.72, SHADOW, 1]]),
  wisps: bandsAt([[0, W[4], 1], [0.5, SHADOW, 1]]),
  drops: bandsAt([[0, W[4], 1], [0.5, W[3], 1]]),
};

/** Pop to over-size, settle, keep swelling as it rises (the cloud widens upward), then shrink away at the end. Lives
 * differ a lot, so the puffs go one by one and the cloud thins out instead of vanishing at once. */
const PUFF: [number, number][] = [[0, 0.2], [0.06, 1.15], [0.14, 1], [0.72, 1.5], [0.84, 1.45], [1, 0]];
/** A puff column: shoots up and slows (gravity), spreading a little to the sides. `lag` slows the layer so the
 * outline and shadow trail below the white front. */
const puffs = (id: string, size: Emitter['size'], order: number, lag: number, lifetime: Emitter['lifetime']): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: true, maxParticles: 24,
  lifetime, speed: [0.15, 0.35], size, rate: 44, bursts: [{ time: 0, count: 3 }],
  shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 2.1 - lag, 0], gravity: 1.15, rotation: [0, 360],
  noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});
/** Small wisps that rise faster than the column and outlive it: the steam thinning out on top. */
const wisps = (id: string, size: Emitter['size'], order: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: true, maxParticles: 10,
  lifetime: [1.6, 2.0], speed: [0.2, 0.4], size, rate: 14, bursts: [],
  shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 2.4, 0], gravity: 1.2, rotation: [0, 360],
  noise: { strength: 0.15, frequency: 0.9, scrollSpeed: 0.5, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.1, 1], [0.8, 1.25], [1, 0]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  {
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.55, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.9], [0.7, 1.05], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // A slate outline behind, a pale shadow band, near-white front lobes; the two back layers lag below the front and
  // die first, so the last puffs left are the front ones, turned pale blue-grey: the steam thins out, no stray outlines.
  puffs('outline', [0.6, 0.7], 0, 0.1, [0.8, 1.0]),
  puffs('shade', [0.5, 0.58], 1, 0.05, [0.85, 1.15]),
  puffs('steam', [0.36, 0.42], 2, 0, [1.05, 1.6]),
  wisps('wisps', [0.15, 0.18], 3),
  {
    // Droplets spit out of the base and fall back.
    id: 'drops', phase: 'impact', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.45, 0.6], speed: [0.8, 1.3], size: [0.06, 0.08], rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9.8,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
];

export default defineEffect({
  id: 'smoke_cloud/steam',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.25 },
    { name: 'linger', start: 0.25, end: 1.3 },
    { name: 'dissipation', start: 1.3, end: 2.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradients[e.id]! })),
});
