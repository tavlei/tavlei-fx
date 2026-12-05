// projectile/lance, realistic: a long spear of blue energy from a generated magic projectile trail loop (Kandinsky 6
// Lite video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/magic_trail_r5_s704.png: a bright
// head with a tapering comet tail of glitter) carried along a straight flight and added like light, with authored
// layers: a short charge at the hand, a glowing wake and glitter shed along the path, and on hit a flash, a ring,
// sparks and a fading glow. The clip's head points left, so the sprite is turned 180 degrees for the rig's
// left-to-right flight; it is a camera-facing billboard, so its long axis stays horizontal on screen (see the
// report's weak spots). The flipbook carries its own colour (white tint); one copy plays the loop for the whole
// flight. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light (the clip is blue-white). */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const TRAIL = { file: 'textures/flipbooks/k6lite/magic_trail_r5_s704.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CHARGE = 0.2;
const HIT = 0.65;

export default defineEffect({
  id: 'projectile/lance',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: CHARGE },
    { name: 'travel', start: CHARGE, end: HIT },
    { name: 'impact', start: HIT, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.4 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Charge: a small glow and glitter gathering at the hand.
      id: 'charge', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: CHARGE + 0.05, size: 0.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0 }, { t: 0.8, color: L[3], a: 0.9 }, { t: 1, color: L[4], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
    },
    {
      id: 'charge_glitter', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 16,
      lifetime: [0.18, 0.24], speed: [-3, -2], size: [0.02, 0.035], bursts: [{ time: 0.02, count: 14 }],
      shape: { type: 'sphere', radius: 0.6 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[3], a: 0 }, { t: 0.3, color: L[4], a: 1 }, { t: 1, color: L[3], a: 0 }],
      render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      // Backing: a dark core behind the lance (alpha blend) so it reads on light backgrounds.
      id: 'backing', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 6,
      lifetime: 0.12, speed: 0, size: 0.6, rate: 30, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[1], a: 0.6 }, { t: 1, color: L[1], a: 0.3 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated lance, riding the projectile for the whole flight, turned to point along the flight.
      id: 'lance', phase: 'travel', anchor: 'projectile', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: HIT - CHARGE + 0.02, size: 1.9, rotation: [180, 180], bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0.4], [0.1, 1], [0.95, 1], [1, 0]]),
      sizeOverLifetime: [[0, 0.5], [0.15, 1], [1, 1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: TRAIL, blend: 'additive', intensity: 1.4, material: 'clip' },
    },
    {
      // Wake: soft glow left behind, fading quickly.
      id: 'wake', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 60,
      lifetime: [0.2, 0.3], speed: 0, size: [0.3, 0.4], rate: 90, bursts: [],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0.4 }, { t: 1, color: L[1], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
    },
    {
      // Glitter shed along the path, drifting down.
      id: 'glitter', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 60,
      lifetime: [0.25, 0.45], speed: [0.2, 0.6], size: [0.02, 0.035], rate: 80, bursts: [],
      shape: { type: 'sphere', radius: 0.15 }, space: 'world', gravity: 1,
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'billboard', texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      id: 'hit_flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.25, size: 1.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.4, color: L[3], a: 0.6 }, { t: 1, color: L[2], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2 },
    },
    {
      id: 'hit_ring', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.35, size: 1.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 0.9 }, { t: 1, color: L[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.6 },
    },
    {
      id: 'hit_sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
      lifetime: [0.35, 0.6], speed: [1.2, 2.2], size: [0.025, 0.045], bursts: [{ time: 0, count: 30 }],
      shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 5,
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.5, color: L[3], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      id: 'linger_glow', phase: 'linger', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0.5 }, { t: 1, color: L[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
  ],
  lights: [
    { id: 'lance', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 2], [0.2, 3], [1, 3]], range: 4 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 6], [1, 1]], range: 3.5 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 24, seconds: 0.12 }] },
});
