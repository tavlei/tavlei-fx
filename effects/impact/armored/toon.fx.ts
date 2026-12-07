// impact/armored, toon: a basic hit on armour, a hard clank. On frame 1 a small dark-backed dent ring snaps out from
// the contact and a near-white four-point glint pops on a charcoal outline; a second, smaller glint turned 45 degrees
// twinkles where it was as it shrinks away (the metal catching the light). A short, narrow fan of streak sparks kicks up and
// droops, and two quiet dust puffs roll off. Low saturation: the warm ramp shows only in the sparks and the ring body.
// Light-background read: ring and glints sit on dark outline bands; nothing is additive.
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
const star = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime'>): Emitter =>
  em({ phase: 'impact', rotation: [0, 0], sizeOverLifetime: POP, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 }, ...o });
/** The twinkle comes as the glint shrinks away, turned 45 degrees, so the two never stack into a disc. */
const TWINKLE = { phase: 'dissipation' as const, bursts: [{ time: 0.02, count: 1 }], rotation: [45, 45] as [number, number] };

const build = (p: Palette): Emitter[] => [
  // Dust: two quiet puffs rolling off the plate, low and grey.
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.26, 0.32], size: [0.24, 0.3], maxParticles: 4,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 0.12 }, space: 'world', speed: [0.3, 0.5], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[1], 0.75], [0.5, p[1], 0.5], [0.8, p[0], 0.3]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1], [0.75, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Dent: a small hard ring on a dark band, snapping out and gone early.
  em({
    id: 'dent_back', phase: 'impact', lifetime: 0.16, size: 1.0,
    colorOverLifetime: bandsAt([[0, p[0], 0.95], [0.45, p[0], 0.7], [0.75, p[0], 0.35]]),
    sizeOverLifetime: [[0, 0.55], [0.22, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'dent', phase: 'impact', lifetime: 0.16, size: 0.92,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.45]]),
    sizeOverLifetime: [[0, 0.55], [0.22, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Sparks: a short narrow fan kicked up off the plate, drooping.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.18, 0.26], size: [0.1, 0.13], speed: [1.6, 2.6], maxParticles: 12,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'circle', radius: 0.04 }, space: 'world', velocity: [0, 4.4, 0], gravity: 12,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Glint: the brightest value, a near-white star on a charcoal outline, then a smaller turned twinkle on top.
  star({ id: 'glint_back', lifetime: 0.15, size: 0.86, colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]) }),
  star({ id: 'glint', lifetime: 0.14, size: 0.72, colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]) }),
  star({ id: 'twinkle_back', lifetime: 0.12, size: 0.46, ...TWINKLE, colorOverLifetime: bandsAt([[0, p[0], 1]]) }),
  star({ id: 'twinkle', lifetime: 0.11, size: 0.34, ...TWINKLE, colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]) }),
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
