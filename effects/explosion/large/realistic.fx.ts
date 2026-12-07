// explosion/large, realistic: a turbulent fireball (procedural volumetric flipbook, textures/procedural/fireball_burst.png:
// a white-hot core rolling out through a dark soot shell) in two lobes, a dark soot plume climbing out of it
// (textures/procedural/smoke_plume.png), with authored game layers around it: a white-hot ground flash, a low additive
// glow, hot sparks that arc and bounce on the ground, a scorch, a short shake and light. The atlases stay white; their
// brightness picks a blackbody or soot ramp (materials), and each plays once per particle life with frame blend on.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire rampRealistic would tint the authored layers; the flipbook stays as generated. */
const F = ['#2a0804', '#8c1e08', '#e0560f', '#ffb347', '#fff4dc'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = { loop: false, rate: 0, speed: 0 } as const;
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Burst brightness -> desaturated blackbody: soot, deep red-brown, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#1c1816', a: 1 },
  { t: 0.12, color: '#2e2622', a: 1 },
  { t: 0.25, color: '#5a3220', a: 1 },
  { t: 0.4, color: '#a05a2a', a: 1 },
  { t: 0.58, color: '#e0a060', a: 1 },
  { t: 0.75, color: '#fbe0a8', a: 1 },
  { t: 0.9, color: '#fff6e4', a: 1 },
];
/** Plume brightness -> warm soot greys (darker than the fireball). */
const SOOT: Gradient = [
  { t: 0, color: '#1a1716', a: 1 },
  { t: 0.45, color: '#332d2a', a: 1 },
  { t: 1, color: '#5c5450', a: 1 },
];

const emitters: Emitter[] = [
  {
    // Scorch: a dark burn on the ground under the blast, stays to the end.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.6, size: 3.2, bursts: [{ time: 0.03, count: 1 }], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[0], a: 0.75 }, { t: 0.7, color: F[0], a: 0.6 }, { t: 1, color: F[0], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.05, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    // Ground flash: a white-hot disc that lights the ground for a few frames.
    id: 'ground_flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.35, size: 3.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.3, color: F[3], a: 0.7 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: -1 },
  },
  {
    // Glow: a soft additive bloom around the young fireball.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.45, size: 2.6, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.2, 0],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [{ t: 0, color: F[3], a: 0.4 }, { t: 0.4, color: F[2], a: 0.15 }, { t: 1, color: F[1], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4 },
  },
  {
    // Soot: a dark plume that climbs out of the fireball and thins away (every frame once).
    id: 'soot', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [2.2, 2.4], size: [2.8, 3.2], bursts: [{ time: 0.18, count: 1 }, { time: 0.32, count: 1 }], rotation: [-10, 10],
    velocity: [0.2, 1.1, 0], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    colorOverLifetime: white([[0, 0], [0.12, 0.85], [0.6, 0.7], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // The fireball: one particle plays the whole clip over its life, rising and slowing as it cools.
    id: 'fireball', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.7, size: 3.1, bursts: [{ time: 0, count: 1 }], velocity: [0, 1.2, 0], gravity: 0.9, rotation: [-12, 12],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.7, 1], [1, 0]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 1.12]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 1 },
  },
  {
    // A second, smaller lobe thrown up and to the side a beat later (turned over), so the mass is not one round ball.
    id: 'fireball_b', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.45, size: 2.0, bursts: [{ time: 0.06, count: 1 }], velocity: [0.9, 1.9, 0.3], gravity: 0.9, rotation: [160, 200],
    shape: { type: 'point' }, space: 'world',
    colorOverLifetime: white([[0, 1], [0.7, 0.95], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 2 },
  },
  {
    // Sparks: hot streaks thrown out and up, falling and skipping on the ground.
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 48,
    lifetime: [0.7, 1.3], speed: [5, 9], size: [0.05, 0.08], bursts: [{ time: 0.02, count: 40 }],
    shape: { type: 'cone', angle: 60, radius: 0.3 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: [{ t: 0, color: F[4], a: 1 }, { t: 0.4, color: F[3], a: 1 }, { t: 1, color: F[2], a: 0 }],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.5 },
  },
];

export default defineEffect({
  id: 'explosion/large',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.8 },
    { name: 'dissipation', start: 1.8, end: 2.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  // The atlases are white: their brightness picks a blackbody (fireball) or soot (plume) ramp.
  materials: {
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
  },
  emitters,
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: '#ffb347', intensity: [[0, 9], [0.4, 6], [1, 2]], range: 9 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.09, frequency: 20, seconds: 0.35 }] },
});
