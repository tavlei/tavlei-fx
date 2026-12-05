// environment_loop/steam_vent, toon (water; idle): a vent breathing a thin column of steam. A flickering jet of
// short streaks, narrow at the vent and widening upward, shoots out of a small hard ring at the vent mouth; flat lobed
// puffs pop out small, swell as they rise and shrink away on top: a blue shadow layer behind, near-white front
// lobes over it, flat bands with no fades, and a few droplets spitting up and falling back. The plume is full from
// the first frame, and every loop layer is a steady stream of short lives, so the loop has no seam. Numbers are art,
// tuned by eye on the factory renders; none is a target.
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
  mouth: bandsAt([[0, W[2], 1]]),
  jet_back: bandsAt([[0, W[2], 1]]),
  jet: bandsAt([[0, W[4], 1]]),
  first_back: bandsAt([[0, W[2], 1]]),
  first: bandsAt([[0, W[4], 1]]),
  shade: bandsAt([[0, W[2], 1]]),
  steam: bandsAt([[0, W[4], 1]]),
  last: bandsAt([[0, W[2], 1]]),
  last_hi: bandsAt([[0, W[4], 1]]),
  drops: bandsAt([[0, W[4], 1], [0.4, W[3], 1], [0.75, W[2], 1]]),
};

/** A puff: pops out of the vent small, swells as it rises, then shrinks away at the top (no fade to a grey haze). */
const PUFF_SIZE: [number, number][] = [[0, 0.25], [0.12, 0.7], [0.6, 1.1], [0.82, 1.15], [1, 0.3]];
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
  // A hard jet at the mouth: short stretched streaks shooting straight up, outline behind a white core.
  ...(['jet_back', 'jet'] as const).map((id, i): Emitter => ({
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
    lifetime: [0.14, 0.26], speed: 0, size: i === 0 ? [0.16, 0.26] : [0.08, 0.15], rate: 30,
    bursts: [{ time: 0, count: 3 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 2.2, 0], colorOverLifetime: [],
    // Narrow at the vent, widening as it rises into the puffs; lives and sizes vary, so the jet flickers.
    sizeOverLifetime: [[0, 0.5], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 + i },
  })),
  // Intro: the vent coughs a fast column (spread-out lives, so the first frame already shows a full plume) with a scale
  // pop, handing over to the steady column.
  puffs('first_back', 'intro', { bursts: [{ time: 0, count: 5 }], size: [0.4, 0.48], lifetime: [0.3, 0.8],
    velocity: [0, 1.5, 0], sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.3, 1], [0.8, 1.1], [1, 0.3]] }),
  puffs('first', 'intro', { bursts: [{ time: 0, count: 5 }], size: [0.3, 0.38], lifetime: [0.3, 0.8],
    velocity: [0, 1.5, 0], sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.3, 1], [0.8, 1.1], [1, 0.3]] }),
  // Loop: shadow lobes first (behind), pale lobes over them.
  puffs('shade', 'loop', { rate: 6, size: [0.34, 0.42], bursts: [{ time: 0, count: 2 }] }),
  puffs('steam', 'loop', { rate: 7, size: [0.26, 0.34], velocity: [0, 0.95, 0], bursts: [{ time: 0, count: 2 }] }),
  // Outro: a last, weaker sigh.
  puffs('last', 'outro', { bursts: [{ time: 0, count: 2 }, { time: 0.15, count: 1 }], size: [0.24, 0.3], lifetime: [0.5, 0.6] }),
  puffs('last_hi', 'outro', { bursts: [{ time: 0.02, count: 2 }], size: [0.18, 0.22], lifetime: [0.45, 0.55] }),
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
