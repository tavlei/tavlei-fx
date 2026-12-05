// impact/critical, toon: a critical hit (damage intensity). Bigger and harder than impact/spark: a six-ray flash burst
// with a charcoal outline pops past full size, comic speed lines shoot out radially, a fat ring snaps out with a thinner
// echo ring after it, heavy sparks fall and bounce, and a few four-point stars hang in the dissipation. Hit-stop and a
// short shake sell the weight. Neutral is mid greys banded on charcoal with white only in the small core; a warm gold accent on the secondary layers.
// Light-background read: every primary shape is alpha-blended with a darker outline band behind it; the only additive
// layer is a small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of neutral, dark to light. */
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
/** The one accent (toon.md: one dominant plus one accent, on secondary layers only): the taxonomy holy ramp's warm gold,
 * the usual "critical" signal. Speed lines, sparks and twinkles carry it; flash, core and rings stay neutral. A choice,
 * not a target. */
const GOLD: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, g: Palette): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
  echo: bandsAt([[0, p[1], 0.9], [0.5, p[0], 0.7]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.55, p[0], 0.7]]),
  ring_inline: bandsAt([[0, p[0], 1], [0.55, p[0], 0.7]]),
  ring: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 1]]),
  lines: bandsAt([[0, g[3], 1], [0.45, g[2], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
  core: bandsAt([[0, '#ffffff', 1], [0.35, p[2], 1]]),
  sparks: bandsAt([[0, g[4], 1], [0.35, g[2], 1], [0.7, g[1], 1]]),
  twinkles: bandsAt([[0, g[3], 1], [0.3, g[2], 1], [0.7, g[1], 1]]),
});

const BASE = look(NEUTRAL, GOLD);
const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  {
    // Low glow inside the hitbox: additive, one beat, never bigger than the flash.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.14, size: 1.5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Echo ring: a thinner, paler second ring that follows the main one out; dies after it.
    id: 'echo', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.26, size: 2.15, bursts: [{ time: 0.07, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.45], [0.3, 0.9], [1, 1.08]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Main ring, outline band first: fat, snaps out fast then slows.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.22, size: 2.04, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.92], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Inner outline: a smaller dark ring under the main one, so the ring has a dark edge on both sides.
    id: 'ring_inline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.22, size: 1.6, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.92], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.22, size: 1.86, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.92], [1, 1.15]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Comic speed lines: long tapered blades shot out radially in the first frames, gone before the ring.
    id: 'lines', phase: 'impact', anchor: 'target', ...once, maxParticles: 10,
    lifetime: [0.1, 0.14], speed: [9, 12], size: [0.12, 0.16], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Six-ray flash burst with a charcoal outline behind it: pops past full size, the brightest shape for ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 2.95, bursts: [{ time: 0, count: 1 }], rotation: 14,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 2.4, bursts: [{ time: 0, count: 1 }], rotation: 14,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: pure white only on these first frames (the flash beat), then near white.
    id: 'core', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.14, size: 0.5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.25], [0.5, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Heavy sparks: hard needles thrown out and up, falling and skipping off the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', ...once, maxParticles: 18,
    lifetime: [0.25, 0.4], speed: [3.8, 6], size: [0.06, 0.09], bursts: [{ time: 0, count: 12 }, { time: 0.04, count: 4 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 2.6, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.45, dampen: 0.4, lifetimeLoss: 0.3 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.055, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Four-point stars left hanging around the hit: pop, drift out and shrink away (the quiet tail).
    id: 'twinkles', phase: 'dissipation', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [0.3, 0.42], speed: [0.9, 1.4], size: [0.3, 0.42], bursts: [{ time: 0, count: 5 }], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.4, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'impact/critical',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 28, seconds: 0.12 }], hitstop: { seconds: 0.06 } },
});
