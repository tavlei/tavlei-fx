// weather/wind_streaks, toon (wind; idle): a light wind sweeping across the whole view from left to right. Long pale
// gust lines (stretched streaks, head to the right) at two depths: far thin, slow and faint; near fewer, longer and
// brighter, with a bright head (the brightest value). Curled swirl lines (crescents) bob along with the gust,
// and a few soft lobed dust wisps (stretched puff) and small carried leaves-or-dust flecks show what the
// wind carries. A dark teal band on the near lines keeps them readable on a light ground. Low opacity and small, so it
// sets the mood and never hides gameplay (idle).
// Spread over a flat sheet facing the view (circle shape). Intro: a seed burst fills the view at t = 0 as if the wind
// had been blowing. Loop: steady rates whose count per loop period is a whole number, random start positions, so the
// loop has no seam. Outro: short bursts keep the lines coming while each can still finish its life, so the view thins
// out gradually. Numbers are art, tuned by eye on the factory renders; none is a target.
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
const END = 6.2;
/** A gust line snaps in long, holds, then thins away over several frames (no pop out). */
const LINE: [number, number][] = [[0, 0], [0.12, 1.15], [0.22, 1], [0.7, 1], [1, 0]];
/** Wisps grow in, hold, thin away. */
const WISP: [number, number][] = [[0, 0], [0.2, 1], [0.75, 1], [1, 0]];
const POP: [number, number][] = [[0, 0], [0.08, 1.25], [0.18, 1], [0.8, 1], [1, 0]];
/** Gentle bend in the wind, so the lines curve a little. */
const GUST = { strength: 0.05, frequency: 0.5, scrollSpeed: 0.4, octaves: 1 as const };

/** Seeded particles are already mid-flight at t = 0: full size at once, then thin away like the rest. */
const SEEDED: [number, number][] = [[0, 0.9], [0.05, 1], [0.7, 1], [1, 0]];
/** Outro taper: the layer keeps bursting every TAPER_STEP s while a particle still has time to finish its whole life
 * before the end, so the view thins out over the outro instead of emptying at its start. */
const TAPER_STEP = 0.1;

/** A wind layer: a seed burst, the intro copy, the loop copy and an outro taper (same look).
 * The seed puts the steady count (rate x mean life) in at t = 0, spread over the whole area, with lifetimes spread
 * from short to full (the remaining life of particles at steady-state ages), so the first frame is as dense as the
 * loop. The intro (1 s) is longer than every life, so the seed is gone by the loop start and the loop seam is clean. */
const blow = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render' | 'velocity' | 'lifetime'>, rate: number, max: number, radius = 1.2): Emitter[] => {
  const base: Omit<Emitter, 'id' | 'phase' | 'rate'> = {
    anchor: 'source', loop: true, maxParticles: max, speed: 0, shape: { type: 'circle', radius }, space: 'world',
    sizeOverLifetime: LINE, noise: GUST, bursts: [], ...o,
  };
  const life = base.lifetime as [number, number];
  const taper: Emitter['bursts'] = [];
  for (let t = 0; t + life[1] <= END - LOOP_END + 1e-6; t += TAPER_STEP) {
    taper.push({ time: Math.round(t * 100) / 100, count: Math.max(1, Math.round(rate * TAPER_STEP)) });
  }
  return [
    {
      ...base, id: `${id}_seed`, phase: 'intro', loop: false, rate: 0, lifetime: [0.15, life[1]], sizeOverLifetime: SEEDED,
      bursts: [{ time: 0, count: Math.round((rate * (life[0] + life[1])) / 2) }],
    },
    { ...base, id: `${id}_in`, phase: 'intro', rate },
    { ...base, id, phase: 'loop', rate },
    ...(taper.length ? [{ ...base, id: `${id}_out`, phase: 'outro' as const, loop: false, rate: 0, bursts: taper }] : []),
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
      size: [0.07, 0.08], lifetime: [0.5, 0.56], velocity: [1.8, 0, 0],
      colorOverLifetime: bandsAt([[0, W[1], 0.75], [0.6, W[2], 0.65]]), render: stretched('streak', 0.5),
    }, 24, 18, 1.25),
    // Near gust line bodies: long teal strokes, dark enough to read on a light ground.
    ...blow('lines', {
      size: [0.17, 0.19], lifetime: [0.42, 0.46], velocity: [2.8, 0.02, 0],
      colorOverLifetime: bandsAt([[0, W[1], 1], [0.6, W[2], 0.95]]), render: stretched('streak', 0.42),
    }, 14, 10, 1.15),
    // Near gust line heads: short white strokes, the brightest value.
    ...blow('heads', {
      size: [0.09, 0.1], lifetime: [0.42, 0.46], velocity: [2.8, 0.02, 0],
      colorOverLifetime: bandsAt([[0, W[4], 1], [0.6, W[3], 0.9]]), render: stretched('streak', 0.22),
    }, 14, 10, 1.15),
    // Swirl lines: curled crescents at any angle that bob along with the gust.
    ...blow('swirls', {
      size: [0.16, 0.2], lifetime: [1.0, 1.1], velocity: [1.1, 0.03, 0], rotation: [0, 360],
      noise: { strength: 0.12, frequency: 0.6, scrollSpeed: 0.4, octaves: 1 }, sizeOverLifetime: POP,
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
