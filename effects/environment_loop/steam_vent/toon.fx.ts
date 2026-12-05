// environment_loop/steam_vent, toon (water; idle): a vent breathing a thin column of steam. Flat lobed puffs pop out
// of the vent small, swell as they rise and thin out on top: a blue shadow layer behind, pale front lobes over it (the
// two-tone gives the toon shading and keeps the silhouette on light backgrounds), a few droplets spitting up and
// falling back, and a small hard ring at the vent mouth. Every loop layer is a steady stream of short
// lives, so the loop has no seam. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const W: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.4;
const LOOP_END = 3.6;
const END = 4.3;

const gradients: Record<string, Gradient> = {
  mouth: bandsAt([[0, W[1], 0.9], [0.6, W[2], 0.7]]),
  first_back: bandsAt([[0, W[2], 0.9], [0.5, W[2], 0.7], [0.8, W[2], 0.4]]),
  first: bandsAt([[0, W[4], 1], [0.5, W[3], 0.75], [0.8, W[3], 0.35]]),
  shade: bandsAt([[0, W[2], 0.9], [0.45, W[2], 0.7], [0.75, W[2], 0.4]]),
  steam: bandsAt([[0, W[4], 0.95], [0.45, W[3], 0.75], [0.75, W[3], 0.35]]),
  last: bandsAt([[0, W[2], 0.8], [0.5, W[2], 0.55], [0.8, W[2], 0.3]]),
  drops: bandsAt([[0, W[4], 1], [0.4, W[3], 1], [0.75, W[2], 1]]),
};

/** A puff: pops out of the vent small, swells as it rises. */
const PUFF_SIZE: [number, number][] = [[0, 0.25], [0.12, 0.7], [0.6, 1.1], [1, 1.35]];
const puffs = (id: string, phase: 'intro' | 'loop' | 'outro', o: Partial<Emitter>): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 24,
  lifetime: [1.0, 1.2], speed: [0.05, 0.2], size: [0.3, 0.4], rate: 0, bursts: [],
  shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.9, 0], rotation: [0, 360],
  noise: { strength: 0.15, frequency: 0.8, scrollSpeed: 0.5, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF_SIZE,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  ...o,
});

const emitters: Emitter[] = [
  {
    // Vent mouth: a small flat ring, renewed steadily so it never blinks.
    id: 'mouth', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
    lifetime: 0.6, speed: 0, size: 0.42, rate: 2.5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.9]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // Intro: the vent coughs one bigger puff with a scale pop.
  puffs('first_back', 'intro', { bursts: [{ time: 0.02, count: 3 }], size: [0.42, 0.5], lifetime: [0.9, 1.0], speed: [0.3, 0.5],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.3, 1], [1, 1.2]] }),
  puffs('first', 'intro', { bursts: [{ time: 0.04, count: 3 }], size: [0.34, 0.42], lifetime: [0.85, 0.95], speed: [0.3, 0.5],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.3, 1], [1, 1.2]] }),
  // Loop: shadow lobes first (behind), pale lobes over them.
  puffs('shade', 'loop', { rate: 6, size: [0.34, 0.42], bursts: [{ time: 0, count: 2 }] }),
  puffs('steam', 'loop', { rate: 7, size: [0.26, 0.34], velocity: [0, 0.95, 0], bursts: [{ time: 0, count: 2 }] }),
  // Outro: a last, weaker sigh.
  puffs('last', 'outro', { bursts: [{ time: 0, count: 2 }, { time: 0.15, count: 1 }], size: [0.24, 0.3], lifetime: [0.5, 0.6] }),
  {
    // Droplets: a few spit up and fall back.
    id: 'drops', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.5, 0.7], speed: [0.4, 0.8], size: [0.045, 0.06], rate: 4, bursts: [],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 1.8, 0], gravity: 6,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'environment_loop/steam_vent',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradients[e.id]! })),
});
