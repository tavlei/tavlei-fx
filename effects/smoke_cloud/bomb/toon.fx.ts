// smoke_cloud/bomb, toon (poison, neutral; basic): a smoke bomb pops and leaves a cloud that hides the spot. A small
// hard flash squashes then pops (anticipation), a ground ring snaps out, and a ball of fat lobed puffs erupts with a
// scale pop: a dark shadow layer behind, mid lobes over it and a few light top lobes (three flat bands, the toon
// shading). The cloud holds, swells, darkens and its lobes shrink away; a few hard bubbles rise out of it. Alpha-blended flat bands
// throughout, so it reads on dark and light backgrounds alike. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const POISON: Palette = ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const gradients = (p: Palette): Record<string, Gradient> => ({
  pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  ring_back: bandsAt([[0, p[0], 0.85], [0.5, p[0], 0.5], [0.8, p[0], 0.2]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.7], [0.8, p[2], 0.3]]),
  shade: bandsAt([[0, p[1], 1], [0.6, p[1], 0.85], [0.8, p[1], 0.6]]),
  cloud: bandsAt([[0, p[2], 1], [0.6, p[2], 0.85], [0.8, p[1], 0.7]]),
  tops: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.6, p[3], 0.85], [0.8, p[2], 0.7]]),
  bubbles: bandsAt([[0, p[3], 1], [0.7, p[2], 0.8]]),
});

/** Erupt: pop to over-size, settle, a slow swell, then the lobes shrink away (toon dissipation). */
const PUFF: [number, number][] = [[0, 0.2], [0.07, 1.2], [0.16, 1], [0.65, 1.15], [1, 0.25]];

const puffs = (id: string, size: Emitter['size'], count: number, radius: number, up: number, order: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: false, maxParticles: 16,
  lifetime: [1.5, 1.8], speed: [0.25, 0.45], size, rate: 0, bursts: [{ time: 0, count }],
  shape: { type: 'sphere', radius }, space: 'world', velocity: [0, up, 0], rotation: [0, 360],
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  {
    // Anticipation: a small hard flash that squashes in, then pops.
    id: 'pop', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.16, speed: 0, size: 0.6, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.01, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.5, 0.35], [0.8, 1.3], [1, 1.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'ring_back', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.35, speed: 0, size: 2.2, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.35, speed: 0, size: 2.05, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // The ball of smoke: shadow lobes (wide, low), mid lobes, light lobes on top.
  puffs('shade', [0.6, 0.72], 8, 0.45, 0.45, 1),
  puffs('cloud', [0.5, 0.6], 8, 0.38, 0.55, 2),
  puffs('tops', [0.32, 0.4], 4, 0.25, 0.85, 3),
  {
    // Bubbles: small hard rings rising out of the cloud and popping (scale out to nothing).
    id: 'bubbles', phase: 'linger', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.5, 0.7], speed: [0.1, 0.3], size: [0.1, 0.15], rate: 9, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 1.0, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.85, 1.1], [0.9, 1.5], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  },
];

const EL = { poison: gradients(POISON), neutral: gradients(NEUTRAL) };

export default defineEffect({
  id: 'smoke_cloud/bomb',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'impact', start: 0.14, end: 0.3 },
    { name: 'linger', start: 0.3, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: 2.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: EL.poison }, neutral: { gradients: EL.neutral } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: EL.poison[e.id]! })),
});
