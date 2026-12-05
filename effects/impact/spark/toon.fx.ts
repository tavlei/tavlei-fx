// impact/spark, toon: a small, quick hit spark (basic intensity, so rapid hits do not pile up). A banded star flash pops
// past full size and snaps away in ~3 frames; a thin hard ring snaps out behind it; 6-8 stretched hard sparks shoot out
// and fall; for physical a few dark grit chips tumble down and two small lobed dust puffs linger lowest of all.
// Light-background read: every primary shape is alpha-blended and has a dark outline band behind it (the darkest ramp
// stops), so the silhouette stays on white; the only additive layer is a tiny low glow.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter's colour from one ramp. `warm` sparks: physical sparks run hot (cream → amber), neutral stay grey-white. */
const look = (p: Palette, dust: boolean): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[3], a: 0.35 }, { t: 1, color: p[2], a: 0 }],
  dust: dust ? bandsAt([[0, p[1], 0.7], [0.55, p[0], 0.5], [0.85, p[0], 0.25]]) : bandsAt([[0, p[1], 0]]),
  chips: dust ? bandsAt([[0, p[0], 1], [0.8, p[0], 0.6]]) : bandsAt([[0, p[0], 0]]),
  ring_outline: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.55]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.8]]),
  flash_outline: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]),
  flash: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  core: bandsAt([[0, p[4], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  twinkles: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 0.8]]),
});

const ELEMENTS: Record<string, Record<string, Gradient>> = {
  physical: look(PHYSICAL, true),
  neutral: look(NEUTRAL, false),
};

const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  {
    // Low warm glow behind the hit: small (inside the hitbox), additive, one quick beat.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.14, size: 1.3, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.8 },
  },
  {
    // Dust (physical only): two or three small lobed puffs that open after the flash and outlive everything.
    id: 'dust', phase: 'impact', anchor: 'target', ...once, maxParticles: 4,
    lifetime: [0.36, 0.44], speed: [0.4, 0.7], size: [0.38, 0.48], bursts: [{ time: 0.03, count: 3 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', rotation: [0, 360], velocity: [0, 0.35, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Grit (physical only): small dark chips knocked loose, tumbling down under gravity.
    id: 'chips', phase: 'impact', anchor: 'target', ...once, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [2.2, 3.2], size: [0.09, 0.13], bursts: [{ time: 0.01, count: 4 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: [],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Thin ring, outline band first: snaps out behind the flash and is gone second.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.2, size: 1.66, bursts: [{ time: 0.015, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.95], [1, 1.25]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.2, size: 1.56, bursts: [{ time: 0.015, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.95], [1, 1.25]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Star flash, outline band: a slightly bigger dark star behind the bright one.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.1, size: 1.42, bursts: [{ time: 0, count: 1 }], rotation: 12,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Star flash: pops past full size (scale pop), cream then a pale band, gone in ~3 frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.1, size: 1.2, bursts: [{ time: 0, count: 1 }], rotation: 12,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: a small disc at the contact point, the brightest value, a frame longer than the star.
    id: 'core', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 0.44, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.5, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a handful of hard streaks thrown out, stretched by speed, falling and shrinking.
    id: 'sparks', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.2, 0.3], speed: [4, 7], size: [0.045, 0.07], bursts: [{ time: 0, count: 11 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0, 2.2, 0], gravity: 10,
    collision: { plane: 'ground', bounce: 0.45, dampen: 0.4, lifetimeLoss: 0.3 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Twinkles: a few small four-point stars left floating around the hit; they pop, drift out and shrink away, so the
    // dissipation has a tail that is quieter than the hit.
    id: 'twinkles', phase: 'dissipation', anchor: 'target', ...once, maxParticles: 5,
    lifetime: [0.26, 0.36], speed: [0.7, 1.1], size: [0.26, 0.34], bursts: [{ time: 0, count: 4 }], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0, 0.5, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.4, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'impact/spark',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.physical![e.id]! })),
});
