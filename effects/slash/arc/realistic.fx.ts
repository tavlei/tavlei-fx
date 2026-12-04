// slash/arc, realistic: a heavy blade swing from `from` whose arc passes through `to` (the contact point). A pale,
// noise-eroded air smear with a thin hot steel edge on its leading rim, a one-frame contact flash and light, hot metal
// sparks with short trails that fall and bounce, a few tumbling grit chips, and grey-brown dust that lingers.
// Numbers are art, tuned by eye on the rig sheets (T19); none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Element ramp of `physical` (taxonomy/element.yaml), dark to light. */
const PHYSICAL = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;

/** Swing radius = |to - from| on the rig, so the arc passes through the target. */
const REACH = 2.8;
/** Swing plane (Euler XYZ, degrees): stood up to face the rig camera, then leaned so the cut runs from upper left
 * down through the target. */
const TILT: [number, number, number] = [80, 22, 0];
/** The same plane further up the swing: where the blade is on its way down, before contact. */
const WINDUP: [number, number, number] = [80, 44, 0];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

const gradients: Record<string, Gradient> = {
  windup: g([0, '#d8d2c8', 0], [0.2, '#d0cac0', 0.16], [0.6, '#a8a098', 0.08], [1, '#8a8278', 0]),
  smear: g([0, '#e8e2d8', 0.0], [0.06, '#e4ded4', 0.09], [0.4, '#b0a89e', 0.05], [1, '#8a8278', 0]),
  smear_core: g([0, '#f0ebe2', 0.0], [0.06, '#ece6dc', 0.22], [0.35, '#c8c0b4', 0.11], [1, '#9a9288', 0]),
  edge: g([0, PHYSICAL[4], 1], [0.35, PHYSICAL[3], 0.8], [1, PHYSICAL[2], 0]),
  flash: g([0, '#fffaf0', 1], [0.5, PHYSICAL[4], 0.6], [1, PHYSICAL[3], 0]),
  sparks: g([0, '#fff6dc', 1], [0.25, '#ffc860', 1], [0.6, '#e0661c', 0.9], [1, '#7a1e08', 0]),
  chips: g([0, '#8a7866', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
  dust: g([0, '#8c7e70', 0], [0.08, '#827466', 0.15], [0.4, '#6e6458', 0.07], [1, '#5a524a', 0]),
};

const emitters: Emitter[] = [
  {
    // anticipation: a faint smear higher up the same arc, the blade coming down before it bites
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 1, rotation3d: [WINDUP[0], WINDUP[1], WINDUP[2]], rate: 0, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: REACH, width: 0.55, arc: 60, segments: 40 },
      texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks',
    },
  },
  {
    // the air the blade drags: a wide, faint, ragged crescent behind the edge
    id: 'smear', phase: 'impact', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: 0.4, speed: 0, size: 1, rotation3d: [TILT[0], TILT[1], TILT[2]], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.97], [0.3, 1], [1, 1.01]],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: REACH, width: 0.9, arc: 70, segments: 48 },
      texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks',
    },
  },
  {
    // a narrower, denser crescent on the same outer rim: with the wide one, opacity falls off from the edge inward
    id: 'smear_core', phase: 'impact', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: 0.34, speed: 0, size: 1, rotation3d: [TILT[0], TILT[1], TILT[2]], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.97], [0.3, 1], [1, 1.01]],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: REACH, width: 0.36, arc: 68, segments: 48 },
      texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks',
    },
  },
  {
    // the blade's leading edge: a thin hot streak on the outer rim, brightest where it meets the target
    id: 'edge', phase: 'impact', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 1, rotation3d: [TILT[0], TILT[1], TILT[2]], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.97], [0.25, 1], [1, 1.01]],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', radius: REACH, width: 0.16, arc: 66, segments: 48 },
      texture: 'spark', blend: 'additive', intensity: 2.2, material: 'edge_erode',
    },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.08, speed: 0, size: 0.65, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4, material: 'flash_ragged' },
  },
  {
    // hot metal sparks: short ribbons that arc down under gravity and skip off the ground
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, maxParticles: 24,
    lifetime: [0.35, 0.75], speed: [2.5, 6], size: [0.025, 0.04], rate: 0, bursts: [{ time: 0.05, count: 16 }, { time: 0.08, count: 7 }],
    shape: { type: 'cone', angle: 55, radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    velocity: [0.6, -0.8, 0],
    gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.8 },
    trail: {
      lifetime: 0.12, width: [[0, 1], [1, 0.2]], minVertexDistance: 0.02,
      colorOverTrail: g([0, '#ffffff', 1], [0.5, '#ffd080', 0.7], [1, '#c04010', 0]),
    },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2 },
  },
  {
    // grit knocked loose: small dark chips, tumbling orientations, falling and settling
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.9, 1.3], speed: [1.5, 3], size: [0.045, 0.08], rotation3d: [[0, 180], [0, 180], [0, 180]],
    rate: 0, bursts: [{ time: 0.01, count: 7 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    colorOverLifetime: [],
    gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // dust off the cut: grey-brown, soft-faded, drifting and growing; outlives everything else
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, maxParticles: 16,
    lifetime: [0.9, 1.4], speed: [0.05, 0.35], size: [0.16, 0.42], rotation: [0, 360], rate: 0, bursts: [{ time: 0.02, count: 14 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.8]],
    velocity: [0.14, 0.16, 0.1],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
];

export default defineEffect({
  id: 'slash/arc',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradients[e.id]! })),
  materials: {
    // motion streaks: crescent uvs run ~4x longer along the arc than across, so the noise stretches along the swing
    smear_streaks: {
      nodes: [
        // warped uvs rag the crescent's clean outline
        { node: 'distortion', strength: 0.08, scale: 2, scroll: [0, 0] },
        { node: 'noise', scale: 10, scroll: [0, 0], octaves: 1, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#5a554e', a: 1 }, { t: 0.45, color: '#b4aea4', a: 1 }, { t: 1, color: '#f4efe6', a: 1 },
        ] },
        { node: 'soft', distance: 0.3 },
      ],
    },
    flash_ragged: { nodes: [{ node: 'distortion', strength: 0.06, scale: 1.5, scroll: [0, 0] }] },
    edge_erode: {
      nodes: [
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.08, edgeColor: '#e07a30' },
      ],
    },
    dust_breakup: {
      nodes: [
        // warped uvs break the round sprite into a ragged wisp; the noise mask shades it light and dark
        { node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.5, scroll: [0, 0.04], octaves: 3, seed: 3 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#4a4038', a: 1 }, { t: 0.5, color: '#857868', a: 1 }, { t: 1, color: '#b8aa98', a: 1 },
        ] },
        { node: 'soft', distance: 0.5 },
      ],
    },
  },
  lights: [
    { id: 'contact_light', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 0], [0.04, 6], [0.2, 1.5], [0.35, 0]], range: 3 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.12 }], hitstop: { seconds: 0.04 } },
});
