// explosion/small, toon: a grenade-sized fire blast. The point swells for a beat, then a white flash and star, a lobed
// fireball that cools through the element ramp in hard steps and burns open with a dark rim (noise + dissolve), a thin
// shock ring, embers that leave smoke puffs where they die (sub emitters), dark chunks, and lobed smoke that rises and
// shrinks away. Camera shake and a light on the blast. Numbers are art, tuned by eye on the rig sheets (T16); none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { bands, bandsAt, FIRE, type Palette } from '../../_lib/toon';

/**
 * Value steps for the `ramp` node with input "luma": a grey whose linear luma is 1, 0.75, 0.5 or 0.25 picks stop
 * 4, 3, 2 or 1 of the element ramp. So the fireball's colour over life is the element's ramp in hard steps (any element).
 */
const STOP4 = '#ffffff';
const STOP3 = '#e1e1e1';
const STOP2 = '#bcbcbc';
const STOP1 = '#898989';

/** Smoke greys for fire (toon smoke is flat alpha; lighter than the ramp's darkest stop so it reads on dark). */
const SMOKE_LIGHT = '#6e5c58';
const SMOKE_DARK = '#4a3c3a';

const gradients = (p: Palette): Record<string, Gradient> => ({
  swell_back: bands([[p[1], 0.9]]),
  swell: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
  flash_back: bands([[p[1], 1]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
  star: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  fireball: bandsAt([[0, STOP4, 1], [0.1, STOP3, 1], [0.45, STOP2, 1], [0.78, STOP1, 1]]),
  core: bandsAt([[0, STOP4, 1], [0.45, STOP3, 1]]),
  ring_back: bands([[p[0], 1]]),
  ring: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  ember_puff: bands([[SMOKE_LIGHT, 0.9], [SMOKE_DARK, 0.8]]),
  chunks: bands([[p[2], 1], [p[1], 1]]),
  smoke: bandsAt([[0, p[1], 1], [0.15, SMOKE_LIGHT, 1], [0.55, SMOKE_DARK, 1]]),
});

const emitters: Emitter[] = [
  {
    // anticipation: the point swells for a beat (a dark backing keeps its silhouette on light ground)
    id: 'swell_back', phase: 'anticipation', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.1, speed: 0, size: 0.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'swell', phase: 'anticipation', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.1, speed: 0, size: 0.4, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.2 },
  },
  {
    // smoke first in the list: it draws under the fireball
    id: 'smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.7, 0.9], speed: [0.3, 0.6], size: [0.5, 0.7], rotation: [0, 360], rate: 0,
    bursts: [{ time: 0, count: 3 }, { time: 0.08, count: 2 }, { time: 0.16, count: 2 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.7, 1], [1, 0]],
    velocity: [0, 0.7, 0],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // lobed fireball: flat colour per step of the element ramp, burning open with a dark rim
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.6, 0.8], speed: [0.3, 0.6], size: [0.6, 0.8], rotation: [0, 360], rate: 0,
    bursts: [{ time: 0, count: 5 }, { time: 0.05, count: 3 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.15, 1.15], [0.3, 1], [1, 0.45]],
    velocity: [0, 0.5, 0],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'fireball' },
  },
  {
    // hot core over the fireball: the top steps of the ramp, gone before the ball cools
    id: 'core', phase: 'impact', anchor: 'target', loop: false, maxParticles: 4,
    lifetime: [0.32, 0.4], speed: [0.1, 0.25], size: [0.36, 0.44], rotation: [0, 360], rate: 0,
    bursts: [{ time: 0.02, count: 3 }],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.75, 0.9], [1, 0]],
    velocity: [0, 0.5, 0],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'core' },
  },
  {
    // ring before the flash in the list: the flash covers its first frames
    // dark band just outside the ring: keeps its silhouette on light ground
    id: 'ring_back', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.4, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.4, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // flat white flash disc with a thin dark rim (reads on light ground too)
    id: 'flash_back', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.09, speed: 0, size: 1.42, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.09, speed: 0, size: 1.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'star', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: [0.12, 0.15], speed: 0, size: [1.6, 1.8], rotation: [0, 90], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'additive', intensity: 1.3 },
  },
  {
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, maxParticles: 16,
    lifetime: [0.8, 1], speed: [3, 5], size: [0.07, 0.1], rate: 0, bursts: [{ time: 0, count: 12 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0.5]],
    gravity: 9,
    // embers land and burn out on the ground, leaving a puff there
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    subEmitters: [{ trigger: 'death', emitter: 'ember_puff' }],
    render: { mode: 'stretched', stretch: 0.09, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  {
    // a small smoke puff where each ember burns out
    id: 'ember_puff', sub: true, anchor: 'target', loop: false, maxParticles: 16,
    lifetime: [0.35, 0.45], speed: [0, 0.1], size: [0.22, 0.3], rotation: [0, 360], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0]],
    velocity: [0, 0.3, 0],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // low-poly chunks (three-sided cones) thrown out, falling and bouncing
    id: 'chunks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.6, 0.8], speed: [2, 3.5], size: [0.2, 0.26], rate: 0, bursts: [{ time: 0, count: 6 }],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.12, 1], [0.85, 1], [1, 0]],
    gravity: 9,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.4, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.6, radiusTop: 0, height: 0.9, segments: 3 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

const fire = gradients(FIRE);
export default defineEffect({
  id: 'explosion/small',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.45,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.35 },
    { name: 'linger', start: 0.35, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.45 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: fire } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fire[e.id]! })),
  materials: {
    // colour = element ramp picked by the particle's grey step (luma); the noise burns holes in it over its life,
    // with a dark hard rim around each hole
    fireball: {
      nodes: [
        { node: 'noise', scale: 0.12, scroll: [0, 0.15], octaves: 1, seed: 7 },
        { node: 'ramp', input: 'luma', gradient: 'element' },
        { node: 'dissolve', from: 0.05, to: 0.9, edge: 0.1, edgeColor: '#4a2a22' },
      ],
    },
    core: { nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] },
  },
  lights: [
    { id: 'blast_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 14], [0.3, 9], [1, 4]], range: 4 },
    { id: 'embers_light', anchor: 'target', phase: 'linger', color: 'element', intensity: [[0, 4], [0.5, 0]], range: 3 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 18, seconds: 0.3 }] },
});
