// muzzle/cannon, toon: the firing flash of a cannon at the barrel (basic intensity), pointing at `to`. A big six-ray
// flash with a dark outline pops for ~2 frames (its long pair on the firing line) with a hard blast ring snapping out
// round the barrel; a fat flame teardrop punches forward; sparks spray out of the barrel and fall; a ball of flat
// banded smoke puffs is blown forward and rolls up and away last. The smoke is lit orange only for its first frames,
// then cools to a warm grey (low saturation and value, so the flash stays the hottest thing). One look, recoloured per
// element (fire: orange flame; physical: warm white flash); the smoke grey is shared.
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

/** Smoke: warm greys, dark to light (low saturation, so the outro sits below the flame). */
const SMOKE = ['#4e4844', '#77706a', '#a29a92'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
  // Lit from inside for the first frames (the flame's own colour), then warm grey, darkening and thinning.
  smoke: bandsAt([[0, el === 'fire' ? p[2] : p[3], 0.95], [0.14, SMOKE[2], 0.85], [0.42, SMOKE[1], 0.65],
    [0.75, SMOKE[0], 0.35]]),
  blast_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.7]]),
  blast: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.85]]),
  cone_outline: bandsAt([[0, p[0], 1]]),
  cone: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.18, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: batches draw in the order of their first emitter: glow, smoke puffs, teardrop cone, stretched sparks,
// flash bursts, blast ring.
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
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.42, 0.52], speed: [0.7, 1.3], size: [0.44, 0.58], bursts: [{ time: 0.02, count: 10 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.14 }, space: 'local', velocity: [1.9, 0.45, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.6, 1.15], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flame teardrop along the firing line (round head leads, tail points back at the barrel), outlined, ~3 frames.
    id: 'cone_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 1.75, velocity: [1.7, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cone', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 1.56, velocity: [1.7, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks sprayed out of the barrel in a fan, falling (no outline: sparks).
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.18, 0.26], speed: [1.2, 2.2], size: [0.07, 0.09], bursts: [{ time: 0.01, count: 6 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [4, 1.2, 0], gravity: 10,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash burst: six rays (the long pair on the firing line), outlined, pops past full size and is gone in ~2 frames.
    id: 'flash_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.75, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.42, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Blast ring: a hard ring snapping out round the barrel behind the flash, thinning as it grows (weight).
    id: 'blast_outline', phase: 'impact', ...at, ...once(0.01),
    lifetime: 0.11, size: 1.3, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'blast', phase: 'impact', ...at, ...once(0.01),
    lifetime: 0.11, size: 1.22, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.95], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/cannon',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.12 }] },
});
