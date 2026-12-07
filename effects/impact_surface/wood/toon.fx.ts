// impact_surface/wood, toon (physical, neutral): a shot hitting a wooden floor. Impact: a pale six-ray crack burst pops
// over a dark outline for three frames and a flat sawdust ring snaps out low over the boards. Splinters: wide tapered
// slats in wood bands (pale cut face, red-brown body) are flung up and out, arc over and fall back, skid and bounce on the floor and
// shrink out. Chips: small crescent flakes tumble up (random spin per flake), fall and bounce. Sawdust: a low cluster of
// lobed, outlined puffs blooms, drifts up a little and shrinks away last. Decal: a dark round hole inside a lobed rim of
// torn fibres stays on the boards and fades in steps. Basic tier: small, quick, a few layers. Elevated rig view so the
// hole reads. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light; `neutral` is the tint fallback: a cool slate ramp, not grey. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash' | 'streak' | 'crescent';
const sprite = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const shard = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
/** Splinters skid: low bounce, high friction. */
const floor = { plane: 'ground' as const, bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.1 };

/** Wood tones for the debris of the physical look (dark grain, red-brown body, pale fresh-cut face); `neutral` keeps
 * its slate ramp. */
const WOOD: Palette = ['#2e1a0e', '#6a3c1c', '#a8652e', '#dca464', '#f6dcae'];
const look = (p: Palette, w: Palette = p): Record<string, Gradient> => ({
  hole_rim: bandsAt([[0, w[3], 1], [0.3, w[2], 1], [0.6, w[2], 0.6], [0.8, w[2], 0.25]]),
  hole: bandsAt([[0, w[0], 1], [0.5, w[1], 0.9], [0.7, w[1], 0.5], [0.85, w[1], 0.2]]),
  dust_ring_back: bandsAt([[0, w[1], 1], [0.45, w[1], 0.8], [0.7, w[1], 0.45], [0.85, w[1], 0.2]]),
  dust_ring: bandsAt([[0, w[3], 1], [0.3, w[2], 1], [0.6, w[2], 0.6], [0.8, w[2], 0.25]]),
  dust_back: bandsAt([[0, w[1], 1], [0.6, w[1], 0.85]]),
  dust: bandsAt([[0, w[4], 1], [0.2, w[3], 1], [0.6, w[2], 1]]),
  splinters: bandsAt([[0, w[3], 1], [0.3, w[2], 1], [0.7, w[1], 1]]),
  chips: bandsAt([[0, w[2], 1], [0.4, w[1], 1]]),
  crack_back: bandsAt([[0, p[0], 1]]),
  crack: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'physical' ? WOOD : p)]));
const BASE = ELEMENTS.physical!;

/** Splinter flight shared by the shard and its dark backing, so the pair stays together (same seed stream per id is not
 * shared, so the backing is a wider shard of its own; both are thrown the same way). */
const fling = {
  lifetime: [0.5, 0.7] as [number, number], speed: [2.2, 3.4] as [number, number], maxParticles: 10,
  bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere' as const, radius: 0.06 }, space: 'world' as const,
  velocity: [0, 3.8, 0] as [number, number, number], gravity: 9, collision: floor,
  sizeOverLifetime: [[0, 0.5], [0.08, 1.15], [0.2, 1], [0.75, 0.8], [1, 0]] as [number, number][],
};

const emitters: Emitter[] = [
  // Decal: a dark round hole inside a lobed rim of torn fibres; under everything, outlasting the rest.
  em({
    id: 'hole_rim', phase: 'impact', lifetime: 1.1, size: 1.5, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.06, 1.15], [0.14, 1], [0.8, 1], [1, 0.3]], render: flat('puff', -2),
  }),
  em({
    id: 'hole', phase: 'impact', lifetime: 1.0, size: 0.7, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.06, 1.15], [0.14, 1], [0.8, 1], [1, 0.25]], render: flat('disc', -1),
  }),
  // A flat sawdust ring snaps out low over the boards and thins away.
  em({
    id: 'dust_ring_back', phase: 'impact', lifetime: 0.42, size: 2.95,
    sizeOverLifetime: [[0, 0.2], [0.25, 0.8], [1, 1.1]], render: flat('ring_hard', -1),
  }),
  em({
    id: 'dust_ring', phase: 'impact', lifetime: 0.42, size: 2.75,
    sizeOverLifetime: [[0, 0.2], [0.25, 0.8], [1, 1.1]], render: flat('ring_hard', -1),
  }),
  // Sawdust: a low cluster of lobed puffs with a darker outline, drifting up a little; last to go.
  em({
    id: 'dust_back', phase: 'impact', lifetime: [0.7, 0.85], size: [0.95, 1.15], speed: [0.35, 0.7], maxParticles: 6,
    bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [0, 0.9, 0], gravity: 0.8,
    rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.65, 1], [1, 0]], render: sprite('puff', 0),
  }),
  em({
    id: 'dust', phase: 'impact', lifetime: [0.66, 0.8], size: [0.78, 0.95], speed: [0.35, 0.7], maxParticles: 6,
    bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [0, 0.9, 0], gravity: 0.8,
    rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.65, 1], [1, 0]], render: sprite('puff', 0),
  }),
  // Chips: small crescent flakes, each at its own spin, thrown up, falling and bouncing.
  em({
    id: 'chips', phase: 'impact', lifetime: [0.55, 0.75], size: [0.2, 0.28], speed: [1.4, 2.4], maxParticles: 8,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 3.0, 0], gravity: 9,
    rotation: [0, 360], collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.15 },
    sizeOverLifetime: [[0, 0.6], [0.1, 1.1], [0.75, 1], [1, 0]], render: sprite('crescent', 1),
  }),
  // Splinters: long tapered shards; the stretched quad follows the velocity, so they swing over as they arc and land.
  // Wider, shorter shards than a spark: slats of board.
  em({ id: 'splinters', phase: 'impact', size: [0.24, 0.3], ...fling, render: { ...shard(0.055), order: 1 } }),
  // Crack burst: a pale six-ray pop over a dark outline, three frames, the brightest and biggest moment.
  em({
    id: 'crack_back', phase: 'impact', lifetime: 0.13, size: 2.2, rotation: 20,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.2]], render: sprite('flash', 2),
  }),
  em({
    id: 'crack', phase: 'impact', lifetime: 0.12, size: 1.8, rotation: 20,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.2]], render: sprite('flash', 3),
  }),
];

export default defineEffect({
  id: 'impact_surface/wood',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.08 }] },
  rigView: 'elevated',
});
