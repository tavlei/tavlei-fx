// status/burn, toon: a burning unit. Loop: small flame licks all over the body (hard discs stretched upward and eroded by
// a stepped dissolve, soft against the body), rising embers, a few dark smoke wisps and a low orange glow. Proc (the
// burn starts or is re-applied): a flare-up of big licks with a quick ring. Outro: the flames die and leave dark puffs.
// Numbers are art, tuned by eye on the T18 renders. Embers use a textureSheet over the procedural `noise` texture (one
// noise cell per frame, random start frame): each ember gets its own brightness and twinkles at 12 fps.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const SMOKE = ['#5e4c58', '#43343e'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;

export default defineEffect({
  id: 'status/burn',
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
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // Hard, unlit flame bands; `soft` fades them where they cut into the unit's body.
    flame: { nodes: [{ node: 'soft', distance: 0.15 }] },
    // Flat lobed puffs, alpha blended.
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  // Draw order is emitter order: glow and smoke behind, then the flame bands from the outside in, embers on top.
  emitters: [
    {
      // Low orange glow on the body: the only soft layer; short-lived so it dies with the flames.
      id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.5, speed: 0, size: [1.0, 1.1], rate: 7, bursts: [{ time: 0, count: 3 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [
        { t: 0, color: F[2], a: 0 }, { t: 0.3, color: F[2], a: 0.1 }, { t: 0.7, color: F[2], a: 0.1 }, { t: 1, color: F[2], a: 0 },
      ],
      sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
    {
      // Dark wisps: hidden inside the flames for the first 40% of life, then small puffs above them.
      id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
      lifetime: [0.9, 1.1], speed: 0, size: [0.18, 0.24], rate: 4, bursts: [],
      shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 1.1, 0], rotation: [0, 360],
      noise: { strength: 0.25, frequency: 1, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.7, SMOKE[1], 0.7]]),
      sizeOverLifetime: [[0, 0], [0.4, 0], [0.48, 0.9], [1, 1.35]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Outro: the fire goes out; lobed puffs appear above the dying tips and drift up.
      id: 'outro_smoke', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.6, 0.7], speed: 0, size: [0.26, 0.32], rate: 0, bursts: [{ time: 0.02, count: 3 }, { time: 0.12, count: 2 }],
      shape: { type: 'sphere', radius: 0.22 }, space: 'world', velocity: [0, 1.3, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.65, SMOKE[1], 0.55]]),
      sizeOverLifetime: [[0, 0], [0.3, 0], [0.38, 1], [1, 1.3]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
    },
    {
      // Proc: a thin hard ring snaps out behind the flare-up, overshoots and is gone first.
      id: 'flare_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
      lifetime: 0.36, speed: 0, size: 1.8, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, F[3], 1], [0.35, F[2], 0.7], [0.7, F[1], 0.35]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Outer band: a dense stream over the body; discs shrink as they rise and stretch into red tongues.
      id: 'licks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 80,
      lifetime: [0.45, 0.55], speed: 0, size: [0.26, 0.3], rate: 130, bursts: [{ time: 0, count: 12 }],
      shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.8, 0], gravity: -4,
      noise: { strength: 0.15, frequency: 1.3, scrollSpeed: 0.9, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[2], 1], [0.66, F[1], 1]]),
      sizeOverLifetime: [[0, 0.7], [0.1, 1], [1, 0.08]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Proc: the flare-up. Big licks pop out and up past full size, cream first.
      id: 'flare', phase: 'proc', anchor: 'source', loop: false, maxParticles: 16,
      lifetime: [0.36, 0.44], speed: [0.6, 1.1], size: [0.44, 0.52], rate: 0, bursts: [{ time: 0, count: 12 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', gravity: -5,
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.25, F[3], 1], [0.55, F[2], 1], [0.82, F[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.35], [0.35, 0.9], [1, 0.08]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Proc: short star sparks thrown out with the flare.
      id: 'flare_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
      lifetime: [0.3, 0.4], speed: [2.4, 3.2], size: [0.12, 0.16], rate: 0, bursts: [{ time: 0, count: 6 }],
      shape: { type: 'sphere', radius: 0.2 }, space: 'world', gravity: 3, rotation: [-15, 15],
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.45, F[3], 1], [0.8, F[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.6, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Middle band: a shorter yellow stream inside the outer one.
      id: 'inner', phase: 'loop', anchor: 'source', loop: true, maxParticles: 48,
      lifetime: [0.3, 0.34], speed: 0, size: [0.2, 0.22], rate: 120, bursts: [{ time: 0, count: 8 }],
      shape: { type: 'sphere', radius: 0.22 }, space: 'world', velocity: [0, 0.7, 0], gravity: -3.4,
      noise: { strength: 0.1, frequency: 1.3, scrollSpeed: 0.9, octaves: 1 },
      colorOverLifetime: bandsAt([[0, F[3], 1]]),
      sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 0.08]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Hot core: a short cream stream low in the body, the brightest value of the effect.
      id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
      lifetime: [0.18, 0.22], speed: 0, size: [0.15, 0.17], rate: 60, bursts: [{ time: 0, count: 4 }],
      shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.5, 0], gravity: -2.5,
      colorOverLifetime: bandsAt([[0, F[4], 1]]),
      sizeOverLifetime: [[0, 0.85], [0.1, 1], [1, 0.15]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'disc', blend: 'alpha', intensity: 1, material: 'flame' },
    },
    {
      // Embers: small sparks drifting up and away; textureSheet over procedural noise gives each its own twinkle.
      id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
      lifetime: [0.7, 1], speed: [0.2, 0.5], size: [0.03, 0.045], rate: 8, bursts: [],
      shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 0.9, 0],
      noise: { strength: 0.9, frequency: 2.2, scrollSpeed: 1, octaves: 1 },
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: 12, startFrame: [0, 63] },
      colorOverLifetime: bandsAt([[0, F[4], 1], [0.35, F[3], 1], [0.75, F[2], 0.8]]),
      sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'noise', blend: 'additive', intensity: 3 },
    },
  ],
});
