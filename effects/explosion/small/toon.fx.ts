// explosion/small, toon: a grenade-sized blast on the ground (damage intensity). Anticipation: a hot pinpoint swells for
// a few frames. Impact: a banded disc flash pops, a lobed fireball bursts up in three flat bands (outer dark-red puffs,
// orange, a cream core that dies first, so the fireball cools from the inside out), a fat shock ring snaps out, sparks
// and dark debris chunks fly and bounce. Hold: the fireball rises and shrinks. Linger and dissipation: flat-banded dark
// smoke puffs climb out of it and outlive everything; a dark scorch stays on the ground. Physical swaps the fire ramp for
// the physical one (a dust blast) and the smoke for brown dust.
// Light-background read: the fireball and smoke are alpha-blended flat bands, outer bands the darkest; the only additive
// layer is a low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element. */
const RAMPS: Record<string, { p: Palette; smoke: readonly [string, string] }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#5e4c58', '#3a2e36'] },
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#7a6656', '#4a3e34'] },
  neutral: { p: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'], smoke: ['#5a5a62', '#38383e'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, smoke }: { p: Palette; smoke: readonly [string, string] }): Record<string, Gradient> => ({
  charge: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
  glow: [{ t: 0, color: p[3], a: 0.3 }, { t: 1, color: p[2], a: 0 }],
  scorch: bandsAt([[0, p[0], 0.85], [0.75, p[0], 0.5]]),
  smoke: bandsAt([[0, smoke[0], 0.95], [0.5, smoke[1], 0.85], [0.85, smoke[1], 0.45]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.55]]),
  ring: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.8]]),
  fireball: bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.75, p[0], 1]]),
  fire_mid: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
  fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flash_outline: bandsAt([[0, p[1], 1]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  debris: bandsAt([[0, p[0], 1], [0.85, p[0], 0.7]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter, so the order below is: scorch and smoke behind, the fireball from the outer band in, flash and sparks on top.
const emitters: Emitter[] = [
  {
    // Low glow over the blast, additive, smaller than the fireball.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 2.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], velocity: [0, 1.2, 0],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  {
    // Scorch decal: a dark spiky star flat on the ground, stays to the end.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.25, size: 1.7, bursts: [{ time: 0.02, count: 1 }], rotation: 20,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.06, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke: lobed flat-banded puffs, hidden inside the fireball at first, then climbing out of it; outlives the rest.
    id: 'smoke', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.95, 1.15], speed: [0.3, 0.6], size: [0.75, 1], bursts: [{ time: 0.06, count: 6 }, { time: 0.14, count: 3 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 1.3, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.2, 0.85], [0.7, 1.05], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Shock ring, outline band behind: fat, snaps out, gone before the fireball.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.25, size: 2.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.25, size: 2.24, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Fireball, outer band: big lobed puffs that pop past full size, rise, cool to dark red and shrink.
    id: 'fireball', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.5, 0.65], speed: [0.8, 1.3], size: [1.0, 1.25], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.9, 0], gravity: -0.5,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.45, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Middle band: smaller orange lobes inside the outer ones, die sooner.
    id: 'fire_mid', phase: 'impact', anchor: 'target', ...once, maxParticles: 10,
    lifetime: [0.36, 0.46], speed: [0.6, 1], size: [0.8, 0.95], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.9, 0], gravity: -0.5,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.45, 0.95], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: cream lobes, the brightest value, the first fire band to die.
    id: 'fire_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [0.22, 0.3], speed: [0.3, 0.6], size: [0.62, 0.75], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.5, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a banded disc with a darker rim, pure white for one or two frames only.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 1.9, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 1.65, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: hard needles thrown up and out, falling and skipping off the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', ...once, maxParticles: 16,
    lifetime: [0.35, 0.55], speed: [3, 4.5], size: [0.05, 0.07], bursts: [{ time: 0.01, count: 12 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.5, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.45, dampen: 0.4, lifetimeLoss: 0.3 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Debris: dark chunks tumbling out and bouncing on the ground.
    id: 'debris', phase: 'impact', anchor: 'target', ...once, maxParticles: 8,
    lifetime: [0.7, 0.9], speed: [1.8, 2.8], size: [0.1, 0.16], bursts: [{ time: 0.01, count: 7 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Anticipation: a hot pinpoint swells on the ground for a few frames.
    id: 'charge', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.1, size: 0.5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.8, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'explosion/small',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.25 },
    { name: 'hold', start: 0.25, end: 0.45 },
    { name: 'linger', start: 0.45, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 22, seconds: 0.2 }] },
});
