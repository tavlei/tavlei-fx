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
// impact/block, toon: a clang on a guard. A hard ring and a small cream core flash at the contact, a fan of long streak
// sparks is deflected sideways and up, two thin dark-backed arcs (crescents) flick off the guard and a few dust flecks fall.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.35, 0.45], size: [0.26, 0.32], maxParticles: 4,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.15 }, space: 'world', speed: [0.2, 0.4], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[1], 0.7], [0.5, p[1], 0.5], [0.8, p[0], 0.25]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.36, size: 2.1,
    colorOverLifetime: bandsAt([[0, p[1], 0.8], [0.35, p[1], 0.45], [0.6, p[0], 0.2], [0.8, p[0], 0.08]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.34, size: 1.95,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 0.75], [0.55, p[2], 0.4], [0.8, p[1], 0.15]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // The guard crescent; sparks deflect off its face to one side (up-right), not a radial spray.
  em({
    id: 'arcs_back', phase: 'impact', lifetime: 0.17, size: 1.5, maxParticles: 4, rotation: [-60, -60],
    bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[2], 0.9], [0.6, p[1], 0.6], [0.85, p[1], 0.2]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'arcs', phase: 'impact', lifetime: 0.18, size: 1.4, rotation: [-60, -60],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.9], [0.85, p[2], 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.25, 0.42], size: [0.1, 0.15], speed: [3, 5], maxParticles: 24,
    bursts: [{ time: 0, count: 14 }], shape: { type: 'cone', angle: 30, radius: 0.05 }, space: 'world', velocity: [2, 1.5, 0], gravity: 5,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core_back', phase: 'impact', lifetime: 0.2, size: 0.62,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.6, p[1], 0.8], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.15, size: 0.44,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1], [0.85, p[3], 0.4]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.25], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/block',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) } },
  emitters: build(PHYSICAL),
  feel: { hitstop: { seconds: 0.05 } },
});
