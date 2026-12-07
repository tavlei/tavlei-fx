// projectile/shuriken, toon: a spinning four-point throwing star flung from `from` to `to` (damage intensity).
// Anticipation: a ring snaps in onto the hand and the star pops into it. Travel: a flat four-point blade tilted toward
// the camera, re-rolled to a new angle every frame (spin): a dark outline star, a saturated body, a lighter bevel star
// and a near-white hub (the brightest value); a thin hard blur ring round it, a short tapered two-band streak behind
// and small flecks shaken off the points (physical: hot metal sparks; ice: frost shards). Impact: an X-turned outlined
// star (two crossed squashed blades, sharp tips) with a thin fast ring, a fan of chips flung back and short sparks. Linger: a few flat puffs.
// One look, recoloured per element (physical, ice).
// Light-background read: every shape is alpha-blended with the element's darkest stop as its outline band; the only
// additive layer is a small low glow on the star. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the others. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  glow: bandsAt([[0, p[2], 0.18]]),
  puffs: bandsAt([[0, p[2], 0.7], [0.45, p[1], 0.55], [0.8, p[1], 0.28]]),
  streak_outline: bandsAt([[0, p[0], 1]]),
  streak: bandsAt([[0, p[2], 1]]),
  fl_sparks: only(el, ['physical'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
  fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
  fl_flakes: only(el, ['ice'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  blur_outline: bandsAt([[0, p[0], 1]]),
  blur: bandsAt([[0, p[2], 0.9]]),
  star_outline: bandsAt([[0, p[0], 1]]),
  star: bandsAt([[0, p[2], 1]]),
  bevel: bandsAt([[0, p[3], 1]]),
  hub_outline: bandsAt([[0, p[0], 1]]),
  hub: bandsAt([[0, p[4], 1]]),
  chips: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  hit_ring: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[1], 0.55]]),
  spike_outline_h: bandsAt([[0, p[0], 1]]),
  spike_outline_v: bandsAt([[0, p[0], 1]]),
  spike_h: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  spike_v: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  pop_outline: bandsAt([[0, p[0], 1]]),
  pop: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  spinup_outline: bandsAt([[0, p[0], 1]]),
  spinup: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const TRAVEL = 0.38;
/** The star lies tilted 30 degrees toward the camera (a quad mesh turned about X), spun to a new angle about its own
 * normal every frame (Euler XYZ applies Z first). */
const flat = (spin: boolean) => ({ rotation3d: [-30, 0, spin ? [0, 360] : 0] as [number | [number, number], number, number | [number, number]] });
/** Streak ribbon: one particle riding the head for the flight; fat at the star, a point at the tail. */
const ribbon = { phase: 'travel' as const, anchor: 'projectile' as const, loop: false, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: TRAVEL - 0.04, speed: 0,
  shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const tail = (lifetime: number) => ({ lifetime, width: [[0, 1], [0.35, 0.6], [1, 0.05]] as [number, number][],
  colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 });
/** Riding the head, re-spawned every frame; aimed, so local +X points at `to`. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** The star's spin: one shared angle range so every concentric band of the blade is re-rolled the same way. */
const blade = (id: string, size: number, texture: 'star' | 'disc', order: number, spin: boolean): Emitter => ({
  id, ...head, size, ...flat(spin),
  render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture, blend: 'alpha', intensity: 1, cull: 'none', order },
});

/** The spin blur: a thin flat annulus (ring mesh, XZ, turned up to face the camera with the blade's tilt). */
const blurRing = (id: string, inner: number, outer: number): Emitter => ({
  id, ...head, size: 1, rotation3d: [60, 0, 0],
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 48 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
});
/** The hit star: two star quads squashed flat by a tilt (one about X, one about Y), crossed into a sharp four-point
 * star; outline pair under the body pair. Shrinks out over ~2 frames. */
const spike = (id: string, size: number, axis: 'h' | 'v', order: number, tilt: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...once(), lifetime: 0.22, size,
  rotation3d: axis === 'h' ? [tilt, 0, 0] : [0, tilt, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.5], [0.12, 1.2], [0.4, 1], [1, 0.12]],
  render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none', order },
});

// Draw order: batches draw in the order of their first emitter: soft glow, puffs, streak ribbons, stretched flecks and
// sparks, stars (flakes, chips' crescents after), crescent cut, X stars, rings; then the flat blade meshes by order
// 1-5 (blur ring, outline star, body, bevel, hub) over all of them.
const emitters: Emitter[] = [
  {
    id: 'glow', ...head, size: 0.8,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  {
    // Linger: a few flat puffs where it hit.
    id: 'puffs', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.3, 0.6], size: [0.24, 0.32], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.3, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Streak: a short tapered ribbon (outline under body) behind the star.
    id: 'streak_outline', ...ribbon, size: 0.26, trail: tail(0.55),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'streak', ...ribbon, size: 0.17, trail: tail(0.5),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, physical: hot metal flecks shaken off the spinning points, stretched by their speed, falling.
    id: 'fl_sparks', phase: 'travel', anchor: 'projectile', loop: true, rate: 26, bursts: [], maxParticles: 10,
    lifetime: [0.14, 0.2], speed: [1.2, 2], size: [0.05, 0.07], shape: { type: 'circle', radius: 0.28 },
    space: 'world', gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: frost shards flicked off the points, stretched by their speed.
    id: 'fl_shards', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 8,
    lifetime: [0.16, 0.22], speed: [1, 1.6], size: [0.07, 0.1], shape: { type: 'circle', radius: 0.28 },
    space: 'world', gravity: 3, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Short sparks thrown back off the hit, falling.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.2, 0.3], speed: [2, 3.4], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.4, 1.2, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact: a thin hard ring snapping out fast from the hit.
    id: 'hit_ring', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.16, size: 1.0,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 1.3], [1, 1.75]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Chips: small crescents flung back and up off the cut, a new angle each, falling.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.22, 0.3], speed: [1.6, 2.6], size: [0.16, 0.22], bursts: [{ time: 0.01, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.2, 1.6, 0], gravity: 8, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: tiny frost stars hanging behind the blade, shrinking.
    id: 'fl_flakes', phase: 'travel', anchor: 'projectile', loop: true, rate: 18, bursts: [], maxParticles: 8,
    lifetime: [0.18, 0.24], speed: [0.3, 0.7], size: [0.12, 0.16], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Anticipation: the star pops into the hand (outlined), overshoots, then is thrown.
    id: 'pop_outline', phase: 'anticipation', anchor: 'source', ...once(0.07), lifetime: 0.1, size: 0.9, rotation: 20,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.4, 1.15], [0.7, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'anticipation', anchor: 'source', ...once(0.07), lifetime: 0.1, size: 0.76, rotation: 20,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.4, 1.15], [0.7, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Spin-up at the hand: a thick ring snaps in onto the hand as the star forms.
    id: 'spinup_outline', phase: 'anticipation', anchor: 'source', ...once(), lifetime: 0.14, size: 1.0,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.7], [0.85, 0.6], [1, 0.7]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'spinup', phase: 'anticipation', anchor: 'source', ...once(), lifetime: 0.14, size: 0.92,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.6, 0.7], [0.85, 0.6], [1, 0.7]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // The blade: a thin hard blur ring round the spin, then the star in concentric bands, hub brightest on top.
  blurRing('blur_outline', 0.355, 0.465),
  blurRing('blur', 0.38, 0.44),
  blade('star_outline', 1.06, 'star', 2, true),
  blade('star', 0.92, 'star', 3, true),
  blade('bevel', 0.5, 'star', 4, true),
  blade('hub_outline', 0.2, 'disc', 5, false),
  blade('hub', 0.14, 'disc', 6, false),
  spike('spike_outline_h', 1.62, 'h', 7, 54),
  spike('spike_outline_v', 1.62, 'v', 7, 54),
  spike('spike_h', 1.38, 'h', 8, 66),
  spike('spike_v', 1.38, 'v', 8, 66),
];

export default defineEffect({
  id: 'projectile/shuriken',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'travel', start: 0.14, end: 0.14 + TRAVEL },
    { name: 'impact', start: 0.14 + TRAVEL, end: 0.68 },
    { name: 'linger', start: 0.68, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
