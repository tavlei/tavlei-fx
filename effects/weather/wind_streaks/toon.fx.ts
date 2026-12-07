// weather/wind_streaks, toon (wind; idle): a light wind sweeping across the whole view from left to right. Long pale
// gust lines (stretched streaks, head to the right) at two depths: far thin, slow and faint; near fewer, longer and
// brighter, with a bright head (the brightest value). Curled swirl lines (crescents) bob along with the gust,
// and a few soft lobed dust wisps (stretched puff) and small carried leaves-or-dust flecks show what the
// wind carries. A dark teal band on the near lines keeps them readable on a light ground. Low opacity and small, so it
// sets the mood and never hides gameplay (idle).
// Spread over a flat sheet facing the view (circle shape). Intro: the wind rises. Loop: steady rates whose count per
// loop period is a whole number, random start positions, so the loop has no seam. Outro: nothing new blows in; the
// last lines thin and slide out. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Wind ramp of taxonomy/element.yaml, dark to light. */
type Palette = readonly [string, string, string, string, string];
const WIND: Palette = ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'];
/** Tint fallback (neutral): a grey ramp held a step darker, so the pale lines still read on a light ground. */
const NEUTRAL: Palette = ['#1a1a1e', '#4a4c56', '#7c7e8a', '#b4b6c0', '#f4f4f8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 1.0;
const LOOP_END = 5.0;
const END = 5.6;
/** A gust line snaps in long, holds, then thins away over several frames (no pop out). */
const LINE: [number, number][] = [[0, 0], [0.12, 1.15], [0.22, 1], [0.7, 1], [1, 0]];
/** Wisps grow in, hold, thin away. */
const WISP: [number, number][] = [[0, 0], [0.2, 1], [0.75, 1], [1, 0]];
const POP: [number, number][] = [[0, 0], [0.08, 1.25], [0.18, 1], [0.8, 1], [1, 0]];
/** Gentle bend in the wind, so the lines curve a little. */
const GUST = { strength: 0.05, frequency: 0.5, scrollSpeed: 0.4, octaves: 1 as const };

/** Burst at the intro start that fills a layer to its steady count by the loop start. */
const fill = (rate: number, life: Emitter['lifetime']): Emitter['bursts'] => {
  const mean = Array.isArray(life) ? (life[0] + life[1]) / 2 : life;
  const count = Math.round(rate * (mean - INTRO));
  return count >= 1 ? [{ time: 0, count }] : [];
};

/** A wind layer and its intro copy (same look, emitted only in the intro). */
const blow = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render' | 'velocity' | 'lifetime'>, rate: number, max: number, radius = 1.2): Emitter[] => {
  const base: Omit<Emitter, 'id' | 'phase' | 'rate'> = {
    anchor: 'source', loop: true, maxParticles: max, speed: 0, shape: { type: 'circle', radius }, space: 'world',
    sizeOverLifetime: LINE, noise: GUST, bursts: [], ...o,
  };
  return [
    // The intro is as long as the longest life, so every layer is at its steady count and spread at the loop start;
    // a burst would only top up a layer that lives longer (none now). No density pop at the seam.
    { ...base, id: `${id}_in`, phase: 'intro', rate, bursts: fill(rate, base.lifetime) },
    { ...base, id, phase: 'loop', rate },
  ];
};

const stretched = (texture: 'puff' | 'streak', stretch: number) =>
  ({ mode: 'stretched' as const, stretch, texture, blend: 'alpha' as const, intensity: 1 });

/** Every layer for one ramp (the neutral override reuses it). */
const layers = (W: Palette): Emitter[] => [
    // Draw order: wisps, far lines, near line bodies, near line heads, swirls, flecks. Rates x 4 s are whole numbers.
    // Dust wisps: soft lobed puffs stretched by the wind, faint (what the wind carries, far back).
    ...blow('wisps', {
      size: [0.09, 0.11], lifetime: [0.75, 0.85], velocity: [1.6, 0, 0], sizeOverLifetime: WISP,
      colorOverLifetime: bandsAt([[0, W[1], 0.42], [0.6, W[2], 0.36]]), render: stretched('puff', 1.1),
    }, 12, 14, 1.2),
    // Far gust lines: thin, slower, faint.
    ...blow('lines_far', {
      size: [0.045, 0.05], lifetime: [0.5, 0.56], velocity: [1.8, 0, 0],
      colorOverLifetime: bandsAt([[0, W[1], 0.75], [0.6, W[2], 0.65]]), render: stretched('streak', 0.5),
    }, 24, 18, 1.25),
    // Near gust line bodies: long teal strokes, dark enough to read on a light ground.
    ...blow('lines', {
      size: [0.09, 0.1], lifetime: [0.42, 0.46], velocity: [2.8, 0.02, 0],
      colorOverLifetime: bandsAt([[0, W[1], 0.95], [0.6, W[2], 0.85]]), render: stretched('streak', 0.5),
    }, 14, 10, 1.15),
    // Near gust line heads: short white strokes, the brightest value.
    ...blow('heads', {
      size: [0.055, 0.06], lifetime: [0.42, 0.46], velocity: [2.8, 0.02, 0],
      colorOverLifetime: bandsAt([[0, W[4], 1], [0.6, W[3], 0.9]]), render: stretched('streak', 0.22),
    }, 14, 10, 1.15),
    // Swirl lines: curled crescents at any angle that bob along with the gust.
    ...blow('swirls', {
      size: [0.14, 0.18], lifetime: [0.9, 1.0], velocity: [1.5, 0.05, 0], rotation: [0, 360],
      noise: { strength: 0.25, frequency: 0.9, scrollSpeed: 0.6, octaves: 1 }, sizeOverLifetime: POP,
      colorOverLifetime: bandsAt([[0, W[3], 0.95], [0.55, W[1], 0.9]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 4, 8, 1.2),
    // Flecks: small carried dust/leaf bits bobbing on the gust, a darker teal so they read on light ground.
    ...blow('flecks', {
      size: [0.04, 0.06], lifetime: [0.8, 0.9], velocity: [2.0, 0, 0], rotation: [0, 360],
      noise: { strength: 0.3, frequency: 1.0, scrollSpeed: 0.7, octaves: 1 }, sizeOverLifetime: POP,
      colorOverLifetime: bandsAt([[0, W[1], 0.85], [0.5, W[2], 0.8]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }, 8, 10, 1.2),
];
const grads = (E: Palette) => Object.fromEntries(layers(E).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'weather/wind_streaks',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 5,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: { wind: { gradients: {} }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: layers(WIND),
});
