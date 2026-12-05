// weather/ash, toon (fire; idle): ash falling over the whole view, the mood after a fire. Small lobed ash flakes drift
// down and sway in two flat greys (dark flakes read on light ground, light flakes on dark ground), a back layer of
// large, slow, faint ash puffs, a few tumbling curled flakes (crescents), and rare embers, the only bright and warm
// accent, that glow orange, step down to red and go out as they fall. Small, so it never hides gameplay (idle).
// The fall comes from a wide flat sheet facing the view (circle shape), spread evenly over the frame rather than
// bunched in the middle, and stays inside the rig frame (bounds check): the drop over a flake's life is short.
// Intro: the fall starts. Loop: rates whose count per loop period is a whole number, every particle alike in colour
// and size curve, so the loop has no seam. Outro: nothing new falls; the last flakes drift out.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Ash greys, warm (judgment): dark, mid (back puffs), light. */
const ASH = ['#3a3030', '#6e6260', '#a89c98'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.2;
/** The fall sheet: a flat circle facing the view, round its centre (inside the rig frame); flakes fall 0.25 m/s and sway on noise. */
const VOLUME = { type: 'circle' as const, radius: 1.55 };
const FALL: [number, number, number] = [0, -0.25, 0];
const SWAY = { strength: 0.15, frequency: 0.6, scrollSpeed: 0.3, octaves: 1 as const };
/** Ash appears small, holds, shrinks away at the end of its life (no pop). */
const LIFE: [number, number][] = [[0, 0], [0.1, 1], [0.85, 1], [1, 0]];

/** A falling layer; the loop copy and an intro copy (same look, emitted only in the intro). */
const fall = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render'>, rate: number, max: number): Emitter[] => {
  const base = {
    anchor: 'source' as const, loop: true, maxParticles: max, lifetime: [1.8, 2.2] as [number, number], speed: 0,
    shape: VOLUME, space: 'world' as const, velocity: FALL, noise: SWAY, sizeOverLifetime: LIFE, bursts: [], ...o,
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', rate, bursts: [{ time: 0, count: Math.round(rate * 1.5) }] },
    { ...base, id, phase: 'loop', rate },
  ];
};

const BLOB = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };

export default defineEffect({
  id: 'weather/ash',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  // Draw order: back puffs, dark flakes, light flakes, curls, then embers on top. Rates x 4 s loop period are whole numbers.
  emitters: [
    // Back layer: large, slow, faint ash puffs (flat, alpha), behind the flakes.
    ...fall('puffs', {
      size: [0.24, 0.32], rotation: [0, 360], velocity: [0, -0.12, 0], colorOverLifetime: bandsAt([[0, ASH[1], 0.55]]), render: BLOB,
    }, 12, 32),
    // Lobed flakes in two flat greys: the dark ones read on light ground, the light ones on dark ground.
    ...fall('flakes_dark', { size: [0.07, 0.1], rotation: [0, 360], colorOverLifetime: bandsAt([[0, ASH[0], 0.95]]), render: BLOB }, 75, 190),
    ...fall('flakes', { size: [0.06, 0.09], rotation: [0, 360], colorOverLifetime: bandsAt([[0, ASH[2], 1]]), render: BLOB }, 75, 190),
    // Curled flakes: small crescents, tumbling; a darker grey.
    ...fall('curls', {
      size: [0.1, 0.13], rotation: [0, 360], colorOverLifetime: bandsAt([[0, ASH[0], 0.95]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 14, 56),
    // Embers: rare, falling a little slower, stepping from cream to orange to red as they cool.
    ...fall('embers', {
      size: [0.09, 0.12], lifetime: [1.6, 2], velocity: [0, -0.2, 0],
      colorOverLifetime: bandsAt([[0, F[3], 1], [0.4, F[2], 1], [0.75, F[1], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }, 6, 18),
  ],
});
