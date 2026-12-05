// weather/leaves, toon (nature; idle): leaves blowing across the whole view on a light breeze, the mood of a windy
// wood. A few pointed leaves (textures/toon/leaf.png: a leaf mask lit above the midrib and shaded below, two flat
// bands) ride one steady wind to the right and down, tip first; a mild breeze swings their heading, so each leaf
// sways as it goes but all drift the same way. Two greens: mid leaves read on light ground, light leaves on dark
// ground. Behind them a sparse far layer of smaller, fainter leaves drifts slower (depth); a couple of curled leaves
// (crescents) tumble with a flip pulse; rare cream spores drift up through it all, the only near-white accent.
// Small and soft, so it never hides gameplay (idle). Spread evenly over a flat sheet facing the view (circle shape).
// Intro: the breeze starts. Loop: rates whose count per loop period is a whole number, every particle alike in colour
// and size curve, random start positions, so the loop has no seam. Outro: nothing new blows in; the last leaves drift out.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Nature ramp of taxonomy/element.yaml, dark to light. */
const N = ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'] as const;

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
/** The sheet: a flat circle facing the view, round the placement point; leaves start a little left of where they end. */
const VOLUME = { type: 'circle' as const, radius: 1.25 };
const WIND: [number, number, number] = [0.3, -0.18, 0];
/** The breeze: strong, slow noise, so the heading (and the stretched leaf) swings. */
const GUST = { strength: 0.1, frequency: 0.6, scrollSpeed: 0.5, octaves: 1 as const };
/** Scale pop in, hold, shrink away (no pop out). */
const LIFE: [number, number][] = [[0, 0], [0.07, 1.25], [0.16, 1], [0.86, 1], [1, 0]];
/** A curled leaf flipping: the size pulses as it turns edge-on and back. */
const FLIP: [number, number][] = [[0, 0], [0.07, 1.2], [0.15, 1], [0.3, 0.45], [0.45, 1], [0.6, 0.45], [0.75, 1], [0.88, 0.9], [1, 0]];

/** A drifting layer; the loop copy and an intro copy (same look, emitted only in the intro). */
const drift = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render'>, rate: number, max: number): Emitter[] => {
  const base = {
    anchor: 'source' as const, loop: true, maxParticles: max, lifetime: [2.2, 2.6] as [number, number], speed: 0,
    shape: VOLUME, space: 'world' as const, velocity: WIND, noise: GUST, sizeOverLifetime: LIFE, bursts: [], ...o,
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', rate, bursts: [{ time: 0, count: Math.round(rate * 1.6) }] },
    { ...base, id, phase: 'loop', rate },
  ];
};

/** A leaf: the 2-band leaf mask along its heading, tip first; it stretches a little when the gust speeds it up
 * (squash and stretch from the breeze). */
const LEAF = { mode: 'stretched' as const, stretch: 0.3, texture: { file: 'textures/toon/leaf.png' }, blend: 'alpha' as const, intensity: 1 };

export default defineEffect({
  id: 'weather/leaves',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: {} } },
  // Draw order: far leaves, dark leaves, light leaves, curls, spores on top. Rates x 4 s loop period are whole numbers.
  emitters: [
    // Far layer: smaller, fainter, slower leaves behind the rest (depth).
    ...drift('far', {
      size: [0.1, 0.12], velocity: [0.2, -0.12, 0], noise: { ...GUST, strength: 0.06 },
      colorOverLifetime: bandsAt([[0, N[2], 0.35]]), render: LEAF,
    }, 10, 40),
    // Near leaves in two greens, each turning a step warmer or darker late in life (the leaf turning over).
    ...drift('leaves_dark', {
      size: [0.17, 0.2], colorOverLifetime: bandsAt([[0, N[2], 0.95], [0.6, N[1], 0.95]]), render: LEAF,
    }, 4, 16),
    ...drift('leaves', {
      size: [0.16, 0.19], colorOverLifetime: bandsAt([[0, N[3], 0.95], [0.6, N[2], 0.95]]), render: LEAF,
    }, 4, 16),
    // Curled leaves: crescents that flip (size pulse) as they tumble.
    ...drift('curls', {
      size: [0.13, 0.16], rotation: [0, 360], sizeOverLifetime: FLIP,
      colorOverLifetime: bandsAt([[0, N[2], 0.85], [0.5, N[1], 0.85]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 2, 8),
    // Spores: tiny cream dots rising slowly through the leaves, the brightest value, rare.
    ...drift('spores', {
      size: [0.07, 0.08], velocity: [0.12, 0.1, 0], noise: { strength: 0.15, frequency: 1.2, scrollSpeed: 0.4, octaves: 1 },
      colorOverLifetime: bandsAt([[0, N[4], 0.9], [0.6, N[3], 0.8]]),
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }, 2, 8),
  ],
});
