// muzzle/cannon, toon: the firing flash of a cannon at the barrel (basic intensity), pointing at `to`. A six-ray flash
// with a dark outline pops for ~2 frames (its long pair on the firing line); a fat flame teardrop punches forward; a
// ball of flat banded smoke puffs is blown forward and rolls up and away last; a few sparks spray forward. Short, so it
// hands over to the projectile; basic intensity, so the bright part is small and the smoke is the low-value bulk.
// One look, recoloured per element (fire: orange flame, dark red smoke; physical: warm white flash, grey-brown smoke).
// Light-background read: every shape is alpha with the ramp's darkest stop as the outline; the only additive layer is a
// small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
  smoke: el === 'fire'
    ? bandsAt([[0, p[3], 0.9], [0.15, p[2], 0.8], [0.5, p[2], 0.55], [0.8, p[1], 0.3]])
    : bandsAt([[0, p[3], 0.9], [0.12, p[2], 0.85], [0.45, p[1], 0.7], [0.8, p[1], 0.4]]),
  cone_outline: bandsAt([[0, p[0], 1]]),
  cone: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.18, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: batches draw in the order of their first emitter: glow, smoke puffs, teardrop cone, stretched sparks,
// flash bursts.
const emitters: Emitter[] = [
  {
    // Low glow at the barrel: additive, one beat, about the flash's core size.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.1, size: 0.9, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Smoke: a ball of flat puffs blown forward out of the barrel, slowing, rolling up, banded light to dark.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.28, 0.34], speed: [0.6, 1.1], size: [0.36, 0.46], bursts: [{ time: 0.02, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [1.6, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flame teardrop along the firing line (round head leads, tail points back at the barrel), outlined, ~3 frames.
    id: 'cone_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 1.5, velocity: [1.5, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cone', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 1.34, velocity: [1.5, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // A few sparks sprayed forward, falling.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.16, 0.24], speed: [0.6, 1.2], size: [0.05, 0.06], bursts: [{ time: 0.01, count: 5 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [3.6, 0.4, 0], gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash burst: six rays (the long pair on the firing line), outlined, pops past full size and is gone in ~2 frames.
    id: 'flash_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 0.9, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/cannon',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.42,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.42 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.12 }] },
});
