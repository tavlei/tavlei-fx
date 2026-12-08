// weather/shooting_stars, toon (neutral; idle): a night sky over the whole view where a shooting star streaks across
// from time to time. Neutral has no hue, so the effect brings its own: a gold meteor with an orange accent, deep-blue
// outline bands, cool dim-blue sky stars. Behind it all, a sparse field of small four-point stars pops in, twinkles
// once and shrinks away (pale-blue near stars over a dark-blue backing star, dimmer far stars). Every so often an
// unseen carrier picks a spot in the upper part of the view and fires one shooting star there: a gold four-point star
// pops on the head past full size and settles; the cream head (the brightest value) with its own scale pop races
// down-left on a tapered ribbon tail (gold near the head, orange behind, a band darker as it burns out), all inside a
// wide deep-blue outline band, and three small gold glints (each over a blue backing star) fall off the tail, blink and
// go out one after another after the head is gone. Small and sparse, so it never hides gameplay (idle).
// Intro: the sky lights up, a first star falls. Loop: rates whose count per loop period is a whole number, every star
// alike, so the loop has no seam. Outro: nothing new; the last stars finish.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light (only the unseen carriers use it). */
const P = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** The effect's own hues (neutral has none): a gold meteor ramp, dark to light, with an orange accent band in the tail;
 * deep blue for the outline bands; cool, dim blues for the sky stars (lower value and saturation than the meteor). */
const G = ['#5a2a08', '#c8641a', '#ffb02e', '#ffe07a', '#fff6d8'] as const;
const ORANGE = '#f0661a';
const B = ['#0c1430', '#1f2c66'] as const;
const SKY = ['#25305a', '#4a5684', '#9aa8cc'] as const;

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
/** Flight of a shooting star: down-left, a little steeper than flat. */
const V: [number, number, number] = [-2.1, -0.85, 0];
const FLIGHT = 0.75;
/** Carrier: from a disc round the source it flies up and right, so stars light in the upper part of the view. */
const CARRIER_LIFE = 0.1;
const LIFT = carry([0.6, 1.15, 0], CARRIER_LIFE);
const STAR_SUBS = ['pop_back', 'tail_back', 'head_back', 'glint_a_back', 'glint_b_back', 'glint_c_back', 'tail', 'glint_a', 'glint_b', 'glint_c', 'pop', 'head']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));

const one = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', sub: true, loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'ring_hard', order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) });
/** Tail ribbon: thick behind the head, tapering to a point; gold near the head, then orange. */
const TAIL_RIBBON: Emitter['trail'] = {
  lifetime: 0.5, width: [[0, 1], [0.3, 0.75], [1, 0.05]], minVertexDistance: 0,
  colorOverTrail: bandsAt([[0, G[3], 1], [0.18, G[2], 1], [0.55, ORANGE, 1]]),
};

/** Spawn star pop: from small past full size, settles, shrinks away. */
const POP: Curve = [[0, 0.4], [0.3, 1.4], [0.55, 1], [1, 0]];
/** Head: pops past full size as it lights, holds, flares a little and is gone. */
const HEAD: Curve = [[0, 0.4], [0.12, 1.4], [0.3, 1], [0.8, 1], [0.88, 1.15], [1, 0]];
/** Tail width: opens with the head, then tapers away as the star burns out (the tail thins before the head goes). */
const TAIL: Curve = [[0, 0.6], [0.1, 1.15], [0.22, 1], [0.6, 0.85], [0.92, 0], [1, 0]];
/** A glint shed off the tail: hidden until the tail passes it, pops in, blinks once, shrinks away. */
const GLINT: Curve = [[0, 0], [0.28, 0], [0.33, 1.4], [0.42, 1], [0.58, 1], [0.62, 0.4], [0.68, 1], [0.85, 0.85], [1, 0]];

/** A glint and its dark backing star (same spot, spin and life, so the band shows on every side; reads on light ground). */
const glint = (id: string, k: number, life: number, spin: number): Emitter[] => {
  const at = { lifetime: life, rotation: [spin, spin] as [number, number], velocity: [V[0] * k, V[1] * k, 0] as [number, number, number], sizeOverLifetime: GLINT };
  return [
    one({ id: `${id}_back`, ...at, size: 0.14, colorOverLifetime: bandsAt([[0, B[1], 1]]), render: sprite('star') }),
    one({ id, ...at, size: 0.09, colorOverLifetime: bandsAt([[0, G[3], 1], [0.7, G[2], 1]]), render: sprite('star', 1) }),
  ];
};

/** Background stars: pop in, twinkle once, shrink away. */
const TWINKLE: Curve = [[0, 0], [0.1, 1.35], [0.2, 1], [0.48, 1], [0.53, 0.45], [0.6, 1], [0.86, 1], [1, 0]];
const sky = (id: string, size: [number, number], color: string, rate: number): Emitter[] => {
  const base: Emitter = {
    id, anchor: 'source', loop: true, maxParticles: 60, lifetime: [1.3, 1.5], speed: 0, size, rotation: [0, 90], rate,
    bursts: [], shape: { type: 'circle', radius: 2.0 }, space: 'world', colorOverLifetime: bandsAt([[0, color, 1]]),
    sizeOverLifetime: TWINKLE, render: sprite('star'),
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', bursts: [{ time: 0, count: Math.round(rate * 0.8) }] },
    { ...base, phase: 'loop' },
  ];
};

/** Near sky stars: an unseen carrier marks a spot, then a pale star pops there over a dark backing star (same spot,
 * spin and life), so the near stars read on light ground too. */
const NEAR_LIFE = 1.4;
const nearStar = (id: string, size: number, color: string, order?: number): Emitter => one({
  id, lifetime: NEAR_LIFE, size, rotation: [30, 30], colorOverLifetime: bandsAt([[0, color, 1]]), sizeOverLifetime: TWINKLE,
  render: sprite('star', order),
});
const nearSpawn = (id: string, phase: 'intro' | 'loop', rate: number, bursts: Emitter['bursts']): Emitter => ({
  id, phase, anchor: 'source', loop: true, maxParticles: 16, lifetime: 0.05, speed: 0, size: 0.01, rate, bursts,
  shape: { type: 'circle', radius: 2.0 }, space: 'world', subEmitters: [{ trigger: 'death', emitter: 'star_back' }, { trigger: 'death', emitter: 'star' }],
  colorOverLifetime: bandsAt([[0, P[4], 0]]), render: sprite('disc'),
});

/** The unseen carrier that places a shooting star. */
const carrier = (id: string, phase: 'intro' | 'loop', rate: number, bursts: Emitter['bursts']): Emitter => ({
  id, phase, anchor: 'source', loop: true, maxParticles: 4, lifetime: CARRIER_LIFE, speed: 0, size: 0.01, rate, bursts,
  shape: { type: 'circle', radius: 0.75 }, space: 'world', velocity: LIFT, subEmitters: STAR_SUBS,
  colorOverLifetime: bandsAt([[0, P[4], 0]]), render: sprite('disc'),
});

export default defineEffect({
  id: 'weather/shooting_stars',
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
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  // Draw order: order 0 holds the sky and the dark outline bands; order 1 the bright tail, glints, pop and head on
  // top. Rates x 4 s loop period are whole numbers.
  emitters: [
    ...sky('stars_far', [0.05, 0.065], SKY[1], 6),
    nearSpawn('stars_in', 'intro', 0, [{ time: 0, count: 5 }]),
    nearSpawn('stars', 'loop', 6, []),
    nearStar('star_back', 0.105, SKY[0]),
    nearStar('star', 0.07, SKY[2], 1),
    carrier('spawn_in', 'intro', 0, [{ time: 0.05, count: 1 }]),
    carrier('spawn', 'loop', 1.5, []),
    // Where a star lights: a four-point star pops on the head (gold over a deep-blue band), past full size, settles
    // and is gone in a few frames; it rides with the head.
    one({
      id: 'pop_back', lifetime: 0.24, size: 0.34, velocity: V, rotation: [0, 0],
      colorOverLifetime: bandsAt([[0, B[1], 1]]), sizeOverLifetime: POP, render: sprite('star'),
    }),
    // Deep-blue outline band round the tail and the head: wide, so the star reads as a filled shape on light ground.
    one({
      id: 'tail_back', lifetime: FLIGHT, size: 0.19, velocity: V, trail: { ...TAIL_RIBBON, colorOverTrail: bandsAt([[0, '#ffffff', 1]]) },
      colorOverLifetime: bandsAt([[0, B[1], 0], [0.04, B[1], 1]]), sizeOverLifetime: TAIL, render: sprite('disc'),
    }),
    one({
      id: 'head_back', lifetime: FLIGHT, size: 0.2, velocity: V,
      colorOverLifetime: bandsAt([[0, B[1], 1]]), sizeOverLifetime: HEAD, render: sprite('disc'),
    }),
    // The tail: gold behind the head, orange further back (colours carried by the ribbon), a band darker as it burns out.
    one({
      id: 'tail', lifetime: FLIGHT, size: 0.11, velocity: V, trail: TAIL_RIBBON,
      colorOverLifetime: bandsAt([[0, '#ffffff', 0], [0.04, '#ffffff', 1], [0.62, '#d2c2b4', 1]]), sizeOverLifetime: TAIL, render: sprite('disc', 1),
    }),
    // Glints shed off the tail at three points along it; they go out one after another.
    ...glint('glint_a', 0.3, 1.28, 10),
    ...glint('glint_b', 0.5, 1.1, 40),
    ...glint('glint_c', 0.7, 0.96, 70),
    one({
      id: 'pop', lifetime: 0.24, size: 0.25, velocity: V, rotation: [0, 0],
      colorOverLifetime: bandsAt([[0, G[3], 1], [0.5, G[2], 1]]), sizeOverLifetime: POP, render: sprite('star', 1),
    }),
    // The head: warm cream, the brightest value of the effect.
    one({
      id: 'head', lifetime: FLIGHT, size: 0.115, velocity: V,
      colorOverLifetime: bandsAt([[0, G[4], 1], [0.82, G[3], 1]]), sizeOverLifetime: HEAD, render: sprite('disc', 1),
    }),
  ],
});
