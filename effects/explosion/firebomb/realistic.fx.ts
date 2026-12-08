// explosion/firebomb, realistic (fire; damage): a fire bottle smashes on the ground. Anticipation: the glass bursts
// (pale shards and glints flung out, skipping on the ground) and a fan of amber fuel splashes out before it catches.
// Impact (a beat later): a short low white-hot flash, then the fuel vapour goes up in a low, wide, ragged fireball (a
// dozen overlapping warped, noise-eroded bits: dense middles white-yellow, bodies orange, rims soot) with hot knots on
// top and tongues rolling out low along the ground. The flung drops burn in flight and, where each lands, the fuel
// catches: a burning patch (flames from the generated fire clip on a desaturated blackbody ramp, a few copies coming
// and going) with a thin soot column rising off it. So the fire spreads outward over the ground and burns down
// unevenly. A thick sooty column, lit from the top and warmed from below by the fire, is fed from the pool while it
// burns, shears downwind, widens and thins out over seconds, outliving the fire; embers drift up through it; sparks
// and glass rain down; one subtle heat-haze quad; one soft noise-eroded scorch stays to the end; the ground is lit by
// the fire. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** taxonomy/element.yaml fire ramp, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const once = { loop: false, rate: 0, speed: 0 } as const;
const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Procedural volumetric flipbooks (tools/textures/procedural/burst_atlases.py), lit from the top, played once per life. */
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume clip from `start` (its first frames are a dot, so a column would start as a speck) to its end over the longest
 * life, never wrapping. */
const plumeFrom = (start: number, longest: number) => ({ cols: 8, rows: 8, mode: 'fps', fps: (63.5 - start) / longest, startFrame: start } as const);
/** The flame atlas: 64 frames at 28.981 fps (its provenance), started on a random frame. */
const FLAME_SHEET = { cols: 8, rows: 8, mode: 'fps', fps: 28.981, startFrame: [0, 63] } as const;
/** Flame clip brightness -> desaturated blackbody: soot-brown edges, red-brown, orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = g([[0, '#2e1c14', 1], [0.12, '#62240e', 1], [0.28, '#b4542a', 1], [0.45, '#e2944c', 1], [0.62, '#fccb84', 1], [0.8, '#fff4dc', 1]]);
/** Burst brightness -> blackbody that cools into soot: soot, red-brown, dull orange, pale yellow, white-yellow. */
const BURST_RAMP: Gradient = g([[0, '#3a2418', 1], [0.12, '#62341e', 1], [0.22, '#b85e2c', 1], [0.36, '#e8984a', 1], [0.52, '#f8c070', 1], [0.72, '#fde0a4', 1], [0.9, '#fff8e8', 1]]);
/** Plume brightness -> sooty warm greys, dark in the folds, lighter on the lit top. */
const SOOT: Gradient = g([[0, '#161210', 1], [0.3, '#26201c', 1], [0.55, '#3c3530', 1], [0.75, '#5c544c', 1], [0.9, '#857b72', 1], [1, '#a0968c', 1]]);

/** Impact: the fuel catches this long after the glass breaks. */
const T = 0.12;

// ---- one burning patch where a fuel drop lands (death sub emitters of `fuel`) ----
const patch: Emitter[] = [
  {
    // Scorch: a small soft burn under the patch, staying to the end.
    id: 'patch_scorch', sub: true, anchor: 'target', ...once, maxParticles: 14, lifetime: [3.9, 4.3], size: [0.7, 0.9],
    bursts: [{ time: 0.1, count: 1 }], rotation: [0, 360], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: g([[0, '#120c0a', 0], [0.1, '#120c0a', 0.7], [0.85, '#120c0a', 0.6], [1, '#120c0a', 0]]),
    sizeOverLifetime: [[0, 0.5], [0.1, 1], [1, 1.03]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Flames: a few copies of the fire clip coming and going on the patch, shorter and fewer as it burns down.
    id: 'patch_flames', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 64,
    lifetime: [0.7, 1.3], speed: [0, 0.05], size: [0.6, 0.95],
    bursts: [{ time: 0.02, count: 1 }, { time: 0.22, count: 1 }, { time: 0.55, count: 1 }, { time: 0.95, count: 1 }, { time: 1.3, count: 1 }],
    shape: { type: 'circle', radius: 0.14 }, space: 'world', velocity: [0.04, 0.14, 0],
    colorOverLifetime: white([[0, 0], [0.12, 0.95], [0.6, 0.85], [1, 0]]),
    sizeOverLifetime: [[0, 0.55], [0.2, 1], [0.7, 0.95], [1, 0.55]],
    textureSheet: FLAME_SHEET,
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Soot rising off the patch, leaning downwind and joining the main column.
    id: 'patch_smoke', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 64, lifetime: [2.0, 2.6],
    speed: [0.02, 0.1], size: [0.6, 0.9], rotation: [-25, 25],
    bursts: [{ time: 0.15, count: 1 }, { time: 0.4, count: 1 }, { time: 0.7, count: 1 }, { time: 1.0, count: 1 }, { time: 1.35, count: 1 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0.12, 0.6, 0],
    colorOverLifetime: white([[0, 0], [0.08, 0.8], [0.6, 0.7], [1, 0]]), sizeOverLifetime: [[0, 0.45], [1, 1.9]],
    textureSheet: plumeFrom(10, 2.6),
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
];

/** A fireball copy: the burst clip played once (fire, then cooling to a soot ball that thins out). */
const BALL_START = 4;
/** Clip frames per second: slow, so the fire part of the clip holds ~1 s; the soot end is left to the smoke plumes. */
const BALL_FPS = 15;
const ball = (id: string, time: number, life: number, size: number, v: [number, number, number], rot: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: life, size, rotation: rot,
  bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: v,
  colorOverLifetime: white([[0, 1], [0.45, 0.95], [0.72, 0.4], [0.9, 0]]), sizeOverLifetime: [[0, 0.8], [0.25, 1], [1, 1.2]],
  // Starts a few frames in (the clip's first frames are a dot); the life ends before the clip does, so it never wraps.
  textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: BALL_FPS, startFrame: BALL_START },
  render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst' },
});

/** Phase starts (s); must match `phases` below. */
const PHASES = [['impact', T], ['hold', 0.5], ['linger', 1.4], ['dissipation', 2.8]] as const;
const DURATION = 5.0;
/**
 * A phase emitter emits only within its phase (the runtime sets its duration to the phase length), so a layer whose
 * bursts run on for seconds is split into one copy per phase, each with its own bursts. Burst times here are seconds
 * after the impact; copies are named `<id>`, `<id>_hold`, `<id>_linger`, `<id>_dissipation`.
 */
const spread = (e: Emitter): Emitter[] => PHASES.flatMap(([name, start], i) => {
  const end = i + 1 < PHASES.length ? PHASES[i + 1]![1] : DURATION;
  const bursts = e.bursts.map((b) => ({ ...b, time: +(b.time + T - start).toFixed(4) })).filter((b) => b.time >= 0 && b.time < end - start);
  if (!bursts.length) return [];
  return [{ ...e, id: name === 'impact' ? e.id : `${e.id}_${name}`, phase: name, bursts }];
});

const emitters: Emitter[] = [
  // ---- smoke (behind everything that burns) ----
  ...spread({
    // The main column: plume copies (lit from the top: pale tops, dark undersides) fed from the pool every ~0.25 s
    // while it burns, each rising and leaning downwind (+x), so the column stays joined to the fire and shears over;
    // the late ones are smaller as the fire dies. The clip thins and breaks up at its end, so nothing pops.
    id: 'smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14, lifetime: [3.0, 3.5],
    speed: [0.05, 0.2], size: [1.3, 1.8], rotation: [-25, 25],
    bursts: [0.4, 0.62, 0.85, 1.1, 1.35, 1.6, 1.85, 2.1].map((time) => ({ time, count: 1 })),
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0.2, 0.52, 0.05],
    colorOverLifetime: white([[0, 0], [0.15, 0.95], [0.7, 0.85], [1, 0]]),
    sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.5]],
    textureSheet: plumeFrom(10, 3.5),
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  }),
  ...spread({
    // Smoulder: after the flames, thin wisps keep rising off the scorch, so the column stays rooted as it thins.
    id: 'smoulder', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8, lifetime: [1.6, 2.0],
    speed: [0.02, 0.08], size: [0.7, 1.0], rotation: [-25, 25],
    bursts: [2.2, 2.5, 2.8, 3.1].map((time) => ({ time, count: 1 })),
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.2, 0.58, 0],
    colorOverLifetime: white([[0, 0], [0.1, 0.6], [0.6, 0.45], [1, 0]]), sizeOverLifetime: [[0, 0.4], [1, 1.8]],
    textureSheet: plumeFrom(16, 2.0),
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  }),
  ...spread({
    // Fire-lit underside: a warm, noise-broken glow on the foot of the column while the ground flames burn.
    id: 'underglow', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10, lifetime: [0.8, 1.1],
    speed: [0.05, 0.15], size: [1.3, 1.7], rotation: [0, 360],
    bursts: [0.2, 0.45, 0.7, 0.95, 1.2, 1.5].map((time) => ({ time, count: 1 })),
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0.15, 0.55, 0],
    colorOverLifetime: g([[0, '#c8602a', 0], [0.25, '#c8602a', 0.22], [0.7, '#8a3a1c', 0.12], [1, '#5a2410', 0]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'cloud', order: -1 },
  }),
  // ---- ground: the scorch ----
  {
    // Scorch: one soft dark burn in the middle (no hard rim, no overlapping marks), laid under everything, to the end.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 4.8, size: 2.8,
    bursts: [{ time: 0.02, count: 1 }], rotation: 25, shape: { type: 'point' }, space: 'world',
    colorOverLifetime: g([[0, '#120c0a', 0], [0.08, '#120c0a', 0.85], [0.85, '#120c0a', 0.75], [1, '#120c0a', 0]]),
    sizeOverLifetime: [[0, 0.5], [0.08, 1], [1, 1.03]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  // ---- anticipation: the glass breaks and the fuel splashes ----
  {
    // Fuel: amber drops flung out in low uneven arcs; they catch in flight and, where each lands, its patch burns.
    id: 'fuel', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: 1.5, speed: [2.8, 4.6], size: [0.05, 0.08], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'cone', angle: 78, radius: 0.1 }, space: 'world', velocity: [0.1, 0.4, 0.2], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    colorOverLifetime: g([[0, '#c89a58', 0.8], [0.06, '#d89048', 0.9], [0.1, F[3], 1], [0.3, F[2], 1], [1, F[1], 1]]),
    trail: { lifetime: 0.2, width: [[0, 0], [0.5, 0.7], [1, 1]], colorOverTrail: g([[0, F[1], 0], [0.5, F[2], 0.5], [1, F[3], 0.9]]), minVertexDistance: 0.02 },
    subEmitters: patch.map((e) => ({ trigger: 'death' as const, emitter: e.id })),
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Glass: pale angular shards flung out, tumbling down under gravity and skipping on the ground.
    id: 'glass', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 26, lifetime: [1.3, 1.8],
    speed: [2.2, 4.2], size: [0.08, 0.14], bursts: [{ time: 0, count: 24 }], rotation: [0, 360],
    shape: { type: 'cone', angle: 60, radius: 0.08 }, space: 'world', velocity: [-0.25, 1.6, 0.1], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.25 },
    colorOverLifetime: g([[0, '#eef6f4', 1], [0.15, '#c0d0cc', 0.95], [0.6, '#8a9a96', 0.9], [1, '#66726f', 0]]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Glints: the breaking glass catching the light, short pale streaks for a few frames.
    id: 'glints', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 12, lifetime: [0.14, 0.24],
    speed: [2.5, 4.5], size: [0.025, 0.04], bursts: [{ time: 0, count: 10 }], shape: { type: 'cone', angle: 75, radius: 0.05 },
    space: 'world', gravity: 6, colorOverLifetime: g([[0, '#ffffff', 1], [0.5, '#e0f0ff', 0.8], [1, '#c0d0d8', 0]]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Wick: the burning rag, a small flame at the break that sets the fuel off.
    id: 'wick', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: T + 0.04, size: 0.4,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: white([[0, 0.9], [0.7, 1], [1, 0]]), textureSheet: FLAME_SHEET,
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  // ---- impact: ignition ----
  {
    // Heat haze: one large subtle quad over the fire.
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 2.0, size: 3.0,
    bursts: [{ time: 0.05, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0.05, 0.6, 0],
    colorOverLifetime: white([[0, 0], [0.15, 1], [0.7, 0.7], [1, 0]]), sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // Fireball: the fuel vapour going up, low and wide. A big main ball climbing, a squat one rolling out to the left
  // along the ground, a smaller later one kicked to the right and toward the camera; all cool to soot and thin out.
  ball('fireball_l', 0.01, 0.75, 1.9, [-0.8, 0.3, -0.15], 200),
  ball('fireball_r', 0.07, 0.7, 1.5, [0.75, 0.45, 0.3], 110),
  ball('fireball', 0, 0.95, 2.7, [0.1, 0.7, 0], 0),
  ...spread({
    // The main flames: the fuel in the middle burning on after the fireball, the last fire to go.
    id: 'flames', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.9, 1.4], speed: [0, 0.05], size: [0.85, 1.2],
    bursts: [{ time: 0.08, count: 2 }, { time: 0.45, count: 1 }, { time: 0.8, count: 1 }, { time: 1.2, count: 1 }, { time: 1.6, count: 1 }],
    shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0.05, 0.14, 0],
    colorOverLifetime: white([[0, 0], [0.12, 0.95], [0.6, 0.85], [1, 0]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.7, 0.95], [1, 0.55]],
    textureSheet: FLAME_SHEET,
    render: { mode: 'billboard', texture: FLAME, blend: 'alpha', intensity: 1, material: 'clip' },
  }),
  {
    // Flash: a few small noise-broken white-hot shards low over the break for one or two frames, not a disc.
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    lifetime: [0.07, 0.11], speed: [0.4, 1.0], size: [0.4, 0.6], rotation: [0, 360], shape: { type: 'sphere', radius: 0.18 },
    space: 'world', velocity: [0, 1.4, 0], colorOverLifetime: g([[0, '#ffffff', 1], [0.4, F[4], 0.9], [1, F[3], 0]]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, material: 'cloud', order: 1 },
  },
  {
    // Sparks: a few hot streaks spat out with the whoosh in uneven jets, falling and skipping.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 50, lifetime: [0.6, 1.1],
    speed: [2.4, 5.0], size: [0.026, 0.04], bursts: [{ time: 0, count: 22 }, { time: 0.06, count: 14 }, { time: 0.3, count: 8 }],
    shape: { type: 'cone', angle: 55, radius: 0.2 }, space: 'world', velocity: [0.7, 0.8, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: g([[0, '#ffffff', 1], [0.12, F[4], 1], [0.45, F[3], 1], [0.85, F[2], 0.9], [1, F[1], 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.4, order: 1 },
  },
  ...spread({
    // Embers: glowing flecks lifted by the fire, wandering up into the smoke and winking out.
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30, lifetime: [1.4, 2.2],
    speed: [0.2, 0.6], size: [0.024, 0.036], bursts: [{ time: 0.15, count: 9 }, { time: 0.6, count: 9 }, { time: 1.2, count: 9 }],
    shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0.25, 1.0, 0], gravity: -0.1,
    noise: { strength: 0.5, frequency: 1.6, scrollSpeed: 0.6, octaves: 2 },
    colorOverLifetime: g([[0, F[4], 0], [0.08, F[3], 1], [0.6, F[2], 0.9], [1, F[1], 0]]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.4, order: 1 },
  }),
  ...patch,
];

export default defineEffect({
  id: 'explosion/firebomb',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 4,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.5 },
    { name: 'hold', start: 0.5, end: 1.4 },
    { name: 'linger', start: 1.4, end: 2.8 },
    { name: 'dissipation', start: 2.8, end: DURATION },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // Flash shards: additive light torn by noise.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.6, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.4, scroll: [0, 0.05], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#ffd9a0' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Fireball clip: its brightness picks a blackbody ramp that cools into soot.
    // Noise eats the edges as the alpha falls, so a fading ball breaks up instead of turning into a flat see-through panel.
    burst: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'noise', scale: 0.5, scroll: [0, 0.15], octaves: 3, seed: 31 },
      { node: 'ramp', input: 'luma', gradient: BURST_RAMP },
      { node: 'dissolve', from: 0, to: 0.45, edge: 0.3, edgeColor: '#4a2a1a' },
      { node: 'soft', distance: 0.35 },
    ] },
    // Flame clip: its brightness picks the blackbody ramp.
    clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.25 }] },
    // Smoke clip: its brightness picks sooty greys (lit top lighter, folds darker).
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.5 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [
    { id: 'ignite', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 7], [0.5, 4.5], [1, 3.6]], range: 7 },
    { id: 'burn', anchor: 'target', phase: 'hold', color: '#e8a468', intensity: [[0, 3.6], [0.2, 2.9], [0.45, 3.4], [0.7, 2.6], [1, 2.8]], range: 6 },
    { id: 'burn_down', anchor: 'target', phase: 'linger', color: '#d89a68', intensity: [[0, 2.8], [0.3, 2.0], [0.6, 2.2], [1, 0.3]], range: 5 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 22, seconds: 0.2 }] },
});
