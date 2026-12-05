// smoke_cloud/dust, toon (earth, neutral; basic): a low dust cloud kicked up from the ground. A flat shock ring snaps
// out on the ground, lobed puffs burst sideways and a little up with a scale pop (a darker shadow layer behind, lighter
// lobes over it: two flat bands per puff, the toon shading), small sandy chips hop out and bounce, and the cloud hangs
// low, swells, and its lobes shrink away until nothing is left. Alpha-blended flat bands throughout, so it reads on dark
// and light backgrounds alike. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const gradients = (p: Palette): Record<string, Gradient> => ({
  shock_back: bandsAt([[0, p[0], 0.8], [0.5, p[0], 0.45], [0.8, p[0], 0.15]]),
  shock: bandsAt([[0, p[3], 1], [0.5, p[2], 0.7], [0.8, p[2], 0.3]]),
  shade: bandsAt([[0, p[1], 1], [0.5, p[1], 0.85], [0.75, p[1], 0.6]]),
  dust: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.6, p[3], 0.9], [0.8, p[2], 0.75]]),
  chips: bandsAt([[0, p[2], 1], [0.7, p[1], 1]]),
  hang: bandsAt([[0, p[2], 0.85], [0.5, p[2], 0.7], [0.8, p[1], 0.5]]),
});

/** Kick: a fast pop to over-size, settle, a slow swell, then the lobes shrink away (toon dissipation). */
const PUFF: [number, number][] = [[0, 0.2], [0.08, 1.15], [0.2, 1], [0.65, 1.2], [1, 0.25]];

const puffs = (id: string, size: Emitter['size'], speed: Emitter['speed'], order: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: false, maxParticles: 16,
  lifetime: [1.1, 1.3], speed, size, rate: 0, bursts: [{ time: 0, count: 9 }, { time: 0.05, count: 4 }],
  shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.3, 0], rotation: [0, 360],
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  {
    // Shock: a flat ring snapping out on the ground, a dark band under a light one.
    id: 'shock_back', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.35, speed: 0, size: 2.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'shock', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.35, speed: 0, size: 2.15, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // The cloud: shadow lobes first, light lobes over them (the light ones fly a little less far, so a dark rim shows).
  puffs('shade', [0.42, 0.55], [0.4, 0.7], 1),
  puffs('dust', [0.34, 0.45], [0.3, 0.55], 2),
  {
    // Chips: small stars in the mid band hop out and bounce once.
    id: 'chips', phase: 'impact', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.6, 0.8], speed: [1.2, 1.8], size: [0.06, 0.09], rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9.8, rotation: [0, 360],
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    // What hangs after: a few slow, low puffs that thin out last.
    id: 'hang', phase: 'linger', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: [1.0, 1.2], speed: [0.1, 0.25], size: [0.45, 0.55], rate: 0, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 0.2, 0], rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [0.6, 1.1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 0 },
  },
];

const EL = { earth: gradients(EARTH), neutral: gradients(NEUTRAL) };

export default defineEffect({
  id: 'smoke_cloud/dust',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'linger', start: 0.2, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: EL.earth }, neutral: { gradients: EL.neutral } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: EL.earth[e.id]! })),
});
