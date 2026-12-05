import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
// impact/blunt, toon: a heavy thud. A squashed cream burst (star) pops over a wide cream disc, a thick ring shoves out,
// dust puffs roll out along the ground and four dark chunks tumble away. Heavier and slower than impact/flash.
const build = (p: Palette): Emitter[] => [
  // Dust rolling outwards: opaque flat-banded puffs that shrink out, hue kept, they outlast the ring.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.5, 0.65], size: [0.5, 0.62], maxParticles: 12,
    bursts: [{ time: 0.02, count: 9 }], shape: { type: 'circle', radius: 0.3 }, space: 'world', speed: [0.9, 1.5], rotation: [0, 360], gravity: 0.5,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.35, p[1], 1]]), // opaque flat bands; puffs shrink out
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [0.7, 1.05], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.34, size: 2.5,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 0.7], [0.8, p[0], 0.3]]),
    sizeOverLifetime: [[0, 0.2], [0.25, 0.8], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.28, size: 2.2,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[2], 0.85], [0.7, p[1], 0.4]]),
    sizeOverLifetime: [[0, 0.2], [0.25, 0.8], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Debris: low-poly-ish chunks (discs), dark and warm, thrown out and down.
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.4, 0.55], size: [0.11, 0.17], speed: [2, 3.2], maxParticles: 8,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'cone', angle: 70, radius: 0.1 }, space: 'world', velocity: [0, 1.2, 0], gravity: 9,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.8, p[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Short chunky impact sparks: near-white, thrown out radially, gone by frame 4.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.16, 0.24], size: [0.12, 0.16], speed: [3, 4.2], maxParticles: 12,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'circle', radius: 0.1 }, space: 'world', gravity: 4,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'burst_back', phase: 'impact', lifetime: 0.17, size: 1.55,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.55, p[1], 0.8], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.45], [0.5, 1.05], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'burst', phase: 'impact', lifetime: 0.15, size: 1.2,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.5], [0.5, 1.05], [1, 0.5]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.12, size: 0.7,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[4], 1], [0.85, p[3], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.2], [0.6, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/blunt',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.14 },
    { name: 'dissipation', start: 0.14, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(PHYSICAL),
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 24, seconds: 0.2 }], hitstop: { seconds: 0.08 } },
});
