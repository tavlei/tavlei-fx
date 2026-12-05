// weather/sandstorm, toon (earth; idle): a light sandstorm blowing across the whole view from left to right. Long,
// flat, wind-stretched dust sheets (stretched lobed `puff`, so the edges stay toon-lobed) in two faint tan bands, a far
// pale one and a nearer, warmer one, each turning a step paler as it thins, give the banded look; a few big sheets,
// not many thin ones. Long pale wind lines (streaks, head to the right) cut through them and show the wind direction;
// light grit streams fastest; a couple of wind curls (crescents) roll along with the sheets. No dark specks. The dust is low in saturation and opacity, so it sets the mood and never hides gameplay
// (idle). Spread over a flat sheet facing the view (circle shape). Intro: the wind rises. Loop: steady rates whose
// count per loop period is a whole number, random start positions, so the loop has no seam. Outro: nothing new blows
// in; the last dust slides out. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Earth ramp of taxonomy/element.yaml, dark to light. */
type Palette = readonly [string, string, string, string, string];
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
/** Tint fallback (neutral): a grey ramp held a step darker, so the pale dust still reads on a light ground. */
const NEUTRAL: Palette = ['#1a1a1e', '#3e3f48', '#6a6c78', '#8e909c', '#b4b6c0'];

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
/** Grows in, holds, thins away (no pop). */
const SHEET: [number, number][] = [[0, 0], [0.2, 1], [0.75, 1], [1, 0]];
const POP: [number, number][] = [[0, 0], [0.08, 1.25], [0.18, 1], [0.8, 1], [1, 0]];

/** A wind layer and its intro copy (same look, emitted only in the intro). */
const blow = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render' | 'velocity' | 'lifetime'>, rate: number, max: number, radius = 1.3): Emitter[] => {
  const base: Omit<Emitter, 'id' | 'phase' | 'rate'> = {
    anchor: 'source', loop: true, maxParticles: max, speed: 0, shape: { type: 'circle', radius }, space: 'world',
    sizeOverLifetime: POP, bursts: [], ...o,
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', rate, bursts: [{ time: 0, count: Math.round(rate * 1.2) }] },
    { ...base, id, phase: 'loop', rate },
  ];
};

const stretched = (texture: 'puff' | 'disc' | 'streak', stretch: number) =>
  ({ mode: 'stretched' as const, stretch, texture, blend: 'alpha' as const, intensity: 1 });

/** Every layer for one ramp (the element overrides reuse it). */
const layers = (E: Palette): Emitter[] => [
    // Far dust sheets: a few big, long, pale sand sheets, slow; flat lobed edges, a lighter band late in life.
    ...blow('sheets_far', {
      size: [0.3, 0.36], lifetime: [1.4, 1.6], velocity: [0.9, 0, 0], sizeOverLifetime: SHEET,
      noise: { strength: 0.03, frequency: 0.3, scrollSpeed: 0.2, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[3], 0.55], [0.6, E[4], 0.5]]), render: stretched('puff', 1.6),
    }, 4, 10, 0.8),
    // Near dust sheets: fewer, warmer and denser sand, faster; the main band, a step paler as each thins out.
    ...blow('sheets', {
      size: [0.22, 0.26], lifetime: [1.0, 1.2], velocity: [1.4, 0.02, 0], sizeOverLifetime: SHEET,
      noise: { strength: 0.04, frequency: 0.4, scrollSpeed: 0.3, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[2], 0.6], [0.6, E[3], 0.55]]), render: stretched('puff', 1.1),
    }, 4, 10, 0.8),
    // Wind lines: long pale streaks, head to the right, fast: they show the wind direction.
    ...blow('lines', {
      size: [0.04, 0.046], lifetime: [0.45, 0.55], velocity: [2.6, 0, 0],
      noise: { strength: 0.05, frequency: 0.6, scrollSpeed: 0.4, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[4], 0.85]]), render: stretched('streak', 0.35),
    }, 10, 12, 0.9),
    // Grit: light sand streaks, streaming fastest along the wind (no dark specks: they read as dirt).
    ...blow('grit', {
      size: [0.03, 0.036], lifetime: [0.5, 0.6], velocity: [2.0, -0.05, 0],
      noise: { strength: 0.1, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[3], 0.9]]), render: stretched('streak', 0.1),
    }, 16, 16),
    // Eddies: a couple of wind curls (crescents) rolling along with the sheets, the gust's swirl.
    ...blow('eddies', {
      size: [0.16, 0.2], lifetime: [0.7, 0.8], velocity: [1.2, 0.04, 0], rotation: [0, 360],
      sizeOverLifetime: [[0, 0], [0.12, 1.2], [0.25, 1], [0.7, 0.9], [1, 0]],
      colorOverLifetime: bandsAt([[0, E[3], 0.7], [0.5, E[2], 0.55]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 2, 4, 1.0),
];
const grads = (E: Palette) => Object.fromEntries(layers(E).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'weather/sandstorm',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 7,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: {} }, neutral: { gradients: grads(NEUTRAL) } },
  // Draw order: far sheets, near sheets, wind lines, grit, eddies. Rates x 4 s loop period are whole numbers.
  emitters: layers(EARTH),
});
