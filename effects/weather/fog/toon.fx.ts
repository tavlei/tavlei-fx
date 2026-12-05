// weather/fog, toon (neutral; idle): low fog rolling over the ground, a mood loop that keeps the middle of the view
// clear. Four banks of flat lobed puffs (puff quads tipped back 40-50 degrees, so each reads as a low wide roll) lie
// on the ground and drift sideways, each one value step lighter, lower and faster than the one behind: an outline
// bank in dark slate, a back bank in mid slate, a mid bank, a front bank in light slate. The top of the fog is a stack
// of hard lobed edges, dark over light, so it reads on dark and light ground alike. Each puff pops up past full size,
// holds and sinks back, so the lobes keep changing. A secondary layer of small dark curling wisps rolls along the bank
// faster than it, and small dew glints wink on the front bank (the only near-white, the rarest value). Faint cool slate in
// hard value bands; nothing smooth. Idle: low, calm and slow.
// Intro: the banks pop up. Loop: steady rates, every particle alike in colour and size curve, so the loop has no seam.
// Outro: nothing new rises; the banks sink away.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Neutral as a faint cool slate (orchestrator ruling, b018 round 2), dark to light: outline, mid, a step between
 * mid and light (judgment), light, core. Near-white only in the small dew glints. */
const N = ['#222a36', '#5f6b7d', '#828d9e', '#a6b0c0', '#f2f6fb'] as const;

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

/** The fog lies on the ground (world y = 0, the rig's ground plane): puffs are born anywhere in a disc facing the view
 * (hidden, size 0), drop onto the ground under strong gravity and stop there (collision: no bounce, no damping, so the
 * wind drift keeps them rolling sideways), then pop up, hold and sink. So the banks sit in the lower part of the view
 * and the middle stays clear. */
const disc = (radius: number) => ({ type: 'circle' as const, radius });
const LAND = { gravity: 120, collision: { plane: 'ground' as const, bounce: 0, dampen: 0, lifetimeLoss: 0 } };
/** Hidden while it falls (the first 7% of life), pops up past full size, holds, sinks into the ground (early enough that the outro visibly settles). */
const PUFF: Curve = [[0, 0], [0.07, 0], [0.13, 1.1], [0.2, 1], [0.66, 1], [0.8, 0.7], [1, 0]];

/** A fog bank of lobed puffs: an intro copy (bursts in) and a loop copy (steady rate, a whole number per period). */
const bank = (id: string, o: { spread: number; lay: number; size: [number, number]; color: string; drift: number; rate: number; count: number; max: number; life: [number, number] }): Emitter[] => {
  const base = {
    anchor: 'source' as const, space: 'world' as const, shape: disc(o.spread), speed: 0, ...LAND,
    size: o.size, velocity: [o.drift, 0, 0] as [number, number, number], sizeOverLifetime: PUFF,
    colorOverLifetime: bandsAt([[0, o.color, 1]]), lifetime: o.life, rotation3d: [[o.lay, o.lay], [0, 0], [0, 360]] as [[number, number], [number, number], [number, number]],
    render: { mode: 'mesh' as const, mesh: { procedural: 'quad' as const }, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
  };
  return [
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, rate: 0, bursts: [{ time: 0, count: o.count }], maxParticles: o.count, lifetime: [o.life[0] * 0.8, o.life[1] * 0.8] as [number, number] },
    { ...base, id, phase: 'loop', loop: true, rate: o.rate, bursts: [], maxParticles: o.max },
  ];
};

// Draw order (one order, back to front): the banks from the back (tall, outline slate) to the front (low, light
// slate), curling wisps, dew glints on top. Each bank one value step lighter, lower and faster than the one behind.
const emitters: Emitter[] = [
  ...bank('bank_outline', { spread: 1.0, lay: 40, size: [1.25, 1.4], color: N[0], drift: 0.06, rate: 4.5, count: 11, max: 18, life: [2.8, 3.2] }),
  ...bank('bank_back', { spread: 1.15, lay: 42, size: [1.0, 1.12], color: N[1], drift: 0.09, rate: 5, count: 12, max: 20, life: [2.6, 3.0] }),
  ...bank('bank_mid', { spread: 1.3, lay: 46, size: [0.72, 0.84], color: N[2], drift: 0.12, rate: 5.5, count: 12, max: 20, life: [2.4, 2.8] }),
  ...bank('bank_front', { spread: 1.4, lay: 50, size: [0.48, 0.56], color: N[3], drift: 0.15, rate: 5, count: 10, max: 18, life: [2.2, 2.6] }),
  {
    // Secondary layer: curling wisps (crescents tumbling on noise) that land like the puffs and roll along the bank
    // faster than it, drawn over the front bank as dark curls; they stay inside the fog, so the middle stays clear.
    id: 'wisps', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 4, bursts: [{ time: 0, count: 5 }], maxParticles: 10,
    lifetime: [1.8, 2.2], speed: 0, size: [0.2, 0.26], shape: disc(1.25), ...LAND, velocity: [0.3, 0, 0], rotation: [0, 360],
    noise: { strength: 0.3, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    sizeOverLifetime: PUFF,
    colorOverLifetime: bandsAt([[0, N[1], 1], [0.6, N[0], 1]]),
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Dew glints on the front bank: small white stars that wink once, the brightest and rarest value.
    id: 'glints', phase: 'loop', anchor: 'source', space: 'world', loop: true, rate: 2.5, bursts: [], maxParticles: 4,
    lifetime: [0.7, 0.8], speed: 0, size: [0.1, 0.13], shape: disc(1.5), ...LAND, rotation: [-15, 15],
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.6, 1.25], [0.7, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.4, N[3], 1], [0.75, N[2], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'weather/fog',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
