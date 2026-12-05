// death/soul, toon (dark, holy; basic): the soul leaves a fallen unit. A small ground ring tightens (anticipation),
// then snaps out with a few flat puffs while the soul pops out of the body: a teardrop (the `streak` mask stretched
// along its own rising speed, so it is long while it shoots up and rounds off as it slows) in three flat bands, an
// outline, a body and a core. It sways up, sheds a few small stars, and shrinks away at the top. Nothing stays behind.
// Dark is the inverted look (deep body, light rim, black core); holy is gold with a near-white core and an amber
// outline. Alpha-blended flat bands throughout, so the silhouette reads on dark and light backgrounds alike; the only
// additive layer is a small low glow behind the soul. Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const DARK: Palette = ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'];
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Per element: which ramp stops play outline, body and core of the soul (dark is inverted: light rim, dark core). */
type Look = { rim: string; body: string; core: string; smoke: string; ring: string; glow: string; star: string };
const LOOKS: Record<string, Look> = {
  dark: { rim: DARK[3], body: DARK[1], core: DARK[0], smoke: DARK[1], ring: DARK[3], glow: DARK[2], star: DARK[3] },
  holy: { rim: HOLY[1], body: HOLY[3], core: HOLY[4], smoke: HOLY[1], ring: HOLY[2], glow: HOLY[2], star: HOLY[3] },
};

const gradients = (k: Look): Record<string, Gradient> => ({
  ring_in: bandsAt([[0, k.ring, 0], [0.2, k.ring, 0.9]]),
  ring_back: bandsAt([[0, DARK[0], 0.85], [0.55, DARK[0], 0.5], [0.8, DARK[0], 0.2]]),
  ring: bandsAt([[0, k.ring, 1], [0.55, k.ring, 0.6], [0.8, k.ring, 0.25]]),
  puffs: bandsAt([[0, k.smoke, 0.8], [0.45, k.smoke, 0.55], [0.75, k.smoke, 0.25]]),
  glow: [{ t: 0, color: k.glow, a: 0 }, { t: 0.15, color: k.glow, a: 0.22 }, { t: 0.7, color: k.glow, a: 0.15 }, { t: 1, color: k.glow, a: 0 }],
  soul_rim: bandsAt([[0, '#ffffff', 1], [0.06, k.rim, 1]]),
  soul: bandsAt([[0, '#ffffff', 1], [0.06, k.body, 1]]),
  soul_core: bandsAt([[0, '#ffffff', 1], [0.06, k.core, 1]]),
  stars: bandsAt([[0, k.star, 1], [0.6, k.star, 0.7]]),
});

const SOUL_LIFE = 1.25;
/** The soul shoots up and slows (fast in, slow out): 3 m/s up, decelerating at 2.3 m/s², peak ~1.95 m. */
const RISE = { velocity: [0, 3, 0] as [number, number, number], gravity: 2.3 };
/** Scale pop on the way out, settle, then shrink away at the top. */
const SOUL_SIZE: [number, number][] = [[0, 0.3], [0.06, 1.25], [0.16, 1], [0.75, 0.9], [1, 0]];

const soul = (id: string, size: number, order: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
  lifetime: SOUL_LIFE, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...RISE, rotation: [90, 90], colorOverLifetime: [],
  sizeOverLifetime: SOUL_SIZE,
  render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  {
    // Anticipation: a ground ring tightens onto the body.
    id: 'ring_in', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.14, speed: 0, size: 1.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.45]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Release: the ring snaps out flat on the ground, dark backing under the light band.
    id: 'ring_back', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.4, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.4, speed: 0, size: 1.45, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.3, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // A few flat lobed puffs where the body was; they swell, drift up a little and thin out.
    id: 'puffs', phase: 'impact', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: [0.6, 0.75], speed: [0.3, 0.6], size: [0.3, 0.4], rate: 0, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [0, 0.5, 0], rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow behind the soul, about its size, following it up.
    id: 'glow', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: SOUL_LIFE, speed: 0, size: 0.75, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...RISE, colorOverLifetime: [],
    sizeOverLifetime: SOUL_SIZE,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  // The soul: outline, body, core (three copies on one path; each order draws over the one before).
  soul('soul_rim', 1.25, 1),
  soul('soul', 1.05, 2),
  soul('soul_core', 0.6, 3),
  {
    // Small stars shed by the soul as it rises (spawned at the base, carried up slower than the soul).
    id: 'stars', phase: 'linger', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.4, 0.55], speed: [0.2, 0.5], size: [0.08, 0.12], rate: 10, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 2.2, 0], rotation: [-20, 20],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
];

const ELEMENTS = Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: gradients(l) }]));
const BASE = ELEMENTS.dark!.gradients;

export default defineEffect({
  id: 'death/soul',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.55,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'impact', start: 0.14, end: 0.3 },
    { name: 'linger', start: 0.3, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.55 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'release', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2], [1, 0.5]], range: 3 }],
});
