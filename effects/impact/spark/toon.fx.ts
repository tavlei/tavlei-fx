// impact/spark, toon: a basic physical hit where it lands. A one-frame pinch, a white flash with a star burst and a
// fast thin ring, long stretched sparks that fall and bounce on the ground (each leaves a dust puff when it dies) and
// a few lobed dust puffs that outlive the rest. Numbers are art, tuned by eye on the rig sheets (T16); none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { bands, bandsAt, PHYSICAL, type Palette } from '../../_lib/toon';

/** Grey-brown dust (element look: dust), lighter than ramp stop 1 so smoke reads on dark ground. */
const DUST = '#a08c7a';

const gradients = (p: Palette): Record<string, Gradient> => ({
  pinch: bands([[p[4], 1]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 0.7]]),
  star: bandsAt([[0, p[4], 1], [0.6, p[3], 0.8]]),
  ring: bandsAt([[0, p[4], 0.9], [0.4, p[3], 0.6], [0.75, p[2], 0.3]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8]]),
  dust: bandsAt([[0, DUST, 0.7], [0.6, p[1], 0.45]]),
  smoke: bandsAt([[0, DUST, 0.85], [0.45, p[1], 0.6], [0.8, p[0], 0.3]]),
});

const emitters: Emitter[] = [
  {
    // anticipation: the contact point pinches in for one frame before the flash
    id: 'pinch', phase: 'anticipation', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.07, speed: 0, size: 0.35, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.08, speed: 0, size: 0.75, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3 },
  },
  {
    // star burst: six rays of the spark texture at random angles, popping big then shrinking
    id: 'star', phase: 'impact', anchor: 'target', loop: false, maxParticles: 6,
    lifetime: [0.16, 0.22], speed: 0, size: [0.9, 1.2], rotation: [0, 180], rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 4 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 1.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.5, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.5 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 24,
    lifetime: [0.45, 0.7], speed: [3.5, 6.5], size: [0.07, 0.1], rate: 0, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0.4]],
    gravity: 9,
    collision: { plane: 'ground', bounce: 0.45, dampen: 0.35, lifetimeLoss: 0.3 },
    subEmitters: [{ trigger: 'death', emitter: 'dust' }],
    render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 3 },
  },
  {
    id: 'dust', sub: true, anchor: 'target', loop: false, maxParticles: 24,
    lifetime: [0.3, 0.45], speed: [0.1, 0.3], size: [0.2, 0.28], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.3]],
    velocity: [0, 0.3, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 5,
    lifetime: [0.5, 0.65], speed: [0.25, 0.5], size: [0.5, 0.7], rate: 0, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.18 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.25]],
    velocity: [0, 0.35, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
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
  lights: [
    { id: 'flash_light', anchor: 'target', phase: 'impact', color: '#ffe2b0', intensity: [[0, 0], [0.1, 8], [0.5, 3], [1, 0]], range: 3 },
  ],
  feel: { hitstop: { seconds: 0.06 } },
});
