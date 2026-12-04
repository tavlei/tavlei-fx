// slash/arc, realistic: a heavy blade swing from `from` whose arc passes through `to` (the contact point). The blade is
// a wide-headed steel streak (texture `streak` on a crescent mesh, head leading): high up the arc in the anticipation,
// then on the target, held ~3 frames and noise-eroded. Behind it a soft pale air smear and a refraction layer; at contact
// an uneven glint and light, velocity-stretched hot sparks that bounce, grit chips, heat haze and lingering dust.
// Numbers are art, tuned by eye on the rig sheets (T19); none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Element ramp of `physical` (taxonomy/element.yaml), dark to light. */
const PHYSICAL = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;

/** Degrees the swing plane is stood up from the ground plane (90 = facing the rig camera); less reads as a sweep. */
const LEAN = 62;
/** Degrees of arc the blade streak covers at contact, ending just past the target. */
const BLADE_ARC = 100;
/** Swing radius = |to - from| on the rig, so the arc passes through the target. */
const REACH = 2.8;
/** Swing plane (Euler XYZ, degrees): stood up to face the rig camera, then leaned so the cut runs from upper left
 * down through the target. */
const TILT: [number, number, number] = [LEAN, BLADE_ARC / 2 - 18, 0];
/** The same plane further up the swing: where the blade is on its way down, before contact. */
const WINDUP: [number, number, number] = [LEAN, 68, 0];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

const gradients: Record<string, Gradient> = {
  // the blade on its way down: a steel streak with a wide head, high up the arc
  blade_windup: g([0, '#fff4e0', 0.9], [0.5, '#f2d8b0', 0.6], [1, '#c8a070', 0]),
  windup: g([0, '#d8d2c8', 0.1], [0.4, '#d0cac0', 0.12], [1, '#8a8278', 0]),
  // the blade at contact: hot white-steel, held for a few frames, then eroded
  blade: g([0, '#fff6e4', 1], [0.3, '#f6dcb0', 0.9], [0.65, '#e0a868', 0.55], [1, '#a86a38', 0]),
  // a darker steel under-streak so the blade reads on a light background too
  blade_windup_body: g([0, '#3a3530', 0.6], [0.5, '#4a423a', 0.4], [1, '#6e5a4a', 0]),
  blade_body: g([0, '#3a3530', 0.75], [0.4, '#4a423a', 0.55], [1, '#6e5a4a', 0]),
  smear: g([0, '#e8e2d8', 0.0], [0.05, '#e4ded4', 0.1], [0.4, '#b0a89e', 0.05], [1, '#8a8278', 0]),
  smear_core: g([0, '#f0ebe2', 0.08], [0.05, '#ece6dc', 0.2], [0.35, '#c8c0b4', 0.1], [1, '#9a9288', 0]),
  // air bent by the swing and by the heat at the contact: white keeps the scene colour, alpha sets the strength
  air: g([0, '#ffffff', 0], [0.1, '#ffffff', 0.9], [0.5, '#ffffff', 0.6], [1, '#ffffff', 0]),
  haze: g([0, '#ffffff', 0], [0.15, '#ffffff', 0.85], [0.6, '#ffffff', 0.5], [1, '#ffffff', 0]),
  flash: g([0, '#fff2d8', 1], [0.5, PHYSICAL[3], 0.6], [1, PHYSICAL[2], 0]),
  flash_core: g([0, '#fff8ec', 1], [0.5, PHYSICAL[4], 0.5], [1, PHYSICAL[3], 0]),
  sparks: g([0, '#fff6dc', 1], [0.25, '#ffc860', 1], [0.6, '#e0661c', 0.9], [1, '#7a1e08', 0]),
  chips: g([0, '#8a7866', 1], [0.85, '#6a5c4e', 1], [1, '#6a5c4e', 0]),
  dust: g([0, '#8c7e70', 0], [0.08, '#7a6c5e', 0.24], [0.4, '#665c50', 0.12], [1, '#5a524a', 0]),
};

const arcMesh = (width: number, arc: number) => ({ procedural: 'crescent' as const, radius: REACH, width, arc, segments: 56 });
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0, size: 1 });

const emitters: Emitter[] = [
  {
    // anticipation: the blade streak higher up the same arc, head first, coming down
    id: 'blade_windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0),
    lifetime: 0.1, rotation3d: [WINDUP[0], WINDUP[1], WINDUP[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: arcMesh(0.42, 64), texture: 'streak', blend: 'additive', intensity: 1.6 },
  },
  {
    id: 'blade_windup_body', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0),
    lifetime: 0.1, rotation3d: [WINDUP[0], WINDUP[1], WINDUP[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: arcMesh(0.5, 64), texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // the air it drags behind it, faint
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0),
    lifetime: 0.16, rotation3d: [WINDUP[0] , WINDUP[1] + 6, WINDUP[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: arcMesh(0.6, 70), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks' },
  },
  {
    id: 'blade_body', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.3, rotation3d: [TILT[0], TILT[1], TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: arcMesh(0.5, BLADE_ARC), texture: 'streak', blend: 'alpha', intensity: 1, material: 'blade_erode' },
  },
  {
    // the blade's leading edge at contact: a wide-headed hot streak whose head sits on the target, held ~3 frames
    id: 'blade', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.3, rotation3d: [TILT[0], TILT[1], TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.98], [0.3, 1], [1, 1.01]],
    render: { mode: 'mesh', mesh: arcMesh(0.42, BLADE_ARC), texture: 'streak', blend: 'additive', intensity: 1.25, material: 'blade_erode' },
  },
  {
    // the air the blade drags: a wide, faint, ragged smear behind the edge
    id: 'smear', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.4, rotation3d: [TILT[0], TILT[1] + 4, TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.97], [0.3, 1], [1, 1.02]],
    render: { mode: 'mesh', mesh: arcMesh(1.0, BLADE_ARC + 8), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks' },
  },
  {
    id: 'smear_core', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.34, rotation3d: [TILT[0], TILT[1] + 2, TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.97], [0.3, 1], [1, 1.02]],
    render: { mode: 'mesh', mesh: arcMesh(0.45, BLADE_ARC + 4), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smear_streaks' },
  },
  {
    // air distortion along the cut (style recipe: blade streak + air distortion)
    id: 'air', phase: 'impact', anchor: 'source', aim: true, ...once(),
    lifetime: 0.35, rotation3d: [TILT[0], TILT[1] + 3, TILT[2]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'mesh', mesh: arcMesh(0.8, BLADE_ARC + 6), texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'air_bend' },
  },
  {
    // heat haze over the contact: one large, subtle quad
    id: 'haze', phase: 'impact', anchor: 'target', ...once(0.02),
    lifetime: 0.6, size: 1.5,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // contact flash: an uneven six-ray burst, one to two frames
    // contact glint: a few soft streaks of random length and angle (uneven, never a symmetric star), 1-2 frames
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0, count: 6 }],
    lifetime: [0.04, 0.09], speed: 0, size: [0.25, 0.95], rotation: [0, 360],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 1.3 },
  },
  {
    id: 'flash_core', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.07, size: 0.4,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.1 },
  },
  {
    // hot metal sparks: velocity-stretched streaks that arc down under gravity and skip off the ground
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, maxParticles: 26,
    lifetime: [0.3, 0.7], speed: [3, 7], size: [0.02, 0.035], rate: 0, bursts: [{ time: 0.0, count: 16 }, { time: 0.04, count: 8 }],
    shape: { type: 'cone', angle: 55, radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    velocity: [0.6, -0.8, 0],
    gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.8 },
    render: { mode: 'stretched', stretch: 0.035, texture: 'spark', blend: 'additive', intensity: 2.4 },
  },
  {
    // grit knocked loose: small dark chips, tumbling orientations, falling and settling
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, maxParticles: 8,
    lifetime: [0.7, 1], speed: [1.5, 3], size: [0.045, 0.08], rotation3d: [[0, 180], [0, 180], [0, 180]],
    rate: 0, bursts: [{ time: 0.01, count: 7 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    colorOverLifetime: [],
    gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // dust off the cut: grey-brown, soft-faded, drifting and growing; outlives everything else
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, maxParticles: 16,
    lifetime: [0.75, 1.0], speed: [0.05, 0.35], size: [0.16, 0.42], rotation: [0, 360], rate: 0, bursts: [{ time: 0.02, count: 14 }],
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
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.12 },
    { name: 'impact', start: 0.12, end: 0.42 },
    { name: 'dissipation', start: 0.42, end: 1.2 },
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
        { node: 'distortion', strength: 0.14, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'ramp', input: 'mask', gradient: [
          { t: 0, color: '#a8a298', a: 1 }, { t: 0.5, color: '#d0cac0', a: 1 }, { t: 1, color: '#f4efe6', a: 1 },
        ] },
        { node: 'soft', distance: 0.3 },
      ],
    },
    blade_erode: {
      nodes: [
        { node: 'noise', scale: 6, scroll: [0, 0], octaves: 2, seed: 11 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#e07a30' },
      ],
    },
    air_bend: {
      nodes: [{ node: 'refraction', strength: 0.012, scale: 6, scroll: [0, 0.3], source: 'noise' }],
    },
    heat_haze: {
      nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3, scroll: [0, 0.6], source: 'noise' }],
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
    { id: 'contact_light', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 0], [0.03, 6], [0.15, 1.5], [0.3, 0]], range: 3 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.12 }], hitstop: { seconds: 0.04 } },
});
