// impact/punch, toon: a basic fist hit. On frame 1 an irregular spiky burst pops at the contact (three six-ray bursts
// of different sizes at uneven turns, each on a dark outline burst) with a small white burst as the core (the brightest
// value), squashed wide and then springing tall. A handful of short thick speed lines shoot out radially, and two dust puffs (each on a darker shell) are
// pushed back away from the hit and shrink out. Light-background read: every layer sits on a dark outline band; nothing
// is additive. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], rotation: [0, 0], ...o,
  };
}

/** Squash then stretch: the burst pops wide, overshoots, settles and shrinks out. */
const SQUASH: [number, number][] = [[0, 0.5], [0.15, 1.2], [0.35, 0.95], [0.6, 1], [1, 0.1]];
/** The fist burst's layers: [turn in degrees, size]. Uneven turns and sizes give rays of three lengths. */
const RAYS: [number, number][] = [[7, 1.08], [29, 0.84], [53, 0.68]];
/** Pushed-back dust: [velocity, size, burst time]. */
const DUST: [[number, number, number], number, number][] = [
  [[0.9, 0.35, 0], 0.42, 0.02],
  [[0.75, -0.25, 0], 0.36, 0.035],
];

const build = (p: Palette): Emitter[] => [
  ...DUST.flatMap(([v, s, t], i) => [
    em({
      id: `dust${i}_shell`, phase: 'impact', lifetime: 0.32, size: s * 1.32, bursts: [{ time: t, count: 1 }], velocity: v,
      rotation: [i * 50, i * 50],
      colorOverLifetime: bandsAt([[0, p[0], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 1], [1, 0.1]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: `dust${i}`, phase: 'impact', lifetime: 0.32, size: s, bursts: [{ time: t, count: 1 }], velocity: v,
      rotation: [i * 50, i * 50],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.35, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 1], [1, 0.1]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
  ]),
  // Speed lines: short thick dashes thrown out radially, shrinking out fast.
  em({
    id: 'lines', phase: 'impact', lifetime: [0.11, 0.13], size: [0.24, 0.28], speed: [5, 6], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'circle', radius: 0.3 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.45]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The fist burst: three six-ray bursts of different sizes at uneven turns, so the rays come out at three lengths
  // with no regular pattern; every burst sits on a dark outline burst, and a small white burst is the core.
  ...RAYS.map(([rot, size], i) => em({
    id: `burst${i}_back`, phase: 'impact', lifetime: 0.2, size: size * 1.2, rotation: [rot, rot],
    colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: SQUASH,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  })),
  ...RAYS.map(([rot, size], i) => em({
    id: `burst${i}`, phase: 'impact', lifetime: 0.19, size, rotation: [rot, rot],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]]), sizeOverLifetime: SQUASH,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  })),
  em({
    id: 'core', phase: 'impact', lifetime: 0.13, size: 0.55, rotation: [41, 41],
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]]),
    sizeOverLifetime: SQUASH,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/punch',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.4,
  seed: 1,
  phases: [{ name: 'impact', start: 0, end: 0.4 }],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) } },
  emitters: build(PHYSICAL),
  feel: { hitstop: { seconds: 0.04 } },
});
