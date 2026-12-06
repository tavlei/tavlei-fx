// muzzle/gun, toon: the firing flash of a gun at the barrel (basic intensity, physical), pointing at `to`. A six-ray
// flash with a dark outline pops for ~2 frames (its long pair on the firing line) over a four-point side cross; a flame
// teardrop stabs forward; a few hot flecks spray forward and fall; a short string of small grey smoke puffs drifts
// forward and up and thins out last. Short, so it hands over to the tracer; the smoke is low value and saturation.
// Light-background read: every shape is alpha with the ramp's darkest stop as the outline; the only additive layer is a
// small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};

/** Smoke: warm greys, dark to light (low saturation, so the outro sits below the flash). */
const SMOKE = ['#38332f', '#5c5550', '#8a827a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
  smoke: bandsAt([[0, p[3], 0.85], [0.1, SMOKE[2], 0.75], [0.4, SMOKE[1], 0.55], [0.75, SMOKE[0], 0.3]]),
  cross_outline: bandsAt([[0, p[0], 1]]),
  cross: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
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
// side-cross stars, flash bursts.
const emitters: Emitter[] = [
  {
    // Low glow at the barrel: additive, one beat, about the flash's core size.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 0.9, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Smoke: a short string of small flat puffs left along the barrel line, drifting forward and up, thinning out.
    // Born one after another at the barrel with the same drift, so they string out along the firing line.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.36, 0.42], speed: [0.5, 1.1], size: [0.3, 0.42],
    bursts: [0.005, 0.025, 0.045, 0.065].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [1.3, 0.5, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 1.15], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flame teardrop along the firing line (round head leads, tail points back at the barrel), outlined, ~2 frames.
    id: 'cone_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.35, velocity: [1.6, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cone', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.17, velocity: [1.6, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot flecks sprayed forward in a narrow fan, falling (no outline: sparks).
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.16, 0.22], speed: [0.6, 1.4], size: [0.06, 0.07], bursts: [{ time: 0.01, count: 4 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'local', velocity: [3, 0.5, 0], gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Side cross: a four-point star turned 45 degrees under the flash, so the burst reads from the side too.
    id: 'cross_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 1.0, rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cross', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 0.78, rotation: 45, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash burst: six rays (the long pair on the firing line), outlined, pops past full size and is gone in ~2 frames.
    id: 'flash_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.3, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.02, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/gun',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'dissipation', start: 0.08, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
