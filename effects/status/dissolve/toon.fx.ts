// status/dissolve, toon, fire: a unit is being burnt away. Loop (progress-driven: one pass per loop period): the burn
// catches at the chest and two burning seams creep apart over the body, one up to the head and one down to the feet.
// Each seam is a flat banded ring (red outside, yellow inside) wrapped around the body with a crown of cel flame tongues
// standing on it; between the seams the body is gone, so embers peel off there and cool into grey ash flakes. Outro
// (the dissolve is complete): a last cream flame flare and a column of lobed ash puffs over a shower of falling flakes.
// Proc: the burn catches at the chest with a small pop of licks.
// No stand-in body: the unit's own dissolve shader cuts the body, this effect draws the seams and the ash.
// Elevated rig view, so the flat seam rings read as wrapping the body. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Ash, light to dark: warm greys, low saturation (outros lower than the fire). */
const ASH = ['#d6cbc3', '#b3a69e', '#8f837d', '#776c68'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;
const END = 2.3;
/** Seam speed (m/s): from the chest (rig point, 1 m) to head and feet in one loop period. */
const CREEP = 0.52;

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

/** One burning seam moving at `vy`: a red ring, a yellow ring inside it, flame tongues and hot cores standing on it. */
function seam(name: string, vy: number): Emitter[] {
  const v: [number, number, number] = [0, vy, 0];
  const life = LOOP_END - 0.02;
  // Pops in at the chest, holds, shrinks away as it reaches the head or the feet.
  const ringSize: [number, number][] = [[0, 0.2], [0.06, 1.15], [0.12, 1], [0.85, 0.9], [1, 0]];
  const loop = { phase: 'loop' as const, loop: true, bursts: [{ time: 0, count: 1 }], velocity: v, lifetime: life };
  return [
    em({
      id: `${name}_ring_back`, ...loop, size: 1.05, maxParticles: 2,
      colorOverLifetime: bandsAt([[0, F[1], 1]]), sizeOverLifetime: ringSize,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: `${name}_ring`, ...loop, size: 0.9, maxParticles: 2,
      colorOverLifetime: bandsAt([[0, F[3], 1]]), sizeOverLifetime: ringSize,
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      // Flame tongues: streak masks turned head-down, so each is a round foot with a tip licking up. They ride the seam
      // and flicker (size wobble; each tongue's lifetime differs a little, so they flicker out of step).
      id: `${name}_tongues`, ...loop, lifetime: [life * 0.94, life], size: [0.3, 0.42], maxParticles: 24,
      bursts: [{ time: 0, count: 11 }], shape: { type: 'circle', radius: 0.38 }, rotation: [-100, -80],
      colorOverLifetime: bandsAt([[0, F[3], 1], [0.1, F[2], 1], [0.8, F[1], 1]]),
      sizeOverLifetime: [[0, 0], [0.06, 1.3], [0.12, 0.8], [0.2, 1.05], [0.3, 0.8], [0.4, 1.05], [0.5, 0.8], [0.6, 1],
        [0.7, 0.75], [0.8, 0.95], [0.9, 0.6], [1, 0]],
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: `${name}_cores`, ...loop, lifetime: [life * 0.94, life], size: [0.16, 0.2], maxParticles: 16,
      bursts: [{ time: 0, count: 7 }], shape: { type: 'circle', radius: 0.36 }, rotation: [-95, -85],
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.55, F[3], 1]]),
      sizeOverLifetime: [[0, 0], [0.06, 1.3], [0.15, 0.9], [0.25, 1.1], [0.35, 0.85], [0.45, 1.1], [0.55, 0.85],
        [0.65, 1], [0.75, 0.8], [0.88, 0.7], [1, 0]],
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
  ];
}

const emitters: Emitter[] = [
  ...seam('up', CREEP),
  ...seam('down', -CREEP),
  // Embers peel off where the body is already gone (between the seams) and cool into ash flakes as they drift up.
  em({
    id: 'flakes', phase: 'loop', loop: true, lifetime: [0.7, 0.9], size: [0.07, 0.1], rate: 16, maxParticles: 20,
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 0.75, 0], speed: [0.15, 0.35],
    noise: { strength: 0.6, frequency: 1.6, scrollSpeed: 0.8, octaves: 1 },
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.25, F[2], 1], [0.5, ASH[1], 1], [0.8, ASH[2], 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Proc (the dissolve starts or is re-applied): the burn catches at the chest with a small upward pop of cel licks.
  em({
    id: 'catch', phase: 'proc', lifetime: [0.24, 0.3], size: [0.26, 0.32], speed: [0.8, 1.4], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.12 }, gravity: -4,
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.3, F[3], 1], [0.65, F[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.3], [0.4, 0.9], [1, 0.05]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Outro: the ash column (dark under-puffs first, light puffs on top), then the last flare, then falling flakes.
  em({
    id: 'ash_back', phase: 'outro', lifetime: [0.55, 0.65], size: [0.42, 0.5], speed: [0.3, 0.6], maxParticles: 8,
    rotation: [0, 360], bursts: [{ time: 0.13, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.0, 0],
    colorOverLifetime: bandsAt([[0, ASH[2], 1], [0.6, ASH[3], 0.8], [0.85, ASH[3], 0.4]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.05], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ash', phase: 'outro', lifetime: [0.5, 0.6], size: [0.34, 0.42], speed: [0.3, 0.6], maxParticles: 8,
    rotation: [0, 360], bursts: [{ time: 0.15, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.2, 0],
    colorOverLifetime: bandsAt([[0, ASH[0], 1], [0.45, ASH[1], 1], [0.8, ASH[1], 0.5]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    // The last flare: cel flame licks pop up past full size, cream first; gone before the ash.
    id: 'flare', phase: 'outro', lifetime: [0.3, 0.36], size: [0.3, 0.38], speed: [0.3, 0.7], maxParticles: 16,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.42 }, velocity: [0, 2.6, 0],
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.25, F[3], 1], [0.55, F[2], 1], [0.8, F[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.1, 1.3], [0.4, 0.9], [0.8, 0.5], [1, 0]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    // Hot cores inside the flare: smaller cream-yellow licks, so the flare keeps a hot middle as its tips go red.
    id: 'flare_core', phase: 'outro', lifetime: [0.22, 0.26], size: [0.2, 0.24], speed: [0.2, 0.5], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0, 2.2, 0],
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.55, F[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.12, 1.3], [0.5, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ash_fall', phase: 'outro', lifetime: [0.55, 0.7], size: [0.08, 0.11], speed: [1.2, 2.2], maxParticles: 20,
    rotation: [0, 360], bursts: [{ time: 0.08, count: 16 }], shape: { type: 'sphere', radius: 0.35 }, gravity: 4,
    velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.15, ASH[1], 1], [0.65, ASH[2], 1], [0.85, ASH[2], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.12, 1.2], [0.3, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'status/dissolve',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
