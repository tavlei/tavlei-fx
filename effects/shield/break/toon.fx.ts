import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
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

/** Bubble radius (m) around the shielded unit (the effect's target, at chest height); ring_hard's outer edge sits at
 * 0.9 of the half size. */
const R = 0.85;
const ringSize = (r: number) => (2 * r) / 0.9;
/** Shard mesh: a three-sided pyramid (angular chip), 1 m long at size 1. */
const SHARD = { procedural: 'cone' as const, radiusBottom: 0.42, radiusTop: 0, height: 1, segments: 3 };
/** Greys of linear luma k/4: with the `shard` material (ramp on luma, element gradient) grey k picks ramp stop k. */
const G = ['#000000', '#898989', '#bcbcbc', '#e1e1e1', '#ffffff'] as const;

// shield/break, toon: a unit's bubble shield shatters. It plays from the breaker (source) to the shielded unit
// (target); the crack flash is aimed at the breaker. Anticipation: the bubble shows (faint fill, dark outline ring,
// light rim), squashes under the blow and a star of cracks flashes across it. Impact: the rim is gone and the crack star
// bursts open for 1-2 frames; angular shell shards of varied size and slivers burst out radially, fall, land and shrink out in steps.
// Dissipation: a few motes drift down and wink out. No light (it smudged the ground). Defensive tier: low saturation (muted ramp), medium size. Side rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'fill', phase: 'anticipation', lifetime: 0.24, size: ringSize(R) * 0.95,
    colorOverLifetime: bandsAt([[0, p[2], 0.6], [0.5, p[2], 0.65], [0.8, p[1], 0.55]]),
    sizeOverLifetime: [[0, 1], [0.4, 1], [0.41, 0.93], [0.7, 0.93], [0.71, 0.86], [1, 0.86]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rim_back', phase: 'anticipation', lifetime: 0.24, size: ringSize(R) * 1.08,
    colorOverLifetime: bandsAt([[0, p[0], 0.8], [0.6, p[0], 0.9]]),
    sizeOverLifetime: [[0, 1], [0.4, 1], [0.41, 0.93], [0.7, 0.93], [0.71, 0.86], [1, 0.86]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rim', phase: 'anticipation', lifetime: 0.24, size: ringSize(R),
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.4, 1], [0.41, 0.93], [0.7, 0.93], [0.71, 0.86], [1, 0.86]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'cracks', phase: 'anticipation', lifetime: 0.14, size: ringSize(R) * 0.9, rotation: [0, 60], aim: true,
    bursts: [{ time: 0.1, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.04]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Impact: the rim is gone; the crack star bursts open past the shell in one or two frames (light burst on a dark
  // backing burst, so it reads on light ground too).
  em({
    id: 'burst_back', phase: 'impact', lifetime: 0.1, size: ringSize(R) * 1.15, rotation: [0, 60], aim: true,
    colorOverLifetime: bandsAt([[0, p[0], 0.95], [0.6, p[0], 0.6]]),
    sizeOverLifetime: [[0, 0.9], [0.5, 1.1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'burst', phase: 'impact', lifetime: 0.1, size: ringSize(R), rotation: [0, 60], aim: true,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 0.85]]),
    sizeOverLifetime: [[0, 0.9], [0.5, 1.1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Shell shards: angular three-sided chips cut from the shell, varied sizes, bursting out from its surface, then
  // falling, landing and shrinking out in steps.
  em({
    id: 'shards', phase: 'impact', lifetime: [0.62, 0.78], size: [0.26, 0.46], speed: [2.2, 2.8], maxParticles: 12,
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: R * 0.6 }, space: 'world', velocity: [-1.5, 1.2, 0], gravity: 11,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, G[3], 1], [0.1, G[2], 1], [0.45, G[1], 1], [0.75, G[1], 0.6]]),
    sizeOverLifetime: [[0, 1.25], [0.08, 1], [0.7, 1], [0.71, 0.65], [0.84, 0.65], [0.85, 0.3], [1, 0.3]],
    render: { mode: 'mesh', mesh: SHARD, texture: 'disc', blend: 'alpha', intensity: 1, material: 'shard', cull: 'none' },
  }),
  em({
    id: 'chips', phase: 'impact', lifetime: [0.5, 0.65], size: [0.12, 0.2], speed: [2.2, 2.8], maxParticles: 16,
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: R * 0.6 }, space: 'world', velocity: [-1.5, 1.0, 0], gravity: 11,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, G[2], 1], [0.4, G[1], 1], [0.7, G[1], 0.6]]),
    sizeOverLifetime: [[0, 1.2], [0.1, 1], [0.65, 1], [0.66, 0.5], [1, 0.5]],
    render: { mode: 'mesh', mesh: SHARD, texture: 'disc', blend: 'alpha', intensity: 1, material: 'shard', cull: 'none' },
  }),
  em({
    id: 'slivers', phase: 'impact', lifetime: [0.18, 0.26], size: [0.07, 0.1], speed: [2.2, 3], maxParticles: 16,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: R * 0.85 }, space: 'world', gravity: 4,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.5], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes', phase: 'dissipation', lifetime: [0.4, 0.6], size: [0.08, 0.12], speed: [0.1, 0.3], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: R }, space: 'world', velocity: [0, -0.5, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 0.8], [0.8, p[2], 0.3]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
/** Defensive tier: the element ramp muted 35 % toward grey. */
const tier = (p: Palette): Palette => muted(p, 0.35);

export default defineEffect({
  id: 'shield/break',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.24 },
    { name: 'impact', start: 0.24, end: 0.4 },
    { name: 'dissipation', start: 0.4, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(tier(p)) }])),
  emitters: build(tier(RAMPS.arcane!)),
  materials: { shard: { nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] } },
});
