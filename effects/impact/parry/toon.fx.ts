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
// impact/parry, toon: a clean deflect. Two crossed blade streaks snap open over a bright core (the cross is the
// silhouette), a thin ring follows, and sparks arc up and fall. Sharper and thinner than impact/block.
/** One half of a blade: a stretched streak trails behind its (tiny) velocity, so four halves make the cross. */
const blade = (id: string, vx: number, vy: number, p: Palette, back: boolean): Emitter =>
  em({
    id, phase: 'impact', lifetime: back ? 0.26 : 0.2, size: back ? 0.4 : 0.26, velocity: [vx, vy, 0],
    colorOverLifetime: back
      ? bandsAt([[0, p[0], 1], [0.6, p[0], 1], [0.9, p[1], 0.9]])
      : bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.15], [0.2, 1.1], [0.55, 1], [0.85, 0.7], [1, 0.1]],
    render: { mode: 'stretched', stretch: back ? 11 : 10, texture: 'streak', blend: 'alpha', intensity: 1 },
  });

const build = (p: Palette): Emitter[] => [
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.35, 0.45], size: [0.22, 0.28], maxParticles: 4,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.12 }, space: 'world', speed: [0.2, 0.4], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[2], 0.45], [0.5, p[1], 0.3], [0.8, p[1], 0.12]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.26, size: 1.7,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.15], [0.3, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  ...[[0.1, 0.075], [-0.1, -0.075], [0.1, -0.075], [-0.1, 0.075]].map(([x, y], i) => blade(`blade_back_${i}`, x!, y!, p, true)),
  ...[[0.1, 0.075], [-0.1, -0.075], [0.1, -0.075], [-0.1, 0.075]].map(([x, y], i) => blade(`blade_${i}`, x!, y!, p, false)),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.35, 0.55], size: [0.09, 0.13], speed: [2.5, 4.5], maxParticles: 16,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'cone', angle: 60, radius: 0.04 }, space: 'world', velocity: [0, 2.2, 0], gravity: 6,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Outro: staggered glints, an afterglow disc and a few small puffs outlive the cross.
  em({
    id: 'glints', phase: 'dissipation', lifetime: [0.16, 0.24], size: [0.12, 0.2], maxParticles: 12,
    bursts: [{ time: 0.02, count: 3 }, { time: 0.1, count: 3 }, { time: 0.18, count: 3 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', speed: [0.2, 0.6],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'afterglow', phase: 'dissipation', lifetime: 0.3, size: 0.6,
    colorOverLifetime: bandsAt([[0, p[3], 0.4], [0.5, p[2], 0.2], [0.8, p[2], 0.08]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'puffs', phase: 'dissipation', lifetime: [0.35, 0.5], size: [0.2, 0.3], maxParticles: 6,
    bursts: [{ time: 0.04, count: 2 }, { time: 0.14, count: 2 }, { time: 0.24, count: 2 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', speed: [0.2, 0.5], rotation: [0, 360], velocity: [0, 0.5, 0],
    colorOverLifetime: bandsAt([[0, p[2], 0.7], [0.5, p[1], 0.5], [0.8, p[1], 0.2]]),
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core_back', phase: 'impact', lifetime: 0.22, size: 0.62,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'core', phase: 'impact', lifetime: 0.16, size: 0.42,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.25], [0.6, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/parry',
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
  feel: { hitstop: { seconds: 0.06 } },
});
