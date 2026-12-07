// environment_loop/chimney_smoke, toon (neutral; idle): a thin column of smoke out of a chimney top, bending with the
// wind. Small lobed puffs pop out of the chimney mouth with a scale pop, swell as they rise and drift downwind (a
// steady sideways drift while the rise slows, so the column bends over), then shrink away at the top. Two flat value
// layers: a darker, larger back lobe behind a lighter front lobe that is lightest at the mouth and steps darker as it
// rises (the brightest value sits at the source). Now and then the chimney puffs a small hard smoke ring that rises
// a little faster. Intro: the chimney coughs a first puff past full size; outro: the stream stops and the last puffs
// shrink away. Every loop layer is a steady stream of short lives, so the loop has no seam. Numbers are art, tuned by
// eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.5;
const LOOP_END = 5.0;
const END = 6.2;

const gradients: Record<string, Gradient> = {
  first_back: bandsAt([[0, N[1], 1]]),
  first: bandsAt([[0, N[4], 1], [0.3, N[3], 1]]),
  shade: bandsAt([[0, N[1], 1], [0.6, N[0], 0.9]]),
  smoke: bandsAt([[0, N[3], 1], [0.35, N[2], 1], [0.75, N[1], 1]]),
  rings: bandsAt([[0, N[3], 1], [0.5, N[2], 1]]),
  last_back: bandsAt([[0, N[1], 1]]),
  last: bandsAt([[0, N[2], 1]]),
};

/** Wind: a steady sideways drift; the lift slows the rise (gravity > 0), so the path bends over downwind. */
const WIND: [number, number, number] = [0.55, 1.3, 0];
const BEND = 0.72;
/** A puff: pops out small past its size, swells as it rises, then shrinks away at the top (no fade to a haze). */
const PUFF: [number, number][] = [[0, 0.2], [0.06, 0.75], [0.12, 0.6], [0.6, 1.1], [0.85, 1.15], [1, 0]];

const puffs = (id: string, phase: 'intro' | 'loop' | 'outro', o: Partial<Emitter>): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 24,
  lifetime: [1.7, 2.0], speed: [0, 0.06], size: [0.3, 0.36], rate: 0, bursts: [],
  shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: WIND, gravity: BEND, rotation: [0, 360],
  noise: { strength: 0.08, frequency: 0.7, scrollSpeed: 0.4, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  ...o,
});

const emitters: Emitter[] = [
  // Intro: the chimney coughs a first puff past full size, dark rim behind a near-white lobe.
  puffs('first_back', 'intro', {
    bursts: [{ time: 0, count: 1 }], size: 0.5, lifetime: 1.4, rotation: [20, 20], noise: undefined,
    sizeOverLifetime: [[0, 0.2], [0.08, 1.2], [0.18, 0.9], [0.8, 1], [1, 0]],
  }),
  puffs('first', 'intro', {
    bursts: [{ time: 0, count: 1 }], size: 0.4, lifetime: 1.4, rotation: [20, 20], noise: undefined,
    sizeOverLifetime: [[0, 0.2], [0.08, 1.2], [0.18, 0.9], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Intro: the stream starts right away (same as the loop), so the column grows up out of the chimney.
  puffs('shade_in', 'intro', { rate: 6, size: [0.38, 0.44] }),
  puffs('smoke_in', 'intro', { rate: 7, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 } }),
  // Loop: shadow lobes behind, light lobes over them.
  puffs('shade', 'loop', { rate: 6, size: [0.38, 0.44], bursts: [{ time: 0, count: 1 }] }),
  puffs('smoke', 'loop', { rate: 7, bursts: [{ time: 0, count: 1 }], render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 } }),
  {
    // Now and then a small hard smoke ring puffs out and rises a little faster than the column.
    id: 'rings', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: [1.1, 1.3], speed: 0, size: [0.24, 0.28], rate: 0.8, bursts: [],
    shape: { type: 'point' }, space: 'world', velocity: [0.5, 1.5, 0], gravity: 0.7,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.1, 1.2], [0.2, 1], [0.8, 1.4], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 2 },
  },
  // Outro: the stream stops; a last weak puff leaves the mouth.
  puffs('last_back', 'outro', { bursts: [{ time: 0.1, count: 1 }], size: 0.32, lifetime: 0.9 }),
  puffs('last', 'outro', { bursts: [{ time: 0.1, count: 1 }], size: 0.24, lifetime: 0.9, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 } }),
];

const grads: Record<string, Gradient> = Object.fromEntries(emitters.map((e) => [e.id, gradients[e.id.replace(/_in$/, '')]!]));

export default defineEffect({
  id: 'environment_loop/chimney_smoke',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grads[e.id]! })),
});
