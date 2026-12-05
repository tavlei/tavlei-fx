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

// death/shatter, toon: a small thing freezes and shatters. Anticipation: its silhouette is frosted over (a pale disc
// with a dark outline ring), squashes and swells. Impact: a two-frame star flash and the shell is gone; faceted shards
// and slivers burst up and out, fall, bounce once and wink out; a low mist puff sits on the ground and thins. Basic tier:
// small, low saturation, simple shapes. Leaves nothing behind. Side rig view.
const build = (p: Palette): Emitter[] => [
  em({
    id: 'frost_back', phase: 'anticipation', lifetime: 0.2, size: H * 1.1, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[0], 0.6], [0.4, p[0], 0.9]]),
    sizeOverLifetime: [[0, 0.9], [0.5, 1], [0.75, 0.94], [1, 1.04]],
    render: { ...standing, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'frost', phase: 'anticipation', lifetime: 0.2, size: H, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[1], 0.85], [0.4, p[2], 0.95]]),
    sizeOverLifetime: [[0, 0.9], [0.5, 1], [0.75, 0.94], [1, 1.04]],
    render: { ...standing, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: H * 1.3, velocity: DOWN, speed: 0,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.85], [0.8, p[2], 0.4]]),
    sizeOverLifetime: [[0, 0.8], [0.4, 1.05], [1, 1]],
    render: { ...standing, texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'mist', phase: 'impact', lifetime: [0.5, 0.65], size: [0.35, 0.45], speed: [0.3, 0.6], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.35, 0],
    colorOverLifetime: bandsAt([[0, p[2], 0.5], [0.4, p[1], 0.35], [0.75, p[1], 0.12]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'shards', phase: 'impact', lifetime: [0.55, 0.75], size: [0.15, 0.22], speed: [1, 2], maxParticles: 20, rotation: [0, 360],
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 3.4, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.3, lifetimeLoss: 0.3 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1], [0.85, p[2], 0.4]]),
    sizeOverLifetime: [[0, 1.2], [0.15, 1], [0.8, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'slivers', phase: 'impact', lifetime: [0.35, 0.5], size: [0.08, 0.11], speed: [2, 3.2], maxParticles: 12,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 2, 0], gravity: 9,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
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
  emitters: build(tier(RAMPS.ice!)),
});
