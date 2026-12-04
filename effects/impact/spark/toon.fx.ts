// impact/spark, toon: a basic physical hit where it lands. A one-frame pinch, a hard white flash disc with a warm
// outer band and a dark backing (reads on light ground too), a four-point star, a thin hard ring, long stretched sparks
// that fall and bounce on the ground and wink out with a glint (sub emitter on death), and lobed dust puffs that
// break up with a stepped dissolve. Numbers are art, tuned by eye on the rig sheets (T16); none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { bands, bandsAt, PHYSICAL, type Palette } from '../../_lib/toon';

/** Grey-brown dust (element look: dust), lighter than ramp stop 1 so it reads on dark ground. */
const DUST = '#a08c7a';

const gradients = (p: Palette): Record<string, Gradient> => ({
  pinch: bands([[p[4], 1]]),
  flash_back: bands([[p[0], 0.7]]),
  flash_outer: bands([[p[3], 1]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
  star: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  ring_back: bands([[p[1], 0.75]]),
  ring: bandsAt([[0, p[4], 1], [0.4, p[3], 0.8], [0.75, p[2], 0.5]]),
  sparks: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1]]),
  glint: bands([[p[3], 0.8], [p[2], 0.6]]),
  debris: bands([[DUST, 1], [p[1], 1]]),
  smoke: bandsAt([[0, DUST, 1], [0.45, p[1], 1]]),
});

const emitters: Emitter[] = [
  {
    // anticipation: the contact point pinches in for one frame before the flash
    id: 'pinch', phase: 'anticipation', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.07, speed: 0, size: 0.22, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.5 },
  },
  {
    // dark backing behind the flash: gives the white flash a silhouette on light backgrounds (toon outline)
    id: 'flash_back', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.09, speed: 0, size: 0.95, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash_outer', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.09, speed: 0, size: 0.85, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.2 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.09, speed: 0, size: 0.6, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.8]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 2 },
  },
  {
    // two four-point stars at random turns: an uneven eight-point star burst that pops and shrinks
    id: 'star', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: [0.14, 0.18], speed: 0, size: [1, 1.2], rotation: [0, 90], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'additive', intensity: 1.6 },
  },
  {
    // dark band just outside the ring: keeps its silhouette on light backgrounds
    id: 'ring_back', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 1.34, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 1.25, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.5, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'additive', intensity: 1.3 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 24,
    lifetime: [0.35, 0.5], speed: [2.5, 4.2], size: [0.07, 0.1], rate: 0, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0.4]],
    gravity: 9,
    collision: { plane: 'ground', bounce: 0.5, dampen: 0.2, lifetimeLoss: 0.5 },
    subEmitters: [{ trigger: 'death', emitter: 'glint' }],
    render: { mode: 'stretched', stretch: 0.1, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // a spark winks out with a tiny four-point glint
    id: 'glint', sub: true, anchor: 'target', loop: false, maxParticles: 24,
    lifetime: 0.08, speed: 0, size: [0.12, 0.16], rotation: [0, 90], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'additive', intensity: 1 },
  },
  {
    // low-poly chunks (three-sided cones) knocked off the surface: tumble out, fall and bounce
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, maxParticles: 6,
    lifetime: [0.45, 0.6], speed: [1.8, 3], size: [0.12, 0.16], rate: 0, bursts: [{ time: 0, count: 5 }],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.12, 1], [0.8, 1], [1, 0]],
    gravity: 9,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.4, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.6, radiusTop: 0, height: 0.9, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 5,
    lifetime: [0.35, 0.45], speed: [0.4, 0.7], size: [0.3, 0.42], rotation: [0, 360], rate: 0,
    bursts: [{ time: 0, count: 2 }, { time: 0.04, count: 1 }, { time: 0.08, count: 1 }],
    shape: { type: 'sphere', radius: 0.22 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.05], [1, 1.2]],
    velocity: [0, 0.35, 0],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke_breakup' },
  },
];

const physical = gradients(PHYSICAL);
export default defineEffect({
  id: 'impact/spark',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.06 },
    { name: 'impact', start: 0.06, end: 0.2 },
    { name: 'linger', start: 0.2, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: physical } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: physical[e.id]! })),
  materials: {
    // stepped dissolve: holes open in the puff over its life, hard cut with a thin dark edge band
    smoke_breakup: {
      nodes: [
        { node: 'noise', scale: 0.5, scroll: [0, 0], octaves: 1, seed: 3 },
        { node: 'dissolve', from: 0, to: 0.75, edge: 0.06, edgeColor: '#3a3028' },
      ],
    },
  },
  lights: [
    { id: 'flash_light', anchor: 'target', phase: 'impact', color: '#ffe2b0', intensity: [[0, 0], [0.1, 8], [0.5, 3], [1, 0]], range: 3 },
  ],
  feel: { hitstop: { seconds: 0.06 } },
});
