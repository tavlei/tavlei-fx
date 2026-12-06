// impact/pierce, toon: a basic piercing hit (small, low saturation, simple), aimed along the hit (local +X yawed from
// source to target). One stretched blade punches through the contact point: on frame 1 its round hot head sits on
// the target with its tail back along the entry side, then the head races out of the exit side; a narrow splash of short fat blades bursts forward with it; a narrow fan of thin streak sparks follows it forward and
// droops; two or three small flat-banded puffs pop out behind the target on the exit side and drift on. Nothing is
// radial: the whole shape leans forward. Lightning keeps the shapes and swaps the ramp (pale blue, low saturation).
// Light-background read: the blade sits on a darker outline band, splash and sparks are mid-ramp; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
/** Exit puff pair per element: the ramp's hue pulled down in value and saturation (quieter than the blade). */
const PUFF: Record<string, readonly [string, string]> = {
  physical: ['#8a7a6a', '#5a4e44'],
  lightning: ['#7a80a0', '#4a4e6a'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter sits on the target and is aimed: local +X is the hit direction. */
function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', aim: true, loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const BLADE_V = 7;
const blade = (id: string, size: number, grad: Gradient, order?: number): Emitter =>
  em({
    id, phase: 'impact', lifetime: 0.12, size, velocity: [BLADE_V, 0, 0], colorOverLifetime: grad,
    sizeOverLifetime: [[0, 1.25], [0.25, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1, ...(order ? { order } : {}) },
  });

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  const [f1, f2] = PUFF[el]!;
  return [
    // Exit puffs: small lobed puffs thrown out behind the target along the hit, opening and drifting on.
    em({
      id: 'puff', phase: 'impact', lifetime: [0.26, 0.32], size: [0.32, 0.4], maxParticles: 4,
      bursts: [{ time: 0.035, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, speed: [0.3, 0.6],
      velocity: [2.2, 0.3, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, f1, 0.8], [0.45, f2, 0.6], [0.8, f2, 0.3]]),
      sizeOverLifetime: [[0, 0.35], [0.3, 1], [1, 1.25]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // The blade punching through: an outline blade under a lighter one, gone by frame 4.
    blade('blade_back', 0.5, bandsAt([[0, p[1], 1], [0.5, p[0], 0.85]])),
    // Sparks: a narrow forward fan of thin streaks (forward drift plus a little random spread), drooping.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.13, 0.18], size: [0.05, 0.065], speed: [0.8, 1.8], maxParticles: 10,
      bursts: [{ time: 0.01, count: 8 }], shape: { type: 'sphere', radius: 0.03 }, velocity: [3.8, 0.5, 0], gravity: 5,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
      render: { mode: 'stretched', stretch: 0.055, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Forward splash: a narrow fan of short, fat blades thrown out of the exit side in the first frames (the burst).
    em({
      id: 'splash', phase: 'impact', lifetime: [0.09, 0.12], size: [0.24, 0.3], speed: [2, 3.2], maxParticles: 8,
      bursts: [{ time: 0.015, count: 7 }], shape: { type: 'sphere', radius: 0.02 }, velocity: [5, 0, 0],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
      sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    blade('blade', 0.42, bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]), 1),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/pierce',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'dissipation', start: 0.08, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, lightning: { gradients: grads('lightning') } },
  emitters: build('physical'),
});
