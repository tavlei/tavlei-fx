// impact/armored, toon: a basic hit on armour, a hard clank. On frame 1 a hard angular four-point clank flash pops on
// the contact, white at its heart on a charcoal outline (the brightest value), holds for a few frames and shrinks out;
// big angular metal shards shatter out from under it. A fan of thick spark wedges and a few chunky outlined metal
// chips kick up and droop, and four grey-brown lobed dust puffs roll off and shrink out last.
// Light-background read: the clank flash sits on dark outline bands, chips and puffs carry a baked dark rim; nothing
// is additive.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** The clank: snaps past full size, holds hard for a few frames, then shrinks out. */
const CLANK: [number, number][] = [[0, 0.5], [0.15, 1.2], [0.3, 1], [0.6, 1], [1, 0.1]];
const star = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime'>): Emitter =>
  em({ phase: 'impact', rotation: [12, 12], sizeOverLifetime: CLANK, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 }, ...o });
/** Dust: a mid grey-brown, low saturation, darker than every hot layer. */
const DUST = ['#8a7d72', '#6a5f57'] as const;
const CHIP = { file: 'textures/toon/metal_chip.png' } as const;
const PUFF = { file: 'textures/toon/frost_puff.png' } as const;

const build = (p: Palette): Emitter[] => [
  // Dust: four lobed puffs with a baked dark rim, rolling off the plate and shrinking out, last to go.
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.24, 0.3], size: [0.38, 0.48], maxParticles: 6,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'circle', radius: 0.14 }, space: 'world', speed: [0.4, 0.7], rotation: [0, 360],
    velocity: [0, 0.35, 0],
    colorOverLifetime: bandsAt([[0, DUST[0], 1], [0.5, DUST[1], 1]]),
    sizeOverLifetime: [[0, 0.45], [0.25, 1], [0.55, 0.9], [1, 0.15]],
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Shards: big angular metal flakes shattering out of the contact for a few frames (the clank), under the core.
  em({
    id: 'shards', phase: 'impact', lifetime: [0.13, 0.16], size: [0.36, 0.44], speed: [4.2, 5.2], maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'circle', radius: 0.08 }, space: 'world', rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.6, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: CHIP, blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Sparks: a fan of fat streaks kicked up off the plate, drooping.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.16, 0.22], size: [0.28, 0.34], speed: [1.8, 2.8], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'circle', radius: 0.04 }, space: 'world', velocity: [0.6, 4.2, 0], gravity: 12,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.45]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Chips: chunky outlined metal flakes knocked off, tumbling and falling.
  em({
    id: 'chips', phase: 'impact', lifetime: [0.26, 0.32], size: [0.2, 0.26], speed: [1.6, 2.4], maxParticles: 8,
    bursts: [{ time: 0.01, count: 5 }], shape: { type: 'circle', radius: 0.06 }, space: 'world', velocity: [-0.4, 2.6, 0], gravity: 11,
    rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.1], [0.55, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: CHIP, blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Glint: the brightest value, a near-white star on a charcoal outline, skidding off the contact.
  star({ id: 'glint_back', lifetime: 0.17, size: 1.25, colorOverLifetime: bandsAt([[0, p[0], 1]]) }),
  star({ id: 'glint', lifetime: 0.16, size: 1.0, colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.75, p[3], 1]]) }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/armored',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'dissipation', start: 0.08, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads(PHYSICAL) } },
  emitters: build(PHYSICAL),
  feel: { hitstop: { seconds: 0.04 } },
});
