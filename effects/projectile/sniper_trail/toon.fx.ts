// projectile/sniper_trail, toon: a high-speed round from `from` to `to` that leaves a long straight vapour trail
// (damage intensity, physical). Anticipation: a forward muzzle blade and two puffs blown out sideways at the muzzle.
// Travel (fast, two frames): a small hot blade (the round) and behind it one lobed vapour tube in three concentric
// bands (dark rim, cream body, near-white core; dense flat puffs spread along the path, so no bead chain), with loose
// lobes curling off it. Puffs laid first die first, so the trail fades slowly from its start toward the target; the
// hot core goes first, the body cools to a pale grey as it thins. Impact (its own: a punch-through, no ring): an outlined
// four-point hit star, a cone of dust puffs blown back along the line toward the shooter, an exit spray of chips and
// metal sparks thrown out the far side. Linger: the trail dissolving from its start and dust settling.
// Light-background read: every shape is alpha with the ramp's darkest stop as outline; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Dust: low-saturation warm greys, dark to light (the outro sits below the vapour core). */
const DUST = ['#3c3834', '#6a645e', '#9a928a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  vapour_rim: bandsAt([[0, p[1], 1], [0.7, DUST[1], 0.8]]),
  vapour: bandsAt([[0, p[3], 1], [0.55, DUST[2], 1], [0.82, DUST[2], 0.7]]),
  vapour_core: bandsAt([[0, p[4], 1]]),
  lobes: bandsAt([[0, DUST[2], 0.8], [0.5, DUST[1], 0.6], [0.8, DUST[1], 0.35]]),
  muzzle_puffs: bandsAt([[0, p[3], 0.9], [0.3, DUST[2], 0.75], [0.7, DUST[1], 0.45]]),
  backblast: bandsAt([[0, p[3], 0.95], [0.2, DUST[2], 0.85], [0.55, DUST[1], 0.65], [0.8, DUST[0], 0.4]]),
  settle: bandsAt([[0, DUST[1], 0.7], [0.45, DUST[1], 0.5], [0.8, DUST[0], 0.28]]),
  chips: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  round_outline: bandsAt([[0, p[0], 1]]),
  round: bandsAt([[0, p[4], 1]]),
  muzzle_outline: bandsAt([[0, p[0], 1]]),
  muzzle: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  hit_outline: bandsAt([[0, p[0], 1]]),
  hit: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.06 },
  { name: 'travel' as const, start: 0.06, end: 0.24 },
  { name: 'impact' as const, start: 0.24, end: 0.4 },
  { name: 'linger' as const, start: 0.4, end: 1.4 },
];
const DURATION = 1.4;
/** Vapour: dense flat puffs laid along the line in three concentric bands (dark rim under a cream body under a
 * near-white core), spread along the path every step, so the trail is one lobed tube, not a chain of beads. Puffs laid
 * first die first, so the trail thins and goes from its start toward the target; the core goes before the body. */
const vapour = (id: string, size: [number, number], life: [number, number], rate: number, order: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: true, rate, bursts: [], maxParticles: Math.ceil(rate * 0.26),
  lifetime: life, speed: [0, 0.06], size, rotation: [0, 360], shape: { type: 'sphere', radius: 0.015 }, space: 'world',
  velocity: [0, 0.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.12, 1], [0.45, 1.1], [1, 0.3]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});
/** The round: re-spawned every frame on the head, aimed at `to`. */
const blade = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const,
  colorOverLifetime: [] };
const streak = (order: number): Emitter['render'] =>
  ({ mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'streak', blend: 'alpha', intensity: 1, cull: 'none', order });

// Draw order: puffs (vapour rim, lobes, muzzle puffs, back-blast, settle), small discs (chips, sparks); order 1 the
// vapour body, order 2 its core (each band its own order, so the bands never mix in one batch); order 4 the round and
// muzzle blades; order 5 the hit star.
const emitters: Emitter[] = [
  vapour('vapour_rim', [0.34, 0.38], [0.75, 1.0], 300, 0),
  vapour('vapour', [0.22, 0.26], [0.75, 1.0], 300, 1),
  vapour('vapour_core', [0.13, 0.15], [0.35, 0.55], 360, 2),
  {
    // Loose vapour lobes curling off the line, swelling, drifting up and shrinking away.
    id: 'lobes', phase: 'travel', anchor: 'projectile', loop: true, rate: 50, bursts: [], maxParticles: 14,
    lifetime: [0.5, 0.8], speed: [0.1, 0.3], size: [0.2, 0.28], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [0.7, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Muzzle: two puffs blown out sideways (up and down) at the muzzle.
    id: 'muzzle_puffs', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.3, 0.4], speed: [1.2, 1.6], size: [0.26, 0.32], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.04 }, space: 'world', velocity: [0.6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1.05], [1, 0.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Back-blast: dust puffs blown back out of the hit, along the line toward the shooter.
    id: 'backblast', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.3, 0.4], speed: [0.3, 0.8], size: [0.3, 0.42], bursts: [{ time: 0.01, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [-2.6, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: dust settling where it hit.
    id: 'settle', phase: 'linger', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.4, 0.5], speed: [0.1, 0.25], size: [0.3, 0.38], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [-0.3, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Exit spray: chips thrown out the far side, falling.
    id: 'chips', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.3, 0.42], speed: [0.8, 1.6], size: [0.07, 0.1], bursts: [{ time: 0.01, count: 9 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'local', velocity: [3, 1, 0], gravity: 10, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.75, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Metal sparks out the far side (no outline: sparks).
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.12, 0.18], speed: [1.5, 3], size: [0.055, 0.07], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [5, 0.6, 0], gravity: 6,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // The round: a small outlined hot blade.
  { id: 'round_outline', ...blade, size: 0.62, render: streak(4) },
  { id: 'round', ...blade, size: 0.48, render: streak(4) },
  {
    // Muzzle blade: a forward flash at the muzzle, outlined, ~2 frames.
    id: 'muzzle_outline', phase: 'anticipation', anchor: 'source', aim: true, ...once(), lifetime: 0.08, size: 0.95,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.35, 1.15], [1, 0.4]],
    render: streak(4),
  },
  {
    id: 'muzzle', phase: 'anticipation', anchor: 'source', aim: true, ...once(), lifetime: 0.08, size: 0.78,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.35, 1.15], [1, 0.4]],
    render: streak(4),
  },
  {
    // Hit: an outlined four-point star, popping past full size, ~2 frames.
    id: 'hit_outline', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.1, size: 0.95, rotation: 0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'hit', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.1, size: 0.76, rotation: 0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [0.6, 1], [1, 0.25]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
  },
];

export default defineEffect({
  id: 'projectile/sniper_trail',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
