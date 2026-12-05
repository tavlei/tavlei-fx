// status/dissolve, toon, fire: a unit is being burnt away. Loop (one pass per loop period): the burn catches at the
// chest and two burning seams sweep out over the body, one up to the head and one down to the feet, slow down there and
// close back on the chest, where the next pass catches again (no jump at the wrap). Each seam is a flat banded ring
// (red outside, yellow inside) wrapped around the body with a crown of cel flame spikes standing up on it; embers peel
// off and cool into grey ash flakes as they drift up. Outro (the dissolve is complete): the seams close on the chest
// and flare there in a last orange burst of licks, then a column of lobed ash puffs over falling flakes, gone by the
// end of the outro. Proc: the burn catches at the chest with a small pop of licks.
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
/** Seam reach (m) from the chest (rig point, 1 m) towards the head or the feet. */
const REACH = 0.78;
/** Seam pass time: out and back to the chest in one loop period. */
const PASS = LOOP_END - 0.02;
/** Launch speed and pull-back (m/s, m/s^2): y(t) = V t - G t^2 / 2 peaks at REACH halfway and returns at PASS. */
const V = (4 * REACH) / PASS;
const G = (2 * V) / PASS;
/** Flame spike mesh: a four-sided cone along +Y from its foot, 1 m tall at size 1 (scale pops grow it upward). */
const SPIKE = { procedural: 'cone' as const, radiusBottom: 0.2, radiusTop: 0, height: 1, segments: 4 };
/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

/** One burning seam (`dir` +1 up, -1 down): a red ring, a yellow ring inside it, flame spikes and hot cores on it. */
function seam(name: string, dir: 1 | -1): Emitter[] {
  const life = PASS;
  // Pops in at the chest, holds, shrinks as it closes back on the chest.
  const ringSize: [number, number][] = [[0, 0.2], [0.06, 1.15], [0.12, 1], [0.75, 0.9], [1, 0.3]];
  const loop = {
    phase: 'loop' as const, loop: true, bursts: [{ time: 0, count: 1 }], velocity: [0, dir * V, 0] as [number, number, number],
    gravity: dir * G, lifetime: life,
  };
  const spike = {
    ...loop, space: 'world' as const, shape: { type: 'circle' as const, radius: 0.2 }, textureSheet: FLAT,
    rotation3d: [[-14, 14], [0, 360], [-14, 14]] as [[number, number], [number, number], [number, number]],
  };
  // Flicker: the spikes grow and sink from their feet (size wobble), each a little out of step (lifetimes differ).
  const flicker: [number, number][] = [[0, 0], [0.06, 1.3], [0.12, 0.8], [0.2, 1.05], [0.3, 0.75], [0.4, 1.05],
    [0.5, 0.8], [0.6, 1], [0.7, 0.75], [0.8, 0.9], [0.92, 0.5], [1, 0]];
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
      id: `${name}_tongues`, ...spike, lifetime: [life * 0.94, life], size: [0.3, 0.42], maxParticles: 24,
      bursts: [{ time: 0, count: 11 }],
      colorOverLifetime: bandsAt([[0, F[3], 1], [0.1, F[2], 1], [0.8, F[1], 1]]), sizeOverLifetime: flicker,
      render: { mode: 'mesh', mesh: SPIKE, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
    }),
    em({
      id: `${name}_cores`, ...spike, lifetime: [life * 0.94, life], size: [0.16, 0.22], maxParticles: 16,
      bursts: [{ time: 0, count: 7 }], shape: { type: 'circle', radius: 0.17 },
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.5, F[3], 1]]), sizeOverLifetime: flicker,
      render: { mode: 'mesh', mesh: SPIKE, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
    }),
  ];
}

const emitters: Emitter[] = [
  ...seam('up', 1),
  ...seam('down', -1),
  // Embers peel off where the body is already gone (between the seams) and cool into ash flakes as they drift up.
  em({
    id: 'flakes', phase: 'loop', loop: true, lifetime: [0.5, 0.65], size: [0.07, 0.1], rate: 16, maxParticles: 20,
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
    id: 'ash_back', phase: 'outro', lifetime: [0.38, 0.44], size: [0.42, 0.5], speed: [0.3, 0.6], maxParticles: 8,
    rotation: [0, 360], bursts: [{ time: 0.1, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.0, 0],
    colorOverLifetime: bandsAt([[0, ASH[2], 1], [0.55, ASH[3], 0.75], [0.8, ASH[3], 0.3]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.05], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ash', phase: 'outro', lifetime: [0.38, 0.44], size: [0.34, 0.42], speed: [0.3, 0.6], maxParticles: 8,
    rotation: [0, 360], bursts: [{ time: 0.12, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.2, 0],
    colorOverLifetime: bandsAt([[0, ASH[0], 1], [0.45, ASH[1], 1], [0.75, ASH[1], 0.4]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    // The last flare where the seams close: the same cel flame spikes, taller, shoot up from the chest past full size
    // (yellow, not cream: the outro stays under the hold's value) and sink as they go red; gone before the ash.
    id: 'flare', phase: 'outro', lifetime: [0.3, 0.36], size: [0.5, 0.66], speed: [0.2, 0.4], maxParticles: 16,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'circle', radius: 0.28 }, velocity: [0, 1.4, 0], space: 'world',
    rotation3d: [[-18, 18], [0, 360], [-18, 18]], textureSheet: FLAT,
    colorOverLifetime: bandsAt([[0, F[2], 1], [0.55, F[1], 1]]),
    sizeOverLifetime: [[0, 0.8], [0.12, 1.25], [0.4, 0.9], [0.8, 0.45], [1, 0]],
    render: { mode: 'mesh', mesh: SPIKE, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }),
  em({
    // Hot cores inside the flare: smaller yellow spikes, so the flare keeps a hot middle as its tips go red.
    id: 'flare_core', phase: 'outro', lifetime: [0.22, 0.26], size: [0.2, 0.26], speed: [0.1, 0.3], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'circle', radius: 0.18 }, velocity: [0, 1.2, 0], space: 'world',
    rotation3d: [[-12, 12], [0, 360], [-12, 12]], textureSheet: FLAT,
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.6, F[2], 1]]),
    sizeOverLifetime: [[0, 0.8], [0.15, 1.2], [0.5, 0.9], [1, 0]],
    render: { mode: 'mesh', mesh: SPIKE, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  }),
  em({
    id: 'ash_fall', phase: 'outro', lifetime: [0.45, 0.52], size: [0.08, 0.11], speed: [1.2, 2.2], maxParticles: 20,
    rotation: [0, 360], bursts: [{ time: 0.08, count: 16 }], shape: { type: 'sphere', radius: 0.35 }, gravity: 4,
    velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, F[2], 1], [0.15, ASH[1], 1], [0.6, ASH[2], 1], [0.8, ASH[2], 0.4]]),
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
