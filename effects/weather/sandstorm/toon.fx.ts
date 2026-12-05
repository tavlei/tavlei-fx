// weather/sandstorm, toon (earth; idle): a light sandstorm blowing across the whole view from left to right. Long,
// flat, wind-stretched dust sheets (stretched lobed `puff`, so the edges stay toon-lobed) in two faint tan bands, a far
// pale one and a nearer, warmer one, give the banded look; thin fast wind lines cut through them; grit (tiny tapered
// specks, dark and light) streams fastest; and small rock chunks hop and skip along the ground (collision), the
// residue the wind drags; a few wind curls (crescents) roll along with the sheets. The dust is low in saturation and opacity, so it sets the mood and never hides gameplay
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
    // Far dust sheets: long, pale, faint, slow.
    ...blow('sheets_far', {
      size: [0.13, 0.17], lifetime: [1.1, 1.3], velocity: [0.9, 0, 0], sizeOverLifetime: SHEET,
      noise: { strength: 0.05, frequency: 0.4, scrollSpeed: 0.2, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[4], 0.26]]), render: stretched('puff', 1.3),
    }, 14, 24, 1.0),
    // Near dust sheets: warmer tan, a little more opaque, faster.
    ...blow('sheets', {
      size: [0.09, 0.12], lifetime: [0.8, 1.0], velocity: [1.3, 0.03, 0], sizeOverLifetime: SHEET,
      noise: { strength: 0.08, frequency: 0.5, scrollSpeed: 0.3, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[2], 0.3]]), render: stretched('puff', 0.8),
    }, 14, 24, 1.0),
    // Wind lines: thin pale streaks, fast, the gust rhythm.
    ...blow('lines', {
      size: [0.018, 0.024], lifetime: [0.4, 0.5], velocity: [2.4, 0, 0],
      noise: { strength: 0.2, frequency: 0.8, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[4], 0.7]]), render: stretched('streak', 0.25),
    }, 16, 16, 1.0),
    // Grit: tiny tapered specks, dark (reads on light ground) and light (reads on dark ground), streaming fastest.
    ...blow('grit_dark', {
      size: [0.034, 0.044], lifetime: [0.5, 0.6], velocity: [1.8, -0.1, 0],
      noise: { strength: 0.35, frequency: 1.5, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[1], 0.85]]), render: stretched('streak', 0.05),
    }, 52, 40),
    ...blow('grit', {
      size: [0.032, 0.042], lifetime: [0.5, 0.6], velocity: [1.8, -0.1, 0],
      noise: { strength: 0.35, frequency: 1.5, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: bandsAt([[0, E[3], 0.9]]), render: stretched('streak', 0.05),
    }, 52, 40),
    // Pebbles: small rock chunks dropped by the wind, hopping and skipping along the ground (residue).
    ...blow('pebbles', {
      size: [0.065, 0.08], lifetime: [0.9, 1.1], velocity: [0.9, 0, 0], gravity: 4, rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.9 },
      collision: { plane: 'ground', bounce: 0.55, dampen: 0.1, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, E[1], 0.95], [0.5, E[2], 0.95]]),
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }, 6, 10),
    // Eddies: a few small wind curls (crescents) rolling along with the sheets, the gust's swirl.
    ...blow('eddies', {
      size: [0.14, 0.18], lifetime: [0.7, 0.8], velocity: [1.1, 0.05, 0], rotation: [0, 360],
      sizeOverLifetime: [[0, 0], [0.12, 1.2], [0.25, 1], [0.7, 0.9], [1, 0]],
      colorOverLifetime: bandsAt([[0, E[3], 0.6], [0.5, E[2], 0.45]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 5, 8, 1.0),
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
  // Draw order: far sheets, near sheets, wind lines, grit, pebbles. Rates x 4 s loop period are whole numbers.
  emitters: layers(EARTH),
});
