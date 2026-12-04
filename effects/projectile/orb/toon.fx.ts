// projectile/orb, toon: a fireball (element fire) or frost orb (element ice) homing from `from` to `to` on a low arc.
// Embers gather into the hand, the orb pops out with a ribbon trail and a light that travels with it, and the hit
// throws long stretched sparks (owner's pick, stage 0) with a flash, a ring and lobed smoke.
// Numbers are art, tuned by eye on the rig sheets (T11, T16); none is a target. Palettes are the element ramps.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { bands, bandsAt, FIRE, ICE, type Palette } from '../../_lib/toon';

const gradients = (p: Palette, smoke: string): Record<string, Gradient> => ({
  gather: bandsAt([[0, p[2], 0.6], [0.4, p[3], 0.9], [0.8, p[4], 1]]),
  charge_back: bands([[p[0], 0.85]]),
  charge_core: bands([[p[2], 1]]),
  charge_inner: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
  outline: bands([[p[0], 0.85]]),
  core: bands([[p[4], 1]]),
  shell: bands([[p[3], 1]]),
  band: bands([[p[2], 1]]),
  glow: bands([[p[2], 0.25]]),
  ribbon_back: bands([[p[0], 0.7]]),
  ribbon_outer: bands([[p[2], 1]]),
  ribbon_mid: bands([[p[3], 1]]),
  ribbon_core: bands([[p[4], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.35, p[3], 0.9], [0.7, p[2], 0.6]]),
  impact_flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
  impact_star: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  impact_ring: bandsAt([[0, p[4], 0.9], [0.4, p[3], 0.6], [0.75, p[2], 0.3]]),
  impact_sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.8]]),
  linger_smoke: bandsAt([[0, p[1], 0.85], [0.15, smoke, 0.8], [0.6, smoke, 0.6]]),
});

/** Ribbon colour along the trail: flat (the bands run across the ribbon: nested ribbons of three widths). */
const FLAT: Gradient = bands([['#ffffff', 1]]);

/** One nested ribbon: a particle rides the projectile and its trail is the ribbon (a local trail records world
 * positions). Narrower ribbons are shorter, so the bands taper into the tail like a flame. */
const ribbon = (id: string, size: number, length: number, blend: 'additive' | 'alpha', intensity: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 1,
  lifetime: 0.78, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [],
  trail: { lifetime: length, width: [[0, 1], [0.6, 0.55], [1, 0]], colorOverTrail: FLAT, minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'disc', blend, intensity },
});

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
    // dark backing of the charge: a silhouette on light ground
    id: 'charge_back', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 0.56, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.1], [0.75, 0.8], [0.9, 1.25], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'charge_core', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 0.45, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.1], [0.75, 0.8], [0.9, 1.25], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.2 },
  },
  {
    id: 'charge_inner', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 0.26, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.1], [0.75, 0.8], [0.9, 1.3], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.2 },
  },
  {
    // dark outline disc behind the orb's bands: the head keeps a silhouette on light ground
    id: 'outline', phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 1,
    lifetime: 0.8, speed: 0, size: 0.7, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.3], [0.06, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'core', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 24,
    lifetime: [0.12, 0.16], speed: 0, size: [0.26, 0.3], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.01 }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.25], [0.25, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1, material: 'hot' },
  },
  {
    // the middle band of the orb: a flat disc around the white core (overdriven soft circle = hard-ish edge)
    id: 'shell', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 24,
    lifetime: [0.12, 0.16], speed: 0, size: [0.44, 0.48], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.25, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1 },
  },
  {
    // outer saturated band; it flickers in size a little (licks) because each particle pops then shrinks
    id: 'band', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 24,
    lifetime: [0.1, 0.14], speed: 0, size: [0.58, 0.64], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.03 }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.15], [0.3, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'puff', blend: 'additive', intensity: 0.8 },
  },
  {
    id: 'glow', phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 1,
    lifetime: 0.8, speed: 0, size: 0.95, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  ribbon('ribbon_back', 0.54, 0.48, 'alpha', 1),
  ribbon('ribbon_outer', 0.46, 0.45, 'additive', 1.2),
  ribbon('ribbon_mid', 0.3, 0.32, 'additive', 1),
  ribbon('ribbon_core', 0.14, 0.2, 'additive', 1),
  {
    id: 'embers', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 40,
    lifetime: [0.25, 0.4], speed: [0.2, 0.6], size: [0.06, 0.1], rate: 45, bursts: [],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'star', blend: 'additive', intensity: 1.5 },
  },
  {
    id: 'impact_flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.16, speed: 0, size: 0.9, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.6 },
  },
  {
    // a big four-point star at contact, bigger than the orb: the brightest beat of the effect
    id: 'impact_star', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: [0.18, 0.22], speed: 0, size: [1.5, 1.7], rotation: [0, 90], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [1, 0.25]],
    render: { mode: 'billboard', texture: 'star', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'impact_ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.22, speed: 0, size: 1.35, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.5, 0.85], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'additive', intensity: 1.3 },
  },
  {
    // the owner's pick from stage 0: long stretched sparks
    id: 'impact_sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 60,
    lifetime: [0.28, 0.48], speed: [2.5, 5], size: [0.05, 0.09], rate: 0, bursts: [{ time: 0, count: 36 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    gravity: 4,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.3, lifetimeLoss: 0.6 },
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    id: 'linger_smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 6,
    lifetime: [0.5, 0.65], speed: [0.2, 0.4], size: [0.5, 0.7], rotation: [0, 360], rate: 0, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.25]],
    velocity: [0, 0.6, 0],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke_breakup' },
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
    { name: 'impact', start: 1.1, end: 1.38 },
    { name: 'linger', start: 1.38, end: 2 },
  ],
  motion: { kind: 'homing', height: 0.4 },
  materials: {
    // the white-hot centre burns brighter than its colour: emissive on the core only
    hot: { nodes: [{ node: 'emissive', intensity: 1.15 }] },
    // stepped dissolve: big holes open in the smoke over its life, hard cut with a thin dark edge band
    smoke_breakup: {
      nodes: [
        { node: 'noise', scale: 0.5, scroll: [0, 0], octaves: 1, seed: 5 },
        { node: 'dissolve', from: 0, to: 0.8, edge: 0.06, edgeColor: '#2a1c18' },
      ],
    },
  },
  defaultElement: 'fire',
  elements: { fire: { gradients: fire.g }, ice: { gradients: gradients(ICE, '#7d93a6') } },
  // The base colour of each emitter is its fire gradient; every element overrides all of them.
  emitters: fire.emitters,
  lights: [
    { id: 'orb_light', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 1.5], [0.1, 3], [1, 3]], range: 2.5 },
    { id: 'hit_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 0], [0.05, 12], [0.4, 6], [1, 3]], range: 3.5 },
    // the smoke glows from inside for a moment after the hit, then the light dies
    { id: 'ember_light', anchor: 'target', phase: 'linger', color: 'element', intensity: [[0, 3], [0.35, 0], [1, 0]], range: 3 },
  ],
});
