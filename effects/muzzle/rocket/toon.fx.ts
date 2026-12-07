// muzzle/rocket, toon: the launch of a shoulder rocket tube (basic intensity), pointing at `to`. The main event is the
// BACKBLAST behind the tube (-X, angled a little up so it stays in frame: the cell leaves only ~1.7 units behind the
// barrel): a fat jet of flame puffs thrown back, swelling into a cone and burning down to dark red at the tail, with a
// near-white core of small puffs and a white flame blade inside it (the brightest value in the effect); grit sparks fly
// back and fall; a tube of flat banded smoke streams back out of it, then a buoyant cloud billows round the back of the
// tube and climbs. After the blast the tube mouth keeps glowing: a few warm ember puffs and a low glow fade there over
// several frames. In front (+X) there is only a small outlined flash where the rocket leaves. The smoke is lit by the
// jet for its first frames (warm on fire), then cools to warm grey, low saturation and value below the flame.
// One look, recoloured per element (fire, physical, neutral slate); the smoke greys are shared except neutral's.
// Light-background read: shapes are alpha with the ramp's darkest stop as outline or last band; the only additive
// layer is a low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral is a cool slate (pure grey reads colourless). */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  neutral: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'],
};

/** Backblast smoke, dark to light: warm greys (neutral: cool slate). */
const SMOKE = ['#5a534e', '#807872', '#a8a098'] as const;
const SMOKE_NEUTRAL = ['#4e5a6c', '#74829a', '#9fadc0'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const s = el === 'neutral' ? SMOKE_NEUTRAL : SMOKE;
  return {
    glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 0.3, color: p[2], a: 0.12 }, { t: 1, color: p[1], a: 0 }],
    embers: bandsAt([[0, p[3], 1], [0.35, p[2], 0.85], [0.7, p[2], 0.45]]),
    tube: bandsAt([[0, p[3], 0.95], [0.18, el === 'fire' ? p[2] : s[2], 0.9], [0.38, s[2], 0.8], [0.72, s[1], 0.6]]),
    smoke: bandsAt([[0, el === 'fire' ? p[2] : p[3], 0.95], [0.08, s[2], 0.85], [0.45, s[1], 0.65],
      [0.75, s[0], 0.35]]),
    grit: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    jet: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
    core: bandsAt([[0, p[4], 1], [0.75, p[3], 1]]),
    blade: bandsAt([[0, p[4], 1], [0.8, p[3], 1]]),
    front_outline: bandsAt([[0, p[0], 1]]),
    front: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X and the backblast is -X. */
const at = { anchor: 'source' as const, aim: true };
/** A short stream: `count` particles at each of `n` times `step` apart from `t0`. */
const stream = (t0: number, step: number, n: number, count: number) =>
  Array.from({ length: n }, (_, i) => ({ time: t0 + i * step, count }));

// Draw order: batches draw in the order of their first emitter: glow, smoke tube and cloud, grit, jet puffs; order 1
// the core and ember puffs and the front flash outline; order 2 the blade and front flash fill (outline and fill share
// texture and blend, so they need separate orders).
const emitters: Emitter[] = [
  {
    // Low glow at the back of the tube: additive, flares with the blast and then lingers low, fading.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.6, size: 1.0, velocity: [-0.6, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.15, 1.1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Smoke tube: puffs streamed fast straight back out of the jet, rising as they slow, ~3 frames.
    id: 'tube', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.28, 0.36], speed: [0.2, 0.5], size: [0.45, 0.6], bursts: stream(0.03, 0.02, 4, 2),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [-1.8, 0.9, 0],
    gravity: -3, colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke cloud: the bulk of the smoke billows out round the back of the tube and climbs (buoyant: negative
    // gravity), swelling and thinning; it carries the second half of the effect.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.74, 0.85], speed: [0.2, 0.5], size: [0.68, 0.86], bursts: stream(0.04, 0.03, 5, 3),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [-0.45, 0.35, 0],
    gravity: -3, colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.15, 1], [0.6, 1.3], [1, 1.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Grit: hot sparks and grit blown out of the back, falling (no outline: sparks).
    id: 'grit', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.18, 0.28], speed: [0.8, 1.8], size: [0.06, 0.08], bursts: [{ time: 0.01, count: 7 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [-2.8, 1.8, 0], gravity: 9,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Backblast jet: flame puffs thrown back fast, swelling into a fat cone and burning down to dark red at the tail.
    id: 'jet', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.11, 0.13], speed: [0.35, 0.9], size: [0.45, 0.58], bursts: stream(0, 0.01, 5, 3),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, space: 'local', velocity: [-6, 1.2, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.35, 1.05], [1, 1.45]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Core: small near-white puffs riding inside the jet, so its heart is the brightest value; drawn over the jet.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.12, 0.14], speed: [0.1, 0.3], size: [0.3, 0.38], bursts: stream(0, 0.02, 5, 2),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 }, space: 'local', velocity: [-5, 1, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Blade: a white flame teardrop on the jet axis, head pointing back (streak turned 180 degrees), ~2 frames; no
    // outline, so nothing dark sits in the core.
    id: 'blade', phase: 'impact', ...at, ...once(),
    lifetime: 0.13, size: 1.6, rotation: 180, velocity: [-3, 0.5, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1.05], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Embers: after the blast a few warm glowing puffs hang at the tube mouth, drifting up a little and fading.
    id: 'embers', phase: 'dissipation', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.36, 0.46], speed: [0.05, 0.2], size: [0.2, 0.28], bursts: stream(0.1, 0.04, 3, 2),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [-0.35, 0.25, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Front flash: a small outlined six-ray pop where the rocket leaves the tube, gone in ~1-2 frames.
    id: 'front_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 1.0, velocity: [3, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'front', phase: 'impact', ...at, ...once(),
    lifetime: 0.07, size: 0.68, velocity: [3, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/rocket',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'dissipation', start: 0.15, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.14 }] },
});
