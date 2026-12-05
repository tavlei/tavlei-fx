// projectile/orb, realistic: a flying ball of violet-blue plasma from a generated clip (Kandinsky 6 Lite video, recut
// as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/plasma_ball_s571.png) carried along the flight and
// added like light, with authored layers: a short charge at the hand, a glowing wake and crackling sparks shed along
// the path, and on hit a flash, a ring, sparks that bounce and a fading glow. The flipbook carries its own colour
// (white tint); one copy plays the clip at its own fps for the whole flight (the clip loops seamlessly). Numbers are
// art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const PLASMA = { file: 'textures/flipbooks/k6lite/plasma_ball_s571.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

const CHARGE = 0.3;
const HIT = 1.1;

export default defineEffect({
  id: 'projectile/orb',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: CHARGE },
    { name: 'travel', start: CHARGE, end: HIT },
    { name: 'impact', start: HIT, end: 1.4 },
    { name: 'linger', start: 1.4, end: 2 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Charge: a small plasma glow and sparks gathering at the hand.
      id: 'charge', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: CHARGE + 0.05, size: 0.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0 }, { t: 0.8, color: L[3], a: 0.9 }, { t: 1, color: L[4], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
    },
    {
      id: 'charge_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 16,
      lifetime: [0.2, 0.28], speed: [-3, -2], size: [0.02, 0.035], bursts: [{ time: 0.02, count: 14 }],
      shape: { type: 'sphere', radius: 0.6 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[3], a: 0 }, { t: 0.3, color: L[4], a: 1 }, { t: 1, color: L[3], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      // The generated plasma ball, riding the projectile for the whole flight.
      id: 'plasma', phase: 'travel', anchor: 'projectile', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: HIT - CHARGE + 0.02, size: 1.25, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0.4], [0.1, 1], [0.95, 1], [1, 0]]),
      sizeOverLifetime: [[0, 0.6], [0.12, 1], [1, 1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: PLASMA, blend: 'additive', intensity: 1.5, material: 'clip' },
    },
    {
      // Backing: a dark core behind the plasma (alpha blend) so it reads on light backgrounds.
      id: 'backing', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 6,
      lifetime: 0.12, speed: 0, size: 0.7, rate: 30, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[1], a: 0.7 }, { t: 1, color: L[1], a: 0.35 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // Wake: soft glow left behind, fading quickly.
      id: 'wake', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 60,
      lifetime: [0.2, 0.3], speed: 0, size: [0.35, 0.45], rate: 90, bursts: [],
      shape: { type: 'sphere', radius: 0.05 }, space: 'world',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0.5 }, { t: 1, color: L[1], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
    },
    {
      // Crackle: sparks thrown off the ball along the path.
      id: 'crackle', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 60,
      lifetime: [0.15, 0.3], speed: [1, 2.2], size: [0.02, 0.035], rate: 70, bursts: [],
      shape: { type: 'sphere', radius: 0.25 }, space: 'world',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      id: 'hit_flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.25, size: 1.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.4, color: L[3], a: 0.6 }, { t: 1, color: L[2], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2 },
    },
    {
      id: 'hit_ring', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.35, size: 2.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[4], a: 0.9 }, { t: 1, color: L[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.6 },
    },
    {
      id: 'hit_sparks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 40,
      lifetime: [0.35, 0.6], speed: [2.5, 5], size: [0.025, 0.045], bursts: [{ time: 0, count: 34 }],
      shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 6,
      collision: { plane: 'ground', bounce: 0.4, dampen: 0.3, lifetimeLoss: 0.2 },
      colorOverLifetime: [{ t: 0, color: L[4], a: 1 }, { t: 0.5, color: L[3], a: 1 }, { t: 1, color: L[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      id: 'linger_glow', phase: 'linger', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.6, size: 1.1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: L[2], a: 0.5 }, { t: 1, color: L[1], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    },
  ],
  lights: [
    { id: 'orb', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 2], [0.2, 3], [1, 3]], range: 4 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 7], [1, 1]], range: 6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 24, seconds: 0.15 }] },
});
