// projectile/flare, toon: a burning signal flare lobbed from `from` on a high, slow arc onto `to` (damage intensity).
// Anticipation: the flare is struck: a fountain of sparks spits up off the hand round a small outlined flame puff.
// Travel: a blazing head (an outlined lobed blob in three bands re-rolled every frame, a round near-white heart,
// hot streaks sputtered out all round it and a warm halo), a light that rides it and lights the ground below, short flame tongues licking back
// off it, burning drips falling off it, and a thick trail of big flat smoke puffs hanging on the arc, fire-lit when fresh,
// cooling to a pale warm grey and swelling as they hang (the trail is the thickest part of the effect). Impact (its own:
// a flare-up, no ring): a big outlined lobed flare-up in three bands popping past full size, a fountain of flame puffs
// thrown up that sag, a shower of sparks and a flash of light on the ground. Linger: thick smoke puffs rising and a few
// dying embers. Light-background read: every shape is alpha with the ramp's darkest stop as outline; the only additive
// layer is the halo. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
/** Flare smoke: a pale warm grey, dark to light (thick, but lower value and saturation than the burning head). */
const SMOKE = ['#4a4240', '#7a706a', '#a69c94'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  halo: bandsAt([[0, p[3], 0.12]]),
  smoke: bandsAt([[0, p[3], 0.9], [0.14, SMOKE[2], 0.85], [0.55, SMOKE[1], 0.7], [0.82, SMOKE[0], 0.4]]),
  linger: bandsAt([[0, SMOKE[2], 0.8], [0.4, SMOKE[1], 0.65], [0.78, SMOKE[0], 0.35]]),
  tongue: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
  fountain: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  strike_outline: bandsAt([[0, p[0], 1]]),
  strike: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  drips: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  strike_sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  embers: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
  sputter: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  head_outline: bandsAt([[0, p[0], 1]]),
  head: bandsAt([[0, p[2], 1]]),
  head_mid: bandsAt([[0, p[3], 1]]),
  head_hot: bandsAt([[0, p[4], 1]]),
  flare_outline: bandsAt([[0, p[0], 1]]),
  flare: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  flare_hot: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every frame. */
const head = { phase: 'travel' as const, anchor: 'projectile' as const, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const HEAD = 0.6;
const puff = (order: number): Emitter['render'] => ({ mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order });
const disc = (order: number): Emitter['render'] => ({ mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order });

// Draw order: puffs (smoke, linger, tongue, fountain, strike), the additive halo, stretched discs (drips, sparks,
// embers); order 1 the sputter streaks, then the head; order 2 the impact flare-up.
const emitters: Emitter[] = [
  {
    // Thick smoke trail: big flat puffs hanging on the arc, fire-lit for a beat, then pale grey, swelling as they hang.
    id: 'smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 44,
    lifetime: [0.85, 1.05], speed: [0.05, 0.2], size: [0.36, 0.46], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.22, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.12, 0.9], [0.6, 1.3], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: thick smoke rising off the flare-up, last to go.
    id: 'linger', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.4, 0.5], speed: [0.1, 0.3], size: [0.5, 0.62], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.35, 1], [1, 0.55]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flame tongues licking back off the head (drawn under it), flickering.
    id: 'tongue', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 8,
    lifetime: 0.1, speed: [0.6, 1.2], size: [0.24, 0.3], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-1.6, 0.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [0.5, 0.8], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flare-up fountain: flame puffs thrown up out of the hit, sagging and shrinking away.
    id: 'fountain', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    lifetime: [0.26, 0.34], speed: [2.6, 3.4], size: [0.3, 0.4], bursts: [{ time: 0.02, count: 8 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 35, radius: 0.12 }, space: 'world', gravity: 8, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.7, 0.6], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Strike: a small outlined flame puff catching at the hand.
    id: 'strike_outline', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 0.6, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.45, 1.15], [0.75, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'strike', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: 0.14, size: 0.48, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.45, 1.15], [0.75, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Warm halo round the head (the light it throws), low alpha.
    id: 'halo', ...head, size: 1.5,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    // Burning drips falling off the head.
    id: 'drips', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 12,
    lifetime: [0.3, 0.42], speed: [0.2, 0.5], size: [0.06, 0.08], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [-0.3, 0, 0], gravity: 7, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Strike sparks: a fountain spat up off the hand.
    id: 'strike_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.12, 0.18], speed: [3, 4.5], size: [0.05, 0.07], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'cone', angle: 40, radius: 0.04 }, space: 'world', gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact: a shower of sparks out of the flare-up, falling (no outline: sparks).
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.22, 0.3], speed: [2.6, 3.8], size: [0.06, 0.08], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 1.4, 0], gravity: 9,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: a few dying embers drifting down.
    id: 'embers', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.3, 0.4], speed: [0.3, 0.7], size: [0.06, 0.08], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', gravity: 2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sputter: short hot streaks spat out all round the head (a sparkler), new ones every frame.
    id: 'sputter', phase: 'travel', anchor: 'projectile', loop: true, rate: 90, bursts: [], maxParticles: 12,
    lifetime: [0.08, 0.12], speed: [3, 4.2], size: [0.05, 0.065], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // The head: a burning lobed blob in three bands, its lobes re-rolled every frame (a flicker), a round white heart.
  { id: 'head_outline', ...head, size: HEAD, rotation: [0, 360], render: puff(1) },
  { id: 'head', ...head, size: HEAD * 0.84, rotation: [0, 360], render: puff(1) },
  { id: 'head_mid', ...head, size: HEAD * 0.64, rotation: [0, 360], render: puff(1) },
  { id: 'head_hot', ...head, size: HEAD * 0.36, render: disc(1) },
  {
    // Impact: the flare-up, a big outlined lobed burst in three bands popping past full size, then shrinking away.
    id: 'flare_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.24, size: 1.7, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.18, 1.2], [0.5, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'flare', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.24, size: 1.46, rotation: 10, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.18, 1.2], [0.5, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'flare_hot', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.17, size: 0.95, rotation: 40, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.9], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
];

export default defineEffect({
  id: 'projectile/flare',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'travel', start: 0.14, end: 0.86 },
    { name: 'impact', start: 0.86, end: 1.06 },
    { name: 'linger', start: 1.06, end: 1.5 },
  ],
  motion: { kind: 'arc', height: 1.2 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'flare_light', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 0], [0.25, 14], [1, 14]], range: 2.3 },
    { id: 'flare_up', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 16], [0.4, 6], [1, 0]], range: 1.5 },
  ],
  feel: { hitstop: { seconds: 0.04 } },
});
