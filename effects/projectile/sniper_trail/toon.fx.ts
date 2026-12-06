// projectile/sniper_trail, toon: a high-speed round from `from` to `to` that leaves a long straight vapour trail
// (damage intensity, physical). Anticipation: a forward muzzle blade and two puffs blown out sideways at the muzzle.
// Travel (fast, two frames): a small hot blade (the round) and behind it one thin straight ribbon in three hard bands
// (dark rim, cream body, near-white core), built from flat-shaded cylinder segments laid every step (beam/laser's tube
// technique, so straight hard edges), both ends tapered by cone caps, snapping in thin right behind the round. The core
// goes first; the body cools cream to pale blue-grey, and the line goes group by group from the muzzle toward the
// target: segments shrink, drift apart and each dies into a small rising wisp of lobed puffs (a dissolving vapour, no rod). Impact (its
// own: a punch-through, no ring): an outlined four-point hit star, a cone of dust puffs blown back toward the shooter,
// an exit spray of chips and metal sparks out the far side. Linger: the trail going from its start, dust settling.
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
/** Cooling vapour: a pale warm cream between the hot body and the cool pale wisp. */
const CREAM = '#dcc8a8';
/** Cooled vapour, dark to light: a cool slate rim (dark enough to read on the light background) and pale blue-grey. */
const VAPOUR = ['#56677a', '#8fa0b2', '#b6c4d2', '#d4dfe9'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  ...Object.fromEntries([0, 1, 2, 3, 4].flatMap((i) => [
    [`trail_rim_${i}`, bandsAt([[0, p[1], 1], [0.4, VAPOUR[0], 1]])],
    [`trail_${i}`, bandsAt([[0, p[3], 1], [0.3, CREAM, 1], [0.55, VAPOUR[2], 1]])],
  ])),
  trail_core: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  wisp: bandsAt([[0, VAPOUR[2], 1], [0.35, VAPOUR[1], 0.85], [0.7, VAPOUR[1], 0.5]]),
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
/** Length (m) of one trail segment. The round lays one segment per 1/60 s step (~0.19 m apart at its speed), so
 * neighbours overlap and the band reads as one straight ribbon; late in its life a segment shrinks, so gaps open. */
const SEG = 0.27;
/** A flat-shaded segment laid behind the round: rotation3d z 90 lays the cone's +Y along -X (back toward the shooter,
 * so `top` is the muzzle side), x -90 turns it about its axis so the camera sees the middle of the `disc` mask's u range
 * (straight edges); the same technique as beam/laser's tube. A cap is a cone, tapering the trail's two ends. */
const seg = (top: number, bottom: number, height = SEG) =>
  ({ procedural: 'cone' as const, radiusBottom: bottom, radiusTop: top, height, segments: 16 });
/** The trail is laid in GROUPS along the path (steps of the travel phase, 1/60 s each, from the muzzle out). Each group
 * lives longer than the one before it, so the line goes from the muzzle toward the target over frames 5-10. The two end
 * steps are cones (`top`/`bottom`: radius scale at the muzzle / target side), so both ends taper to a point. Late in
 * life each segment shrinks and drifts (`lift`: a per-group gravity, so groups part up/down slowly, not from birth),
 * then dies into a lobed vapour wisp that rises and fades: the rod breaks into a string of soft bits, never a pipe. */
const GROUPS = [
  { steps: [0], life: 0.5, top: 0.12, bottom: 0.66, len: 0.36, lift: -0.15 },
  { steps: [1, 2, 3], life: 0.58, top: 0.72, bottom: 0.72, len: SEG, lift: -0.2 },
  { steps: [4, 5, 6], life: 0.68, top: 0.86, bottom: 0.86, len: SEG, lift: 0.1 },
  { steps: [7, 8, 9], life: 0.78, top: 1, bottom: 1, len: SEG, lift: -0.18 },
  { steps: [10], life: 0.86, top: 1, bottom: 0.15, len: 0.36, lift: 0.08 },
] as const;
/** One band of one group: a world-space segment per step, left where the round was. It snaps in thin right behind the
 * round (so the ribbon tapers to the head), holds its width (neighbours stay joined), then shrinks and drifts apart. */
const band = (id: string, r: number, g: (typeof GROUPS)[number], order: number, wisp: boolean): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: false, rate: 0, bursts: g.steps.map((k) => ({ time: (k + 0.5) / 60, count: 1 })),
  maxParticles: 4, // the body outlives its rim a touch, so a dying segment never leaves a bare dark rim block (the wisp covers it)
  lifetime: wisp ? [g.life, g.life + 0.08] : [g.life + 0.04, g.life + 0.1], speed: [0.01, 0.03], size: 1, rotation3d: [-90, 0, 90],
  shape: { type: 'point' }, space: 'world', gravity: g.lift, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.45], [0.05, 1.12], [0.1, 1], [0.55, 1], [1, 0.74]],
  render: { mode: 'mesh', mesh: seg(r * g.top, r * g.bottom, g.len), texture: 'disc', blend: 'alpha', intensity: 1, order },
  ...(wisp ? { subEmitters: [{ trigger: 'death' as const, emitter: 'wisp' }] } : {}),
});
/** The round: re-spawned every frame on the head, aimed at `to`. */
const blade = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 60, bursts: [],
  maxParticles: 4, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const,
  colorOverLifetime: [] };
const streak = (order: number): Emitter['render'] =>
  ({ mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'streak', blend: 'alpha', intensity: 1, cull: 'none', order });

// Draw order: order 0 the trail rim meshes and the puffs and small discs; order 1 the trail body, order 2 its core (each
// band its own order, so the bands never mix); order 4 the round and muzzle blades; order 5 the hit star.
const emitters: Emitter[] = [
  // The trail: one straight ribbon in three hard bands (dark rim, cream body cooling to pale blue-grey, near-white core
  // that goes first), laid in groups that go one after another from the muzzle end, each segment dying into a wisp.
  ...GROUPS.flatMap((g, i) => [band(`trail_rim_${i}`, 0.078, g, 0, true), band(`trail_${i}`, 0.046, g, 1, false)]),
  {
    id: 'trail_core', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 16,
    lifetime: [0.44, 0.48], speed: 0, size: 1, rotation3d: [-90, 0, 90], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.08, 1.1], [0.15, 1], [0.8, 1], [1, 0.6]],
    render: { mode: 'mesh', mesh: seg(0.02, 0.02), texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // The wisp each segment dies into: three small lobed puffs that bloom a little, rise, drift apart and shrink away.
    id: 'wisp', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 60, lifetime: [0.32, 0.46],
    speed: [0.06, 0.2], size: [0.13, 0.2], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.28, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.25, 1.15], [0.6, 0.95], [1, 0.3]],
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
