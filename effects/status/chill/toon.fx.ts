// status/chill, toon, ice: a chilled unit. Loop: a flat frost patch lies on the ground round the feet (a slate outline
// disc under a pale ice disc, held steady), one thin frost ring at a time spreads out from the feet on a steady beat,
// ice shards keep regrowing one spot at a time round the rim of the patch, a few outlined frost puffs sink round the
// body, and hexagonal snowflakes drift down. Flakes, puffs and shards are sprites with baked value bands (dark outline,
// mid band, pale core; tools/textures/frost.py), so they read on light ground too. Nothing covers the unit. Proc (the
// chill lands): a small pale star flash at the body, a wide ground ring that spreads and thins over three frames, a puff
// of frost and ice shards flung out. Outro: the patch shrinks away and the last flakes fall. Ground layers fall from the
// body anchor (y 1) unseen and stop on the ground (collision), then show. Every layer leaves by shrinking or a stepped
// alpha band, never a soft fade. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ramp of ice, dark to light. */
const ICE = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
/** Neutral: a cool slate ramp (dark outline, mid body, pale and a thin near-white core), so the grey variant keeps its
 * value steps and reads on light ground; a pure-grey copy of the ice would wash out there. */
const SLATE = ['#1e2733', '#46586c', '#7d90a5', '#aebdcc', '#f3f6f9'] as const;
type Ramp = typeof ICE | typeof SLATE;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Frost sprites with baked value bands (dark outline, mid band, pale core; tools/textures/frost.py): the element
 * colour multiplies them, so flakes, puffs and shards keep an outline and read on light ground in every element. */
const FLAKE = { file: 'textures/toon/frost_flake.png' } as const;
const PUFF = { file: 'textures/toon/frost_puff.png' } as const;
const SHARD = { file: 'textures/toon/frost_shard.png' } as const;

const LOOP_END = 1.8;
const END = 2.4;
/** Ground layers drop from the anchor (1 m up) at this speed, unseen, and stop on the ground. */
const DROP = 14;
const landedAt = (life: number) => Math.ceil((1 / DROP / life) * 100) / 100 + 0.01;
const toGround = { velocity: [0, -DROP, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };

/** A held ground layer: identical short-lived copies, so it holds still through the loop seam. */
const held = (id: string, size: number, gradient: Gradient, texture: 'disc' | 'ring_hard', order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
  lifetime: 0.3, speed: 0, size, rate: 20, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...toGround,
  colorOverLifetime: gradient,
  sizeOverLifetime: [[0, 0], [landedAt(0.3), 0], [landedAt(0.3) + 0.01, 1], [1, 1]],
  render: { mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order },
});

/** The frost ring: one at a time (lifetime = beat), spreading from the feet and thinning in stepped bands. */
const BEAT = 0.9;
const ring = (id: string, size: number, gradient: Gradient, order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
  lifetime: BEAT, speed: 0, size, rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...toGround,
  colorOverLifetime: gradient,
  sizeOverLifetime: [[0, 0], [landedAt(BEAT), 0], [landedAt(BEAT) + 0.01, 0.62], [0.5, 0.9], [1, 1.1]],
  render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order },
});

const flakes = (id: string, size: Emitter['size'], gradient: Gradient, order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
  lifetime: [1.1, 1.4], speed: 0, size, rate: 20 / 9, bursts: [{ time: 0, count: 2 }],
  shape: { type: 'sphere', radius: 0.7 }, space: 'world', velocity: [0, -0.4, 0], rotation: [0, 90],
  noise: { strength: 0.35, frequency: 1.2, scrollSpeed: 0.6, octaves: 1 },
  colorOverLifetime: gradient,
  sizeOverLifetime: [[0, 0], [0.06, 1.3], [0.14, 1], [0.8, 0.9], [1, 0]],
  render: { mode: 'billboard', texture: FLAKE, blend: 'alpha', intensity: 1, order },
});

/** Ice shards round the rim of the patch: each spot regrows a shard once a beat, the spots' phases spread evenly over
 * the beat (the carrier's travel time sets the delay), so a shard grows in over ~2 frames as the old one at its spot
 * shrinks, and the ring as a whole stays steady (never pops as a group). Fixed spots, a period of one beat: the loop
 * repeats exactly. */
const RIM: [angle: number, size: number][] = [[10, 1], [62, 0.8], [118, 1.1], [170, 0.85], [215, 1], [265, 0.75], [312, 0.95]];
const SHARD_SIZE = 0.4;
const hidden = bandsAt([[0, '#ffffff', 0]]);
const rimCarrier = (i: number, [deg, k]: [number, number]): Emitter => {
  const life = Math.round((0.05 + (i * BEAT) / RIM.length) * 60) / 60;
  const a = (deg * Math.PI) / 180;
  const h = (SHARD_SIZE * k) / 2;
  return {
    id: `rim${i}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: life, speed: 0, size: 0.01, rate: 1 / BEAT, bursts: [],
    shape: { type: 'point' }, space: 'world', velocity: carry([0.6 * Math.cos(a), h * 0.9 - 1, 0.6 * Math.sin(a)], life),
    colorOverLifetime: hidden,
    subEmitters: [{ trigger: 'death', emitter: k > 0.9 ? 'shard_big' : 'shard' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  };
};
const shard = (id: string, size: number, gradient: Gradient): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 8,
  lifetime: BEAT, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world',
  colorOverLifetime: gradient,
  sizeOverLifetime: [[0, 0], [0.2, 1.1], [0.28, 1], [0.74, 1], [1, 0]],
  render: { mode: 'billboard', texture: SHARD, blend: 'alpha', intensity: 1, order: 2 },
});

const build = (P: Ramp): Emitter[] => [
  // Frost patch on the ground: slate outline disc under a pale ice disc.
  held('patch_back', 1.25, bandsAt([[0, P[1], 0.9]]), 'disc', -3),
  held('patch', 1.12, bandsAt([[0, P[3], 0.75]]), 'disc', -2),
  // The spreading frost ring, a slate outline ring under a pale one, one pair per beat.
  ring('ring_back', 1.72, bandsAt([[0, P[1], 1], [0.55, P[1], 0.6], [0.8, P[1], 0]]), -1),
  ring('ring', 1.64, bandsAt([[0, P[4], 1], [0.3, P[3], 1], [0.6, P[2], 0.8], [0.85, P[2], 0]]), 0),
  // Ice shards sprouting round the rim of the patch, each beat.
  shard('shard', SHARD_SIZE * 0.85, bandsAt([[0, P[4], 1], [0.6, P[3], 1]])),
  shard('shard_big', SHARD_SIZE * 1.05, bandsAt([[0, P[4], 1], [0.6, P[3], 1]])),
  ...RIM.map((r, i) => rimCarrier(i, r)),
  {
    // Cold air sinking round the body: a few small frost puffs (outlined), drifting down and shrinking away.
    id: 'sink', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [1.0, 1.2], speed: 0, size: [0.2, 0.28], rate: 40 / 9, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'circle', radius: 0.6 }, space: 'world', velocity: [0, -0.4, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, P[4], 0.9], [0.5, P[3], 0.85]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, order: 1 },
  },
  // Hexagonal snowflakes, outlined, in two sizes.
  flakes('flakes', [0.26, 0.32], bandsAt([[0, P[4], 1], [0.5, P[3], 1]]), 3),
  flakes('flakes_mid', [0.17, 0.22], bandsAt([[0, P[3], 1], [0.6, P[2], 1]]), 3),

  // Proc: the chill lands.
  {
    // A dark outline star behind the white flash, so the peak frame reads on light ground too.
    id: 'proc_flash_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.18, speed: 0, size: 0.95, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'proc_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.18, speed: 0, size: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.4, P[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 6 },
  },
  {
    id: 'proc_ring_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.55, speed: 0, size: 2.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...toGround,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.5, P[1], 0.6], [0.75, P[1], 0]]),
    sizeOverLifetime: [[0, 0], [landedAt(0.55), 0], [landedAt(0.55) + 0.01, 0.3], [0.35, 0.85], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'proc_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.55, speed: 0, size: 2.4, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...toGround,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, P[3], 1], [0.5, P[2], 0.8], [0.75, P[2], 0.45]]),
    sizeOverLifetime: [[0, 0], [landedAt(0.55), 0], [landedAt(0.55) + 0.01, 0.3], [0.35, 0.85], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    // A short frost puff at the body: outlined lobes, gone by shrinking.
    id: 'proc_puff', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.35, 0.5], speed: [0.6, 1.1], size: [0.3, 0.4], rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, P[3], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.45, 1], [1, 0]],
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'proc_shards', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.35, 0.45], speed: [2.4, 3.4], size: [0.1, 0.13], rate: 0, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', gravity: 3,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.4, P[3], 1], [0.75, P[2], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.2], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1, order: 6 },
  },

  // Outro: the patch shrinks away, the last flakes fall.
  {
    id: 'out_patch_back', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.55, speed: 0, size: 1.25, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...toGround,
    colorOverLifetime: bandsAt([[0, P[1], 0.9]]),
    sizeOverLifetime: [[0, 1], [0.5, 0.7], [1, 0]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 },
  },
  {
    id: 'out_patch', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.55, speed: 0, size: 1.12, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...toGround,
    colorOverLifetime: bandsAt([[0, P[3], 0.75]]),
    sizeOverLifetime: [[0, 1], [0.5, 0.7], [1, 0]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    id: 'out_flakes', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: [0.45, 0.55], speed: 0, size: [0.18, 0.24], rate: 0, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', velocity: [0, -0.5, 0], rotation: [0, 90],
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.5, P[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: FLAKE, blend: 'alpha', intensity: 1, order: 3 },
  },
];

const grads = (P: Ramp): Record<string, Gradient> => Object.fromEntries(build(P).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'status/chill',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: {
    ice: { gradients: grads(ICE) },
    neutral: { gradients: grads(SLATE) },
  },
  emitters: build(ICE),
});
