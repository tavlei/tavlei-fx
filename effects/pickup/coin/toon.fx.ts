// pickup/coin, toon: marks a coin to collect and confirms the collection. Loop (idle): a flat banded gold token (dark
// brown outline, yellow rim, orange shade face) that reads on dark and light backgrounds. A cream glint pops on the
// face, then once per loop the token flips round its vertical axis (quad discs held at stepped angles up to 60 degrees,
// never edge-on), gold sparkles pop round the edge and a few motes drift up. Proc (collect): a cream star flash over an
// orange one, a light-gold ring that snaps out, the coin itself scale-pops to 1.2x and rises shrinking to nothing over
// three frames, gold stars fly out, then the coin scales back in from 0 (respawn).
// Element: the catalog cell is neutral, but a coin is gold by nature (critic round 1: "give the coin a gold palette"),
// so the token keeps its gold body under every element; neutral adds nothing on top. Numbers are art, tuned by eye on
// the renders (T18, the critic fixes of 2026-12-05, then rework-b-toon-2). Mobile budget (<= 6 draw calls): every
// star layer shares one batch (star, alpha, order 3), the pop shares the face's.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Gold bands, dark to light: outline brown, orange shade, yellow body, light yellow, cream glint. */
const G = ['#4a2406', '#d9761a', '#ffc12e', '#ffe27a', '#fff6d8'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.6;

/** Token bands, back to front: [id, size, colour, order]. */
const TOKEN = [
  ['outline', 0.5, G[0], 0],
  ['rim', 0.44, G[2], 1],
  ['face', 0.29, G[1], 2],
] as const;

/**
 * One flip per loop, late in the cycle: five stepped poses of `FLIP_STEP` from `FLIP_AT` (angles round the vertical
 * axis, never past 60 so the coin never thins to an edge-on hairline). The full face holds from the flip's end through
 * the wrap to the next flip (`FACE_CARRY`); a second face from `FACE_IN` covers the first cycle, where the carry does
 * not exist yet, so the coin is absent while the collect pop plays and scales back in (respawn) before it.
 */
const FLIP_AT = 1.17;
const FLIP_STEP = 0.066;
const FLIP_END = FLIP_AT + 5 * FLIP_STEP;
const FACE_IN = 0.72;
const POSES: [angle: number, slots: number[]][] = [
  [28, [0, 4]],
  [48, [1, 3]],
  [60, [2]],
];

const token: Emitter[] = TOKEN.flatMap(([id, size, color, order]): Emitter[] => [
  {
    // Carry: lands with the flip and holds through the wrap up to the next flip.
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: LOOP_END - 5 * FLIP_STEP + 0.01, speed: 0, size, rate: 0, bursts: [{ time: FLIP_END, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    // First cycle: takes over from the respawn and holds to the flip (in later cycles it lies under the carry).
    id: `${id}_in`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: FLIP_AT - FACE_IN + 0.01, speed: 0, size, rate: 0, bursts: [{ time: FACE_IN, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  ...POSES.map(([angle, slots]): Emitter => ({
    id: `${id}_flip${angle}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: FLIP_STEP, speed: 0, size, rate: 0,
    bursts: slots.map((s) => ({ time: FLIP_AT + s * FLIP_STEP, count: 1 })),
    rotation3d: [0, angle, 0],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
  })),
  {
    // Collect: the coin itself scale-pops to 1.2x, rises a little and shrinks to nothing over three frames.
    id: `${id}_pop`, phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.52, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [0, 0.7, 0],
    colorOverLifetime: bandsAt([[0, color, 1]]),
    sizeOverLifetime: [[0, 1], [0.15, 1.2], [0.42, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    // Respawn: the coin scales back in from 0 with a small overshoot, then the loop face takes over.
    id: `${id}_respawn`, phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.22, speed: 0, size, rate: 0, bursts: [{ time: 0.55, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, color, 1]]),
    sizeOverLifetime: [[0, 0], [0.6, 1.12], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
]);

export default defineEffect({
  id: 'pickup/coin',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'mobile' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters: [
    ...token,
    {
      // Glint: the focal beat. A big cream star pops on the face (scale pop), holds a moment and shrinks shut before
      // the flip, every 0.8 s.
      id: 'glint', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
      lifetime: 0.34, speed: 0, size: 0.44, rate: 0, bursts: [{ time: 0.8, count: 1 }, { time: FLIP_END, count: 1 }],
      shape: { type: 'sphere', radius: 0.04 }, space: 'local', rotation: [-8, 8],
      colorOverLifetime: bandsAt([[0, G[4], 1], [0.6, G[3], 1]]),
      sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.7, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    },
    {
      // Sparkles: small gold stars that pop in and out round the edge, stepping down to orange so they read on light.
      id: 'sparkles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: [0.3, 0.4], speed: 0, size: [0.12, 0.18], rate: 3.75, bursts: [{ time: FLIP_AT, count: 1 }],
      shape: { type: 'sphere', radius: 0.32 }, space: 'local', rotation: [-12, 12],
      colorOverLifetime: bandsAt([[0, G[4], 1], [0.4, G[3], 1], [0.75, G[1], 1]]),
      sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.4, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    },
    {
      // Motes: small dots drifting up, yellow stepping down to orange.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
      lifetime: [0.9, 1.2], speed: 0, size: [0.05, 0.07], rate: 4, bursts: [{ time: 0, count: 2 }],
      shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [0, 0.35, 0],
      colorOverLifetime: bandsAt([[0, G[3], 1], [0.5, G[2], 1], [0.8, G[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.8, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: an orange star a size up behind the flash, so the flash keeps its shape on a light background.
      id: 'flash_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.12, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, G[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.6]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    },
    {
      // Collect: a big cream star flashes for a couple of frames.
      id: 'flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.12, speed: 0, size: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, G[4], 1], [0.6, G[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.6]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    },
    {
      // Collect: a hard ring snaps out, stepping down from yellow to orange to brown so it reads on both backgrounds.
      id: 'ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.28, speed: 0, size: 1.2, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, G[3], 1], [0.5, G[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.35, 1.1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Collect: gold stars fly out, slow down, step down to orange and shrink away.
      id: 'stars', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.5, 0.6], speed: [2, 2.6], size: [0.2, 0.26], rate: 0, bursts: [{ time: 0.03, count: 7 }],
      shape: { type: 'circle', radius: 0.3 }, space: 'local', gravity: 2.5, rotation: [-15, 15],
      colorOverLifetime: bandsAt([[0, G[4], 1], [0.2, G[3], 1], [0.45, G[2], 1], [0.75, G[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.5, 1], [0.85, 0.6], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    },
    {
      // Collect, second wave: smaller stars pop off the rising token and float up, so f3-f6 keep a gold sparkle.
      id: 'stars_trail', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.4, 0.5], speed: [0.6, 1], size: [0.13, 0.17], rate: 0, bursts: [{ time: 0.22, count: 5 }],
      shape: { type: 'sphere', radius: 0.15 }, space: 'local', velocity: [0, 1.3, 0], rotation: [-15, 15],
      colorOverLifetime: bandsAt([[0, G[4], 1], [0.3, G[3], 1], [0.65, G[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.35, 1], [0.8, 0.7], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    },
  ],
});
