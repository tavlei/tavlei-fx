// status/chill, toon, ice: a chilled unit. Loop: a flat frost patch lies on the ground round the feet (a slate outline
// disc under a pale ice disc, held steady), one thin frost ring at a time spreads out from the feet on a steady beat,
// small frost crystals twinkle on the patch, a few small see-through frost wisps sink round the body, and a few
// snowflake stars drift down (pale ones for dark ground, mid-cyan ones for light ground). Nothing covers the unit: the
// chill reads as a frost aura round it. Proc (the chill lands): a white star flash at the body, a wide ground ring that
// spreads and thins over three frames, a puff of frost and ice shards flung out. Outro: the patch shrinks away and the
// last flakes fall. Ground layers fall from the body anchor (y 1) unseen and stop on the ground (collision), then
// show. Every layer leaves by shrinking or a stepped alpha band, never a soft fade. Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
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
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
});

const build = (P: Ramp): Emitter[] => [
  // Frost patch on the ground: slate outline disc under a pale ice disc.
  held('patch_back', 1.25, bandsAt([[0, P[1], 0.9]]), 'disc', -3),
  held('patch', 1.12, bandsAt([[0, P[3], 0.75]]), 'disc', -2),
  // The spreading frost ring, a slate outline ring under a pale one, one pair per beat.
  ring('ring_back', 1.72, bandsAt([[0, P[1], 1], [0.55, P[1], 0.6], [0.8, P[1], 0]]), -1),
  ring('ring', 1.64, bandsAt([[0, P[4], 1], [0.3, P[3], 1], [0.6, P[2], 0.8], [0.85, P[2], 0]]), 0),
  {
    // Frost crystals on the patch: small stars that pop up, hold and shrink away.
    id: 'crystals', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [0.6, 0.8], speed: 0, size: [0.13, 0.18], rate: 50 / 9, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'cone', angle: 0, radius: 0.5 }, space: 'world', ...toGround,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]),
    sizeOverLifetime: [[0, 0], [landedAt(0.6), 0], [landedAt(0.6) + 0.05, 1.4], [0.3, 1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Cold air sinking round the body: a few small pale frost wisps, see-through, drifting down and shrinking away.
    id: 'sink', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
    lifetime: [1.0, 1.2], speed: 0, size: [0.2, 0.28], rate: 40 / 9, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'circle', radius: 0.6 }, space: 'world', velocity: [0, -0.4, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, P[3], 0.6], [0.5, P[2], 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Snowflakes: pale ones read on dark ground, mid-cyan ones on light ground.
  flakes('flakes', [0.2, 0.26], bandsAt([[0, P[4], 1], [0.5, P[3], 1]]), 3),
  flakes('flakes_mid', [0.16, 0.22], bandsAt([[0, P[2], 1], [0.6, P[1], 1]]), 3),

  // Proc: the chill lands.
  {
    // A dark outline star behind the white flash, so the peak frame reads on light ground too.
    id: 'proc_flash_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 5 },
  },
  {
    id: 'proc_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, P[4], 1]]),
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
    // A short frost puff at the body: pale front lobes, gone by shrinking.
    id: 'proc_puff', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.35, 0.5], speed: [0.6, 1.1], size: [0.3, 0.4], rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, P[3], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.45, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 5 },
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
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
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
