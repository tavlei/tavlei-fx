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
// impact/flash, toon: a hit that reads as a flash. A hard six-ray burst (dark outline behind it) pops over a cream core,
// a thin ring snaps out, short streak sparks fly and two low dust puffs fade by alpha. Everything is out in ~0.3 s.
const build = (p: Palette): Emitter[] => [
  // Dust: low puffs, hue kept, faded by alpha only.
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.4, 0.5], size: [0.38, 0.46], maxParticles: 4,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'circle', radius: 0.2 }, space: 'world', speed: [0.25, 0.45], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[2], 0.55], [0.5, p[1], 0.38], [0.8, p[1], 0.18]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Dark outline behind the rays (reads on light backgrounds).
  em({
    id: 'rays_back', phase: 'impact', lifetime: 0.24, size: 3,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.55, p[0], 0.95], [0.85, p[0], 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.5, 1], [1, 0.75]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rays', phase: 'impact', lifetime: 0.17, size: 2.3, rotation: [8, 8],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 0.95], [0.85, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.35], [0.2, 1.15], [0.5, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core_back', phase: 'impact', lifetime: 0.26, size: 0.95,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.6, p[1], 0.8], [0.85, p[1], 0.35]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.16, size: 0.5,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1], [0.82, p[3], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.18, 1.25], [0.55, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.3, size: 1.75,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 0.85], [0.8, p[0], 0.45]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.28, size: 1.6,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.2, 0.34], size: [0.1, 0.14], speed: [3, 4.8], maxParticles: 12,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 3,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/flash',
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
  elements: { physical: { gradients: grads(PHYSICAL) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(PHYSICAL),
  feel: { hitstop: { seconds: 0.05 } },
});
