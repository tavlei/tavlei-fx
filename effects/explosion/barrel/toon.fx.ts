import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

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
// explosion/barrel, toon, fire: a barrel blows up. Anticipation: a small orange pulse and fizzing sparks. Impact: a two-frame
// flash, a lobed fireball in three bands (outer red, mid orange, inner yellow, cream core, the core dies first), a hard
// shock ring on the ground, streak sparks and dark chunks. Hold and linger: dark-red smoke puffs outlive the fireball,
// embers rise, a spiky scorch decal fades last. Elevated rig view.
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
/** Smoke: two flat dark, desaturated bands (not the fireball's red), so the outro stays below the primary. */
const SMOKE = ['#1f1a19', '#3d322f'] as const;

const build = (p: Palette): Emitter[] => [
  // Scorch decal: flat on the ground, fades slowly.
  em({
    id: 'scorch', phase: 'impact', lifetime: 1.7, size: 2.6, rotation: [0, 0],
    colorOverLifetime: bandsAt([[0, p[0], 0], [0.08, p[0], 0.45], [0.45, p[0], 0.25], [0.75, p[0], 0.08]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Anticipation.
  em({
    id: 'fuse', phase: 'anticipation', lifetime: 0.25, size: 0.8, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[1], 0.8], [0.4, p[2], 0.9], [0.8, p[3], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.5, 0.9], [0.7, 0.6], [1, 1.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fizz', phase: 'anticipation', lifetime: [0.12, 0.2], size: [0.07, 0.1], speed: [1, 2], maxParticles: 14,
    bursts: [{ time: 0, count: 5 }, { time: 0.1, count: 5 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', gravity: 3,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 0.6]]),
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Smoke: dark red, alpha, hue kept; starts hidden inside the fireball.
  em({
    id: 'smoke', phase: 'impact', lifetime: [1.1, 1.4], size: [1.3, 1.7], maxParticles: 8, speed: [0.2, 0.5], rotation: [0, 360],
    bursts: [{ time: 0.06, count: 5 }], shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, 1.1, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.5, SMOKE[1], 0.6], [0.8, SMOKE[1], 0.25]]),
    sizeOverLifetime: [[0, 0], [0.2, 0.5], [0.4, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'smoke_tail', phase: 'hold', lifetime: [0.9, 1.1], size: [1, 1.3], maxParticles: 4, speed: [0.1, 0.3], rotation: [0, 360],
    bursts: [{ time: 0.05, count: 2 }, { time: 0.25, count: 2 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 1.3, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[1], 0.55], [0.5, SMOKE[0], 0.4], [0.8, SMOKE[0], 0.16]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.4, size: 4,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.75], [0.75, p[1], 0.35]]),
    sizeOverLifetime: [[0, 0.1], [0.25, 0.75], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Fireball: four puffs, each smaller, shorter-lived, lighter and rising faster than the one behind it, so the bands
  // read as flat tongues; colours stay constant per band and the layer fades by alpha only.
  em({
    id: 'fire_outer', phase: 'impact', lifetime: 0.8, size: 2.1, rotation: [0, 360], maxParticles: 4,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 0.5, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.7, p[1], 0.8], [0.9, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.75], [1, 0.45]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fire_mid', phase: 'impact', lifetime: 0.6, size: 1.9, rotation: [0, 360], velocity: [0, 1, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.7, p[2], 0.8], [0.9, p[2], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.6], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fire_inner', phase: 'impact', lifetime: 0.42, size: 1.25, rotation: [0, 360], velocity: [0, 1.6, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.7, p[3], 0.8], [0.9, p[3], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.5], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fire_core', phase: 'impact', lifetime: 0.24, size: 0.7, rotation: [0, 360], velocity: [0, 2, 0], space: 'world',
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.7, p[4], 0.8], [0.9, p[4], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.5, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.14, size: 3.6,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 0.7], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.1, size: 2.8,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 0.9], [0.8, p[3], 0.4]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.3, 0.45], size: [0.1, 0.15], speed: [3, 5], maxParticles: 24,
    bursts: [{ time: 0, count: 16 }], shape: { type: 'cone', angle: 70, radius: 0.15 }, space: 'world', gravity: 5, velocity: [0, 1.5, 0], collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.8, p[2], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.5, 0.65], size: [0.14, 0.22], speed: [2.5, 4], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'cone', angle: 55, radius: 0.15 }, space: 'world', gravity: 6, velocity: [0, 1.5, 0], collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[0], 1], [0.85, p[0], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'embers', phase: 'hold', lifetime: [0.7, 1], size: [0.06, 0.1], speed: [0.2, 0.6], maxParticles: 16,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, 1.4, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'explosion/barrel',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.25 },
    { name: 'impact', start: 0.25, end: 0.5 },
    { name: 'hold', start: 0.5, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) } },
  emitters: build(FIRE),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.2, frequency: 22, seconds: 0.4 }], hitstop: { seconds: 0.07 } },
});
