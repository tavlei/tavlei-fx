// muzzle/gun, toon: the firing flash of a gun at the barrel (basic intensity, physical), pointing at `to`. A small
// six-ray flash with a dark outline pops for ~1-2 frames (its long pair on the firing line); a thin flame teardrop
// stabs forward; three hot flecks spray forward; one small flat smoke puff drifts up last. Very short, so it hands over
// to the tracer; basic intensity, so everything is small and the smoke is low value.
// Light-background read: every shape is alpha with the ramp's darkest stop as the outline; the only additive layer is a
// small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
  smoke: bandsAt([[0, p[3], 0.85], [0.15, p[2], 0.75], [0.45, p[1], 0.6], [0.8, p[1], 0.3]]),
  cone_outline: bandsAt([[0, p[0], 1]]),
  cone: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: batches draw in the order of their first emitter: glow, smoke puffs, teardrop cone, stretched sparks,
// flash bursts.
const emitters: Emitter[] = [
  {
    // Low glow at the barrel: additive, one beat, about the flash's core size.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 0.6, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Smoke: one small flat puff (and a smaller one) left at the barrel, drifting forward and up, banded light to dark.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.24, 0.3], speed: [0.1, 0.3], size: [0.2, 0.26], bursts: [{ time: 0.02, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [0.7, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flame teardrop along the firing line (round head leads, tail points back at the barrel), outlined, ~2 frames.
    id: 'cone_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 0.9, velocity: [1.2, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cone', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 0.78, velocity: [1.2, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Three hot flecks sprayed forward, falling.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.12, 0.18], speed: [0.6, 1.2], size: [0.04, 0.05], bursts: [{ time: 0.01, count: 3 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [3.6, 0.4, 0], gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash burst: six rays (the long pair on the firing line), outlined, pops past full size and is gone in ~2 frames.
    id: 'flash_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.06, size: 0.75, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', ...at, ...once(),
    lifetime: 0.06, size: 0.58, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/gun',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.36,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.07 },
    { name: 'dissipation', start: 0.07, end: 0.36 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
