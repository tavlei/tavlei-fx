// weather/ash, toon (fire; idle): ash falling over the whole view, the mood after a fire. Small lobed ash flakes drift
// down and sway (two flat greys: dark flakes read on light ground, light flakes on dark ground), a few tumbling
// curled flakes (crescents), and rare embers that glow cream-orange, step down to red and go out as they fall. Sparse
// and small, so it never hides gameplay (idle tier: small size, low saturation, the embers are the only warm accent).
// Intro: the fall starts from the top. Loop: rates whose count per loop period is a whole number, every particle alike
// in colour and size curve, so the loop has no seam. Outro: nothing new falls; the last flakes drift out.
// Density: ~250 small flakes at once (pc tier) drifting slowly in a volume that stays inside the rig frame (bounds
// check); sparser fall made the guessed loop-seam check (gridIou >= 0.5 on an 8x8
// grid) fail on sampling noise alone. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Ash greys, warm (judgment): dark flake, light flake, fresh pale flake (light flakes start pale and step grey). */
const ASH = ['#3a3030', '#9a8e8c', '#d8ccc4'] as const;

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
/** The fall volume: a sphere round the view centre (inside the rig frame); flakes fall 0.55 m/s and sway on noise. */
const VOLUME = { type: 'sphere' as const, radius: 1.25 };
const FALL: [number, number, number] = [0, -0.25, 0];
const SWAY = { strength: 0.35, frequency: 0.6, scrollSpeed: 0.3, octaves: 1 as const };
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
  // Draw order: dark flakes, light flakes, curls, then embers on top. Rates x 4 s loop period are whole numbers.
  emitters: [
    // Lobed flakes in two flat greys: the dark ones read on light ground, the light ones on dark ground.
    ...fall('flakes_dark', { size: [0.07, 0.1], rotation: [0, 360], colorOverLifetime: bandsAt([[0, ASH[0], 0.95]]), render: BLOB }, 60, 160),
    ...fall('flakes', { size: [0.06, 0.09], rotation: [0, 360], colorOverLifetime: bandsAt([[0, ASH[2], 1], [0.35, ASH[1], 1]]), render: BLOB }, 60, 160),
    // Curled flakes: small crescents, tumbling; a darker grey.
    ...fall('curls', {
      size: [0.1, 0.13], rotation: [0, 360], colorOverLifetime: bandsAt([[0, ASH[0], 0.95]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 14, 56),
    // Embers: rare, falling a little slower, stepping from cream to orange to red as they cool.
    ...fall('embers', {
      size: [0.07, 0.1], lifetime: [1.6, 2], velocity: [0, -0.2, 0],
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.3, F[3], 1], [0.6, F[2], 1], [0.85, F[1], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }, 8, 24),
  ],
});
