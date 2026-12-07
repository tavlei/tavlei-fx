// impact/armored, toon: a basic hit on armour, a hard clank. On frame 1 a lobed dent flash splats on the contact on a
// dark band, and a beat later a near-white four-point glint on a charcoal outline skids off its rim up and to the
// right (the blow glancing off the plate); no ring, so nothing frames the star. A fan of fat streak sparks and a few
// chunky outlined metal chips kick up and droop, and four lobed outlined dust puffs roll off and shrink out last.
// Light-background read: dent and glint sit on dark outline bands, chips and puffs carry a baked dark rim; nothing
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

const POP: [number, number][] = [[0, 0.45], [0.2, 1.2], [0.5, 1], [1, 0.1]];
/** The glint skids off the contact up and to the right (the blow glancing off the plate), so it never sits centred
 * in the dent arc. Both glint layers share the same fixed velocity, so the outline stays exactly under the star. */
const SKID: [number, number, number] = [3.4, 2.2, 0];
const star = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime'>): Emitter =>
  em({ phase: 'impact', rotation: [12, 12], velocity: SKID, bursts: [{ time: 0.015, count: 1 }], sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 }, ...o });
/** The dent flash: a lobed splat (the puff mask) on a dark band, not a ring, so it never frames the glint. */
const DENT_ROT: [number, number] = [20, 20];
const DENT_SIZE: [number, number][] = [[0, 0.5], [0.2, 1.1], [0.45, 1], [1, 0.2]];
const CHIP = { file: 'textures/toon/metal_chip.png' } as const;
const PUFF = { file: 'textures/toon/frost_puff.png' } as const;

const build = (p: Palette): Emitter[] => [
  // Dust: four lobed puffs with a baked dark rim, rolling off the plate and shrinking out, last to go.
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.24, 0.3], size: [0.38, 0.48], maxParticles: 6,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'circle', radius: 0.14 }, space: 'world', speed: [0.4, 0.7], rotation: [0, 360],
    velocity: [0, 0.35, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[3], 0.9], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.45], [0.25, 1], [0.55, 0.9], [1, 0.15]],
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Dent: a fat crescent flash on a dark band, snapping out and shrinking away.
  em({
    id: 'dent_back', phase: 'impact', lifetime: 0.17, size: 1.08, rotation: DENT_ROT,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.85]]),
    sizeOverLifetime: DENT_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 0 },
  }),
  em({
    id: 'dent', phase: 'impact', lifetime: 0.16, size: 0.84, rotation: DENT_ROT,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.65, p[1], 1]]),
    sizeOverLifetime: DENT_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Sparks: a fan of fat streaks kicked up off the plate, drooping.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.18, 0.26], size: [0.15, 0.2], speed: [1.8, 2.8], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'circle', radius: 0.04 }, space: 'world', velocity: [0.6, 4.2, 0], gravity: 12,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.15]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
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
  star({ id: 'glint_back', lifetime: 0.15, size: 0.64, colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]) }),
  star({ id: 'glint', lifetime: 0.14, size: 0.5, colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]) }),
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
