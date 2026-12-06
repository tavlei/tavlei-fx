// projectile/grenade, toon: a frag grenade lobbed from `from` on a high arc onto `to` (damage intensity, physical).
// Anticipation: the pin is pulled: the spoon (a crescent lever) flicks up off the hand, tumbling, with a click of
// sparks. Travel:
// a tumbling grenade (an outlined brass body with a dark fuse cap poking out of its rim, a dark groove band and a
// light highlight crescent, all re-rolled at a new angle every frame, so it reads as tumbling, not as a coin), fuse sparks spitting off it (small four-point twinkles
// and short streaks) and a thin smoke trail on its arc (dense flat puffs in two bands, a dark rim under a light grey
// body, spread along the path so it is one thin lobed tube, not a bead chain). Impact (its own: a frag burst): an
// outlined six-ray flash, a ring of shrapnel streaks flung out fast, a lobed dust burst in three bands that swells and
// shrinks, and chunky debris thrown up and falling. Linger: dust puffs rising and the thin trail thinning from its start.
// Light-background read: every shape is alpha with the ramp's darkest stop as outline; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Smoke and dust: low-saturation warm greys, dark to light (the outro sits below the hot burst). */
const DUST = ['#3c3834', '#6a645e', '#9a928a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  trail_rim: bandsAt([[0, p[1], 0.95], [0.5, DUST[0], 0.7]]),
  trail: bandsAt([[0, DUST[2], 0.95], [0.5, DUST[1], 0.8]]),
  burst_dust: bandsAt([[0, p[3], 1], [0.15, DUST[2], 0.95], [0.5, DUST[1], 0.8], [0.8, DUST[0], 0.5]]),
  linger: bandsAt([[0, DUST[1], 0.75], [0.45, DUST[0], 0.55], [0.8, DUST[0], 0.28]]),
  debris: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
  fuse: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  fuse_streaks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  click: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  shrapnel: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  spoon: bandsAt([[0, p[2], 1]]),
  knob: bandsAt([[0, p[1], 1]]),
  body_outline: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[2], 1]]),
  groove: bandsAt([[0, p[1], 1]]),
  shine: bandsAt([[0, p[3], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  burst_outline: bandsAt([[0, p[0], 1]]),
  burst: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  burst_hot: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the grenade, re-spawned every frame. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const BODY = 0.54;
/** Thin smoke trail: dense flat puffs spread along the arc in two bands; laid first, gone first. */
const tube = (id: string, size: [number, number], order: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: true, rate: 240, bursts: [], maxParticles: 150,
  lifetime: [0.5, 0.62], speed: [0, 0.05], size, rotation: [0, 360], shape: { type: 'sphere', radius: 0.01 },
  space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.15, 1], [0.6, 1.1], [1, 0.55]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});
const sprite = (texture: 'disc' | 'crescent' | 'ring_hard' | 'star' | 'flash' | 'puff', order: number): Emitter['render'] =>
  ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });

// Draw order: order 0 the trail rim, dust and linger puffs, small discs (debris, streaks); order 1 the trail body;
// order 2 the fuse cap (a mesh, its own batch) and the grenade (outline, body), order 3 its spinning groove and shine
// and the fuse twinkles; order 4 the spoon
// and the impact burst; order 5 the impact flash.
const emitters: Emitter[] = [
  tube('trail_rim', [0.15, 0.17], 0),
  {
    // Frag dust: a lobed burst of dust puffs thrown out round the hit, swelling then shrinking away.
    id: 'burst_dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    lifetime: [0.32, 0.42], speed: [1.8, 2.4], size: [0.42, 0.52], bursts: [{ time: 0.02, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: dust puffs rising off the blast, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.36, 0.44], speed: [0.15, 0.3], size: [0.4, 0.5], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Chunky debris thrown up out of the blast, falling.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.42, 0.55], speed: [2.2, 3.2], size: [0.13, 0.18], bursts: [{ time: 0.02, count: 7 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 55, radius: 0.1 }, space: 'world', gravity: 10, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
    render: sprite('star', 0),
  },
  {
    // Fuse streaks: short sparks spat off the grenade.
    id: 'fuse_streaks', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 8,
    lifetime: [0.08, 0.12], speed: [1.8, 2.6], size: [0.045, 0.06], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', gravity: 4, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Shrapnel: a ring of fast streaks flung out of the blast (no outline: sparks).
    id: 'shrapnel', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.12, 0.16], speed: [4.2, 5.6], size: [0.06, 0.08], bursts: [{ time: 0, count: 14 }],
    shape: { type: 'circle', radius: 0.05 }, space: 'world', gravity: 3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pin-pull click: a few sparks at the hand.
    id: 'click', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.1, 0.14], speed: [1.6, 2.4], size: [0.14, 0.18], bursts: [{ time: 0.02, count: 5 }],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.3]],
    render: sprite('star', 3),
  },
  tube('trail', [0.1, 0.12], 1),
  {
    // Fuse cap: a short dark stub through the grenade, turned to a new 3D angle every frame, drawn under the body, so
    // only its end pokes out of the rim (a tumbling knob).
    id: 'knob', ...head, size: 1, rotation3d: [[0, 360], [0, 360], [0, 360]],
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.08, radiusTop: 0.08, height: 0.35, segments: 12 },
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: 2 },
  },
  // The grenade: outline disc, brass body.
  { id: 'body_outline', ...head, size: BODY, render: sprite('disc', 2) },
  { id: 'body', ...head, size: BODY * 0.84, render: sprite('disc', 2) },
  // Spin: a dark groove crescent and a light shine crescent, each at a new angle every frame.
  { id: 'groove', ...head, size: BODY * 0.84, rotation: [0, 360], render: sprite('crescent', 3) },
  { id: 'shine', ...head, size: BODY * 0.5, rotation: [0, 360], render: sprite('crescent', 3) },
  {
    // Fuse twinkles: small four-point stars spat off the grenade, drawn over it.
    id: 'fuse', phase: 'travel', anchor: 'projectile', loop: true, rate: 45, bursts: [], maxParticles: 6,
    lifetime: [0.06, 0.1], speed: [1.6, 2.4], size: [0.12, 0.16], rotation: [0, 90], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.4]],
    render: sprite('star', 3),
  },
  {
    // The spoon: a crescent lever flicked up and back off the hand, tumbling (a new angle every frame) and falling.
    id: 'spoon', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, speed: 0, lifetime: 0.34, size: 0.26, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [-2.6, 4.2, 0], gravity: 16, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]], render: sprite('crescent', 4),
  },
  {
    // Blast: an outlined lobed burst in two bands round a hot heart, popping past full size, then shrinking away.
    id: 'burst_outline', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.2, size: 1.3, rotation: 30,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 0.2]],
    render: sprite('puff', 4),
  },
  {
    id: 'burst', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.2, size: 1.12, rotation: 30,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 0.2]],
    render: sprite('puff', 4),
  },
  {
    id: 'burst_hot', phase: 'impact', anchor: 'target', ...once(0.02), lifetime: 0.14, size: 0.62, rotation: 75,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.9], [1, 0.1]],
    render: sprite('puff', 4),
  },
  {
    // Frag flash: an outlined six-ray flash at a slant, popping past full size, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.09, size: 1.7, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: sprite('flash', 5),
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.09, size: 1.4, rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: sprite('flash', 5),
  },
];

export default defineEffect({
  id: 'projectile/grenade',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'travel', start: 0.16, end: 0.8 },
    { name: 'impact', start: 0.8, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.4 },
  ],
  motion: { kind: 'arc', height: 1.0 },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.06 }, shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.16 }] },
});
