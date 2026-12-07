// projectile/comet, toon: a big glowing comet flying straight from `from` to `to` (damage intensity). Anticipation: an
// outlined orb swells at the hand while motes rush into it, then snaps forward. Travel: a large banded head (dark
// outline disc, saturated body, light band, near-white heart, the inner bands flickering in size every frame) on a long
// tapered tail (four nested bands of sprites left on the path that shrink as they age: a lobed dark rim and
// saturated body, a light band and a near-white core), lobed puffs shed off the head that hang on the path and shrink
// away (flame licks on fire, frost mist on ice) and shed sparks (embers on fire, snowflake stars on ice). Impact: an
// outlined six-ray flash, a fireball of six lobed puffs in four bands (dark shell, saturated body, light band and a
// warm-white heart; the inner bands die first, then the lobes shrink out over three frames), a hard ring one value step
// below it that steps down to the outline colour, sparks thrown back and a flavour layer (a spiky scorch on the ground
// for fire, crystal shards flung out for ice). Linger: outlined, opaque two-band puffs rising (warm grey smoke on fire,
// frost mist on ice) that end by shrinking, and a few falling embers or snowflakes. One look, recoloured per element.
// Light-background read: every shape is alpha with the ramp's darkest stop as its outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
/** Fire's outro smoke: warm greys, below the flame in value and saturation. */
const ASH = ['#3e3634', '#5e5450', '#8a7e78'] as const;
/** Fire smoke's outline shell: darker than the darkest ash. */
const ASH_RIM = '#241e1c';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  return {
    scorch: only(el, ['fire'], bandsAt([[0, p[0], 0], [0.05, p[0], 0.85], [0.6, p[0], 0.6], [0.85, p[0], 0.3]])),
    licks_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.9]]),
    licks: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]),
    smoke_outline: bandsAt([[0, fire ? ASH_RIM : p[0], 1]]),
    smoke: fire ? bandsAt([[0, ASH[2], 1], [0.5, ASH[1], 1]]) : bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    fb_outline: bandsAt([[0, p[0], 1]]),
    fb: bandsAt([[0, p[2], 1], [0.62, p[1], 1]]),
    fb_light: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
    fb_hot: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    tail_outline: bandsAt([[0, p[0], 1]]),
    tail: bandsAt([[0, p[2], 1]]),
    tail_light: bandsAt([[0, p[3], 1]]),
    tail_core: bandsAt([[0, p[4], 1]]),
    charge_outline: bandsAt([[0, p[0], 1]]),
    charge: bandsAt([[0, p[2], 1], [0.55, p[3], 1]]),
    charge_hot: bandsAt([[0, p[4], 1]]),
    head_outline: bandsAt([[0, p[0], 1]]),
    head: bandsAt([[0, p[2], 1]]),
    head_light: bandsAt([[0, p[3], 1]]),
    head_core: bandsAt([[0, p[4], 1]]),
    motes: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    shed: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    fl_embers: only(el, ['fire'], bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]])),
    fl_flakes: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
    fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
    ring_outline: bandsAt([[0, p[0], 1]]),
    ring: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[0], 1]]),
    flash_outline: bandsAt([[0, p[0], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
/** Emitters that share a look: `fb@3` takes `fb`. */
const key = (id: string) => id.split('@')[0]!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every frame. */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 60, bursts: [{ time: 0, count: 1 }],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const disc = (order: number): Emitter['render'] => ({ mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order });
const HEAD = 0.66;
/**
 * A tail band: a dense stream of sprites left on the path that shrink as they age, so the band tapers to a point
 * behind the head (about 1.3 m long at the comet's speed).
 */
const TAIL_LIFE = 0.32;
const tail = (id: string, size: number, texture: 'disc' | 'puff', order: number, taper: [number, number][]): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: true, rate: 120, bursts: [{ time: 0, count: 1 }], maxParticles: 48,
  lifetime: TAIL_LIFE, speed: 0, size, rotation: texture === 'puff' ? [0, 360] : 0, shape: { type: 'point' },
  space: 'world', velocity: [0, 0.15, 0], colorOverLifetime: [], sizeOverLifetime: taper,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order },
});
const charge = (id: string, size: number): Emitter => ({
  id, phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.17, size,
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.45], [0.55, 0.85], [0.75, 1.2], [1, 0.9]], render: disc(4),
});
/** One lobe of a puff cluster: drift (m/s in the screen plane), size (m) and a fixed spin. */
type Lobe = readonly [vx: number, vy: number, size: number, rot: number];
/**
 * A puff cluster at the target, one emitter per lobe on a fixed path (the sim shares one random stream, so only fixed
 * paths let a band's lobes sit exactly on their shell's): `grow` widens every lobe (the shell behind the fill).
 */
const cluster = (id: string, time: (i: number) => number, life: (i: number) => number, list: Lobe[], grow: number,
  curve: [number, number][], order: number): Emitter[] =>
  list.map(([vx, vy, s, rot], i) => ({
    id: `${id}@${i}`, phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: time(i), count: 1 }],
    maxParticles: 1, lifetime: life(i), speed: 0, size: s + grow, rotation: rot, shape: { type: 'point' }, space: 'world',
    velocity: [vx, vy, 0], colorOverLifetime: [], sizeOverLifetime: curve,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
  }));
/** Fireball lobes: a big centre lobe and five uneven ones drifting out (irregular, not a symmetric flower). */
const FB: Lobe[] = [[0, 0, 0.95, 10], [0.75, 0.4, 0.68, 40], [-0.7, 0.55, 0.72, 75], [0.5, -0.6, 0.58, 20],
  [-0.6, -0.45, 0.6, 55], [0.1, 0.85, 0.6, 5]];
/** The light band rides the centre lobe and two side lobes; the heart the centre and one side. */
const FB_LIGHT: Lobe[] = [[0, 0.05, 0.62, 30], [0.68, 0.38, 0.36, 60], [-0.62, 0.5, 0.4, 15]];
const FB_HOT: Lobe[] = [[0, 0.05, 0.38, 50], [-0.62, 0.5, 0.2, 0]];
/** Pop past full size on the first sampled frame, then shrink out over three frames. */
const FB_POP: [number, number][] = [[0, 0.35], [0.2, 1.1], [0.33, 1.2], [0.5, 1], [0.7, 0.65], [0.88, 0.3], [1, 0]];
/** Smoke lobes: rising out from under the fireball as it shrinks. */
const SMOKE: Lobe[] = [[-0.45, 0.9, 0.5, 10], [0.4, 1, 0.46, 50], [0, 1.25, 0.42, 80], [-0.85, 0.5, 0.4, 30],
  [0.8, 0.6, 0.44, 65]];
const SMOKE_CURVE: [number, number][] = [[0, 0.3], [0.2, 1], [0.55, 0.9], [0.8, 0.5], [1, 0]];
/** The ring snaps out round the fireball, then darkens and tightens back behind it over two frames (no one-frame cut). */
const RING: [number, number][] = [[0, 0.3], [0.3, 0.95], [0.45, 1.05], [0.7, 0.7], [0.88, 0.3], [1, 0]];
const smokeAt = (i: number) => (i % 2 ? 0.16 : 0.09);
const smokeLife = (i: number) => (i % 2 ? 0.44 : 0.5);

// Draw order: -1 the scorch; 0 linger puffs, lick outlines, sparks and flavour; 1 lick fills and the tail's outline;
// 2 the tail body; 3 its light band and core, and the ring (under the fireball); 4 the head, charge and fireball; 5 the flash.
const emitters: Emitter[] = [
  {
    // Fire flavour: a spiky scorch left on the ground under the hit.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.6, size: 1.3, rotation: 20,
    shape: { type: 'point' }, space: 'world', velocity: [0, -59, 0], colorOverLifetime: [],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [0.8, 1], [1, 0.6]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1, order: -1 },
  },
  // Linger: outlined puffs rising off the hit as the fireball shrinks, last to go (smoke on fire, frost mist on ice).
  ...cluster('smoke_outline', smokeAt, smokeLife, SMOKE, 0.12, SMOKE_CURVE, 0),
  ...cluster('smoke', smokeAt, smokeLife, SMOKE, 0, SMOKE_CURVE, 1),
  {
    // Lobed puffs shed off the head, hanging on the path and shrinking away: outline shell behind the fill.
    id: 'licks_outline', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 20,
    lifetime: 0.34, speed: [0.1, 0.3], size: 0.46, rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.4, 0.75], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'licks', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 20,
    lifetime: 0.34, speed: [0.1, 0.3], size: 0.37, rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.4, 0.75], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Shed sparks flicked off the head, falling behind it (no outline: sparks).
    id: 'shed', phase: 'travel', anchor: 'projectile', loop: true, rate: 36, bursts: [], maxParticles: 14,
    lifetime: [0.18, 0.26], speed: [0.8, 1.6], size: [0.06, 0.08], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [-1, 0.4, 0], gravity: 5, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Gather: motes rush into the hand.
    id: 'motes', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.1, 0.12], speed: -4.5, size: [0.06, 0.08], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.55 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact sparks thrown back out of the hit, falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.18, 0.26], speed: [3, 4.4], size: [0.06, 0.08], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [-1.4, 1, 0], gravity: 7, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Fire flavour: embers dropping out of the hit through the linger.
    id: 'fl_embers', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.3, 0.4], speed: [0.6, 1.2], size: [0.06, 0.08], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 1, 0], gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Ice flavour: crystal shards flung out of the hit (tapered streaks).
    id: 'fl_shards', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.22, 0.3], speed: [2.6, 3.6], size: [0.16, 0.2], bursts: [{ time: 0.01, count: 8 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [-0.8, 0.8, 0], gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Ice flavour: snowflake stars shed off the head in flight and drifting down through the linger.
    id: 'fl_flakes', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 12,
    lifetime: [0.3, 0.4], speed: [0.3, 0.7], size: [0.12, 0.16], rotation: [0, 90], shape: { type: 'sphere', radius: 0.22 },
    space: 'world', velocity: [-0.4, -0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // The tail: four stacked tapered bands, each shorter than the one under it.
  // The inner bands taper faster, so the core is a short hot streak and the rim runs the whole length.
  tail('tail_outline', 0.74, 'puff', 1, [[0, 1], [0.5, 0.62], [1, 0.15]]),
  tail('tail', 0.62, 'puff', 2, [[0, 1], [0.5, 0.6], [1, 0.08]]),
  tail('tail_light', 0.42, 'disc', 3, [[0, 1], [0.4, 0.55], [0.75, 0]]),
  tail('tail_core', 0.22, 'disc', 3, [[0, 1], [0.3, 0.5], [0.5, 0]]),
  // Charge orb at the hand.
  charge('charge_outline', 0.62),
  charge('charge', 0.5),
  charge('charge_hot', 0.26),
  // The head: outline, body, light band, heart; the inner bands flicker in size every frame.
  { id: 'head_outline', ...ride, size: HEAD, render: disc(4) },
  { id: 'head', ...ride, size: HEAD * 0.84, render: disc(4) },
  { id: 'head_light', ...ride, size: [HEAD * 0.56, HEAD * 0.64], render: disc(4) },
  { id: 'head_core', ...ride, size: [HEAD * 0.3, HEAD * 0.36], render: disc(4) },
  // Impact fireball: six lobes in four bands; the inner bands die first.
  ...cluster('fb_outline', () => 0.01, () => 0.42, FB, 0.16, FB_POP, 4),
  ...cluster('fb', () => 0.01, () => 0.42, FB, 0, FB_POP, 4),
  ...cluster('fb_light', () => 0.01, () => 0.36, FB_LIGHT, 0, FB_POP, 4),
  ...cluster('fb_hot', () => 0.01, () => 0.3, FB_HOT, 0, FB_POP, 4),
  {
    // Outlined six-ray flash, popping past full size, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.1, size: 1.9, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.1, size: 1.55, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    // A hard ring snapping out round the fireball, one value step below it, stepping down to the outline colour.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.4, size: 1.75,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: RING,
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.4, size: 1.63,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: RING,
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/comet',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'travel', start: 0.15, end: 0.65 },
    { name: 'impact', start: 0.65, end: 0.85 },
    { name: 'linger', start: 0.85, end: 1.3 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[key(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[key(e.id)]! })),
  feel: { hitstop: { seconds: 0.05 }, shake: [{ phase: 'impact', amplitude: 0.04, frequency: 22, seconds: 0.14 }] },
});
