// projectile/orb, toon: a fireball (element fire) or frost orb (element ice) homing from `from` to `to` on a low arc.
// Embers gather into the hand, the orb pops out with a ribbon trail and a light that travels with it, and the hit
// throws long stretched sparks (owner's pick, stage 0) with a flash, a ring and lobed smoke.
// Numbers are art, tuned by eye on the rig sheets (T11, T16); none is a target. Palettes are the element ramps.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { bands, bandsAt, FIRE, ICE, type Palette } from '../../_lib/toon';

const gradients = (p: Palette, smoke: string): Record<string, Gradient> => ({
  gather: bandsAt([[0, p[2], 0.4], [0.4, p[3], 0.8], [0.8, p[4], 1]]),
  charge_core: bandsAt([[0, p[3], 0.8], [0.5, p[4], 1]]),
  core: bands([[p[4], 1]]),
  shell: bands([[p[3], 1]]),
  glow: bands([[p[2], 0.3]]),
  ribbon: bands([[p[3], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.35, p[3], 0.9], [0.7, p[2], 0.6]]),
  impact_flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 0.8]]),
  impact_ring: bandsAt([[0, p[4], 0.9], [0.4, p[3], 0.6], [0.75, p[2], 0.3]]),
  impact_sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.8]]),
  linger_smoke: bandsAt([[0, p[2], 0.85], [0.15, p[1], 0.8], [0.4, smoke, 0.7], [0.75, smoke, 0.35]]),
});

/** Ribbon value bands along the trail, head (u = 0) to tail: neutral greys, so they multiply any element's colour. */
const RIBBON_BANDS: Gradient = bandsAt([[0, '#ffffff', 1], [0.3, '#d0d0d0', 0.85], [0.65, '#9a9a9a', 0.6]]);

const emitters: Emitter[] = [
  {
    // anticipation: embers fall inward to the hand (negative speed on a sphere shell)
    id: 'gather', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 12,
    lifetime: 0.24, speed: [-2.4, -2], size: [0.08, 0.12], rate: 0, bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.55 }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  {
    id: 'charge_core', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 0.45, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.1], [0.75, 0.8], [0.9, 1.25], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
  },
  {
    id: 'core', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 24,
    lifetime: [0.12, 0.16], speed: 0, size: [0.26, 0.3], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.01 }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.25], [0.25, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 4 },
  },
  {
    // the middle band of the orb: a flat disc around the white core (overdriven soft circle = hard-ish edge)
    id: 'shell', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 24,
    lifetime: [0.12, 0.16], speed: 0, size: [0.5, 0.56], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.25, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2 },
  },
  {
    id: 'glow', phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 1,
    lifetime: 0.8, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    // one particle rides the projectile; its trail is the ribbon (a local trail records world positions)
    id: 'ribbon', phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 1,
    lifetime: 0.85, speed: 0, size: 0.42, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    trail: { lifetime: 0.45, width: [[0, 1], [0.5, 0.6], [1, 0]], colorOverTrail: RIBBON_BANDS, minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3 },
  },
  {
    id: 'embers', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 40,
    lifetime: [0.25, 0.4], speed: [0.2, 0.6], size: [0.06, 0.1], rate: 45, bursts: [],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
  },
  {
    id: 'impact_flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.1, speed: 0, size: 1.1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3 },
  },
  {
    id: 'impact_ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.5, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.5 },
  },
  {
    // the owner's pick from stage 0: long stretched sparks
    id: 'impact_sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 60,
    lifetime: [0.3, 0.55], speed: [2.5, 5], size: [0.05, 0.09], rate: 0, bursts: [{ time: 0, count: 40 }],
    shape: { type: 'cone', angle: 50, radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    gravity: 6,
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    id: 'linger_smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 6,
    lifetime: [0.5, 0.65], speed: [0.2, 0.4], size: [0.55, 0.75], rate: 0, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.25]],
    velocity: [0, 0.6, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
];

const withGradients = (p: Palette, smoke: string) => {
  const g = gradients(p, smoke);
  return { g, emitters: emitters.map((e) => ({ ...e, colorOverLifetime: g[e.id]! })) };
};
/** Smoke greys per element (toon smoke is flat alpha, lighter than the ramp's darkest stop so it reads on dark). */
const fire = withGradients(FIRE, '#5a4644');
export default defineEffect({
  id: 'projectile/orb',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'travel', start: 0.3, end: 1.1 },
    { name: 'impact', start: 1.1, end: 1.35 },
    { name: 'linger', start: 1.35, end: 2 },
  ],
  motion: { kind: 'homing', height: 0.4 },
  defaultElement: 'fire',
  elements: { fire: { gradients: fire.g }, ice: { gradients: gradients(ICE, '#7d93a6') } },
  // The base colour of each emitter is its fire gradient; every element overrides all of them.
  emitters: fire.emitters,
  lights: [
    { id: 'orb_light', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 1.5], [0.1, 3], [1, 3]], range: 2.5 },
    { id: 'hit_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 0], [0.1, 10], [1, 0]], range: 3.5 },
  ],
});
