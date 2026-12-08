// smoke_cloud/fumes, toon (poison, neutral; basic): low heavy fumes creeping along the ground. A bank of fat lobed puffs
// pops out low and wide (a dark shadow layer behind, mid lobes over it, a few light lobes on top: three flat bands, the
// toon shading), then creeps outward and swells slowly, hugging the ground, until the lobes shrink away. A few small
// hard bubbles rise out of the bank. Alpha-blended flat bands throughout, so it reads on dark and light backgrounds
// alike. Numbers are art, tuned by eye on the factory renders; none is a target.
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

/** `lo` steps the front lobes one stop darker: the grey neutral ramp's light stops vanish on a light background. */
const gradients = (p: Palette, lo = 0): Record<string, Gradient> => ({
  shade: bandsAt([[0, p[1], 1]]),
  fume: bandsAt([[0, p[2], 1], [0.7, p[1], 1]]),
  tops: bandsAt([[0, p[4 - lo]!, 1], [0.12, p[3 - lo]!, 1], [0.7, p[2], 1]]),
  bubbles: bandsAt([[0, p[3], 1], [0.7, p[2], 0.8]]),
});

/** Creep: pop to over-size, settle, a slow swell while spreading, then the lobes shrink away (toon dissipation). */
const PUFF: [number, number][] = [[0, 0.25], [0.07, 1.2], [0.16, 1], [0.75, 1.3], [1, 0.2]];

const puffs = (id: string, size: Emitter['size'], speed: Emitter['speed'], count: number, up: number, order: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: false, maxParticles: 16,
  lifetime: [2.0, 2.3], speed, size, rate: 0, bursts: [{ time: 0, count }, { time: 0.08, count: 4 }],
  shape: { type: 'circle', radius: 0.4 }, space: 'world', velocity: [0, up, 0], rotation: [0, 360],
  noise: { strength: 0.1, frequency: 0.5, scrollSpeed: 0.25, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  // The bank of fumes: shadow lobes (wide, low), mid lobes, light lobes on top; lighter ones stay lower and nearer.
  puffs('shade', [0.55, 0.68], [0.2, 0.35], 10, 0.08, 1),
  puffs('fume', [0.45, 0.55], [0.14, 0.26], 10, 0.14, 2),
  puffs('tops', [0.26, 0.34], [0.05, 0.14], 7, 0.22, 3),
  {
    // Bubbles: small hard rings rising out of the bank and popping (scale out to nothing).
    id: 'bubbles', phase: 'linger', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.5, 0.7], speed: [0.05, 0.15], size: [0.14, 0.2], rate: 5, bursts: [{ time: 0.1, count: 2 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.7, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.85, 1.1], [0.9, 1.5], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  },
];

const EL = { poison: gradients(POISON), neutral: gradients(NEUTRAL, 1) };

export default defineEffect({
  id: 'smoke_cloud/fumes',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'linger', start: 0.3, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: EL.poison }, neutral: { gradients: EL.neutral } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: EL.poison[e.id]! })),
});
