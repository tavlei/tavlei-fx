// weather/wind_streaks, toon (wind; idle): a light wind sweeping across the whole view from left to right. Long pale
// gust lines (stretched streaks, head to the right) at two depths: far thin, slow and faint; near fewer, longer and
// brighter, with a bright head (the brightest value). Curled swirl lines (crescents) bob along with the gust,
// and a few soft lobed dust wisps (stretched puff) and small carried leaves-or-dust flecks show what the
// wind carries. Every stroke carries a dark teal band, so it reads on a light ground. Thin and spread out, so it sets
// the mood and never hides gameplay (idle).
// Spread over a flat sheet facing the view that fills the whole frame (circle shape). Intro: a seed burst fills the
// view at t = 0 as if the wind had been blowing. Loop: steady rates whose count per loop period is a whole number,
// random start positions, so the loop has no seam. Outro: the same rate, so the last frames match the first. Numbers are art, tuned by eye on the factory renders; none is a target.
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

/** Seeded particles are already mid-flight at t = 0: full size at once, then thin away like the rest. */
const SEEDED: [number, number][] = [[0, 0.9], [0.05, 1], [0.7, 1], [1, 0]];
/** The whole view: a flat circle facing the camera that reaches past the frame corners (screen-attached weather). */
const VIEW = 3.0;

/** A wind layer: a seed burst, then one constant rate through intro, loop and outro (same look).
 * The seed puts the steady count (rate x mean life) in at t = 0 over the whole view, with lifetimes spread evenly from
 * almost 0 to full: the remaining lives of a steady loop. As the seed dies off at that steady rate, the intro rate
 * replaces it, so the count stays at the steady count from the first frame; the intro (1 s) outlasts every life, so
 * the seed is gone by the loop start. The outro keeps the rate (as weather/rain does), so the last frames match the
 * first ones; the wind stops when the effect is removed. maxParticles is the steady count with headroom. */
const blow = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render' | 'velocity' | 'lifetime'>, rate: number): Emitter[] => {
  const life = o.lifetime as [number, number];
  const base: Omit<Emitter, 'id' | 'phase' | 'rate'> = {
    anchor: 'source', loop: true, maxParticles: Math.ceil(rate * life[1] * 1.5) + 4, speed: 0,
    shape: { type: 'circle', radius: VIEW }, space: 'world', sizeOverLifetime: LINE, noise: GUST, bursts: [], ...o,
  };
  return [
    {
      ...base, id: `${id}_seed`, phase: 'intro', loop: false, rate: 0, lifetime: [0.05, life[1]], sizeOverLifetime: SEEDED,
      bursts: [{ time: 0, count: Math.round((rate * (life[0] + life[1])) / 2) }],
    },
    { ...base, id: `${id}_in`, phase: 'intro', rate },
    { ...base, id, phase: 'loop', rate },
    { ...base, id: `${id}_out`, phase: 'outro', loop: false, rate },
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
      colorOverLifetime: bandsAt([[0, W[1], 0.45], [0.6, W[2], 0.4]]), render: stretched('puff', 1.1),
    }, 28),
    // Far gust lines: thinner and slower, mid teal (a dark enough band to read on a light ground).
    ...blow('lines_far', {
      size: [0.07, 0.08], lifetime: [0.5, 0.56], velocity: [1.8, 0, 0],
      colorOverLifetime: bandsAt([[0, W[1], 0.85], [0.6, W[1], 0.7]]), render: stretched('streak', 0.5),
    }, 56),
    // Near gust line bodies: long teal strokes, dark enough to read on a light ground.
    ...blow('lines', {
      size: [0.25, 0.28], lifetime: [0.42, 0.46], velocity: [2.8, 0.02, 0],
      colorOverLifetime: bandsAt([[0, W[1], 1], [0.6, W[2], 0.95]]), render: stretched('streak', 0.36),
    }, 32),
    // Near gust line heads: short white strokes, the brightest value, stepping down to dark teal so they keep a band
    // that reads on a light ground.
    ...blow('heads', {
      size: [0.13, 0.15], lifetime: [0.42, 0.46], velocity: [2.8, 0.02, 0],
      colorOverLifetime: bandsAt([[0, W[4], 1], [0.5, W[1], 0.95]]), render: stretched('streak', 0.22),
    }, 24),
    // Swirl lines: curled crescents at any angle that bob along with the gust.
    ...blow('swirls', {
      size: [0.16, 0.2], lifetime: [0.85, 0.95], velocity: [1.1, 0.03, 0], rotation: [0, 360],
      noise: { strength: 0.12, frequency: 0.6, scrollSpeed: 0.4, octaves: 1 }, sizeOverLifetime: POP,
      colorOverLifetime: bandsAt([[0, W[3], 0.95], [0.55, W[1], 0.9]]),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }, 12),
    // Flecks: small carried dust/leaf bits bobbing on the gust, a darker teal so they read on light ground.
    ...blow('flecks', {
      size: [0.04, 0.06], lifetime: [0.8, 0.9], velocity: [2.0, 0, 0], rotation: [0, 360],
      noise: { strength: 0.3, frequency: 1.0, scrollSpeed: 0.7, octaves: 1 }, sizeOverLifetime: POP,
      colorOverLifetime: bandsAt([[0, W[1], 0.85], [0.5, W[2], 0.8]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }, 24),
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
