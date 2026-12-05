// weather/sandstorm, toon (earth; idle): a light sandstorm blowing across the whole view from left to right. Long,
// flat, wind-stretched dust sheets (stretched lobed `puff`, so the edges stay toon-lobed) at three depths: far thin,
// slow and pale; mid sand-coloured; near few, big, warm and fast; each turns a step paler as it thins. Fast pale wind
// lines (streaks, head to the right) and light grit show the wind direction; a sparse foreground of small sand
// crescents of mixed scale bobs along in front. No dark specks. The dust is low in saturation and opacity, so it sets
// the mood and never hides gameplay (idle).
// Spread over a flat sheet facing the view (circle shape). Intro: the wind rises. Loop: steady rates whose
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
/** The near sheets grow in faster (they pass quickly). */
const SHEET_FAST: [number, number][] = [[0, 0], [0.12, 1], [0.8, 1], [1, 0]];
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

/** Every layer for one ramp (the element overrides reuse it). Three dust depths, far to near: smaller, slower and paler
 * far; bigger, faster and warmer near (the length of a stretched sheet = size + speed x stretch, so the near ones are
 * longest). */
const layers = (E: Palette): Emitter[] => [
    // Far dust sheets: thin, slow, pale and faint, spread high and low (the back of the storm).
    ...blow('sheets_far', {
      size: [0.12, 0.16], lifetime: [1.7, 1.9], velocity: [0.6, 0, 0], sizeOverLifetime: SHEET,
      noise: { strength: 0.02, frequency: 0.3, scrollSpeed: 0.2, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[3], 0.42], [0.6, E[4], 0.36]]), render: stretched('puff', 1.5),
    }, 6, 14, 1.15),
    // Mid dust sheets: the main band, sand-coloured, a step paler as each thins out.
    ...blow('sheets', {
      size: [0.24, 0.28], lifetime: [1.2, 1.4], velocity: [1.4, 0.02, 0], sizeOverLifetime: SHEET,
      noise: { strength: 0.03, frequency: 0.4, scrollSpeed: 0.3, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[3], 0.58], [0.6, E[4], 0.45]]), render: stretched('puff', 1.1),
    }, 4, 9, 0.9),
    // Near dust sheets: few, big, warm and fast; they sweep through in front (low alpha, so play stays visible).
    ...blow('sheets_near', {
      size: [0.3, 0.34], lifetime: [0.75, 0.85], velocity: [2.0, -0.03, 0], sizeOverLifetime: SHEET_FAST,
      noise: { strength: 0.03, frequency: 0.3, scrollSpeed: 0.3, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[2], 0.5], [0.55, E[3], 0.38]]), render: stretched('puff', 0.55),
    }, 2, 4, 0.6),
    // Wind lines: long pale streaks, head to the right, very fast: the wind direction at a glance.
    ...blow('lines', {
      size: [0.05, 0.056], lifetime: [0.2, 0.24], velocity: [3.2, 0, 0],
      noise: { strength: 0.03, frequency: 0.6, scrollSpeed: 0.4, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[4], 0.95], [0.5, E[3], 0.9]]), render: stretched('streak', 0.42),
    }, 20, 8, 0.65),
    // Grit: short light sand streaks, fast along the wind (no dark specks: they read as dirt).
    ...blow('grit', {
      size: [0.03, 0.036], lifetime: [0.45, 0.5], velocity: [3.0, -0.06, 0],
      noise: { strength: 0.1, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[3], 0.9]]), render: stretched('streak', 0.12),
    }, 16, 12, 1.0),
    // Foreground debris: a sparse few small sand crescents of mixed scale, any angle, bobbing on the gusts.
    ...blow('debris', {
      size: [0.08, 0.16], lifetime: [0.6, 0.7], velocity: [2.2, 0.05, 0], rotation: [0, 360],
      sizeOverLifetime: [[0, 0], [0.1, 1.2], [0.2, 1], [0.8, 1], [1, 0]],
      noise: { strength: 0.35, frequency: 1.0, scrollSpeed: 0.8, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[3], 0.9], [0.5, E[2], 0.85]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 4, 5, 1.0),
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
  // Draw order: far, mid and near sheets, wind lines, grit, debris. Rates x 4 s loop period are whole numbers.
  emitters: layers(EARTH),
});
