import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  crystal: ['#3a1620', '#c2561e', '#f0a030', '#fbd98a', '#fff6e0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Low-saturation tiers: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;

/** Height (m) of the small object that shatters; stretched sprites with a tiny downward drift have their head at the
 * particle (the ground) and their tail above it, so a sprite of size h stands on the ground, centred at h / 2. */
const H = 1.1;
const standing = { mode: 'stretched' as const, stretch: 0.01 };
const DOWN: [number, number, number] = [0, -0.01, 0];

/** Shard mesh: a three-sided pyramid (angular ice chip), 1 m long at size 1. */
const SHARD = { procedural: 'cone' as const, radiusBottom: 0.45, radiusTop: 0, height: 1, segments: 3 };
/** Greys of linear luma k/4: with the `shard` material (ramp on luma, element gradient) grey k picks ramp stop k. */
const G = ['#000000', '#898989', '#bcbcbc', '#e1e1e1', '#ffffff'] as const;

// death/shatter, toon: a small thing freezes and shatters. Anticipation: its silhouette is frosted over (a pale disc
// with a concentric dark outline ring), squashes and swells. Impact: a one-frame star flash on a dark backing star and
// the shell is gone and a hard ring bursts out; angular ice shards of varied size (a few big) and slivers burst up and out, fall with gravity,
// bounce and shrink out in steps; a low mist of flat opaque puffs sits on the ground and steps down in size. Basic
// tier: small, low saturation, simple shapes. Leaves nothing behind. Side rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'frost', phase: 'anticipation', lifetime: 0.2, size: H, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.4, p[2], 1]]),
    sizeOverLifetime: [[0, 0.9], [0.5, 1], [0.75, 0.94], [1, 1.04]],
    render: { ...standing, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'frost_line', phase: 'anticipation', lifetime: 0.2, size: H, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.4, p[0], 1]]),
    sizeOverLifetime: [[0, 0.9], [0.5, 1], [0.75, 0.94], [1, 1.04]],
    render: { ...standing, texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.08, size: H * 1.45, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[0], 1]]),
    sizeOverLifetime: [[0, 0.9], [1, 1]],
    render: { ...standing, texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.08, size: H * 1.25, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    sizeOverLifetime: [[0, 0.9], [1, 1]],
    render: { ...standing, texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Mist: flat opaque puffs (overlaps do not stack darker), one fill per band, stepping down in size to nothing.
  em({
    id: 'mist', phase: 'impact', lifetime: [0.68, 0.74], size: [0.38, 0.46], speed: [0.4, 0.7], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 4 }], shape: { type: 'circle', radius: 0.35 }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
    sizeOverLifetime: [[0, 0.7], [0.15, 1.1], [0.6, 1.15], [0.61, 0.8], [0.8, 0.8], [0.81, 0.45], [1, 0.45]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // Shards: angular three-sided ice chips, varied sizes with a few big ones, flung up and out, falling with gravity,
  // bouncing on the ground and shrinking out in steps.
  em({
    id: 'shards', phase: 'impact', lifetime: [0.6, 0.72], size: [0.22, 0.4], speed: [3.4, 4.2], maxParticles: 10,
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 2.6, 0], gravity: 14,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.85, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, G[2], 1], [0.45, G[1], 1], [0.75, G[1], 0.6]]),
    sizeOverLifetime: [[0, 1.2], [0.15, 1.35], [0.25, 1], [0.7, 1], [0.71, 0.6], [0.85, 0.6], [0.86, 0.3], [1, 0.3]],
    render: { mode: 'mesh', mesh: SHARD, texture: 'disc', blend: 'alpha', intensity: 1, material: 'shard', cull: 'none' },
  }),
  em({
    id: 'chips', phase: 'impact', lifetime: [0.45, 0.6], size: [0.09, 0.16], speed: [3.6, 4.6], maxParticles: 16,
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0, 2.6, 0], gravity: 14,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.85, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, G[2], 1], [0.35, G[1], 1], [0.7, G[1], 0.6]]),
    sizeOverLifetime: [[0, 1.2], [0.1, 1], [0.65, 1], [0.66, 0.5], [1, 0.5]],
    render: { mode: 'mesh', mesh: SHARD, texture: 'disc', blend: 'alpha', intensity: 1, material: 'shard', cull: 'none' },
  }),
  em({
    id: 'slivers', phase: 'impact', lifetime: [0.2, 0.3], size: [0.08, 0.11], speed: [3, 4], maxParticles: 12,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0, 2, 0], gravity: 9,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.5], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Break ring: a hard ring bursts out from the orb's full size on the shatter frame, steps down in value and is gone.
  em({
    id: 'break_ring', phase: 'impact', lifetime: 0.22, size: H * 1.45, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 0.85]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1], [0.75, 1.2], [0.76, 1.3], [1, 1.35]],
    render: { ...standing, texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
/** Basic tier: the element ramp muted 30 % toward grey. */
const tier = (p: Palette): Palette => muted(p, 0.3);

export default defineEffect({
  id: 'death/shatter',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.34 },
    { name: 'dissipation', start: 0.34, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(tier(p)) }])),
  materials: { shard: { nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] } },
  emitters: build(tier(RAMPS.ice!)),
});
