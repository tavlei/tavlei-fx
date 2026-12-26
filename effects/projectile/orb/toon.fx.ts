// projectile/orb, toon: a fireball (element fire) or frost orb (element ice) flying from `from` to `to` on a low arc.
// Numbers are art, tuned by eye in T11. Palettes are the `ramp` of the element in taxonomy/element.yaml (dark to light).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];

/** Hard-stop ramp: one flat band per entry, equal widths, no blending between bands (toon). */
function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

const gradients = (p: Palette): Record<string, Gradient> => ({
  charge_glow: bands([[p[3], 0.5], [p[2], 0.4], [p[1], 0.25]]),
  mantle: bands([[p[2], 1], [p[1], 1], [p[1], 0.75]]),
  core: bands([[p[4], 1], [p[3], 1], [p[2], 1]]),
  streak: bands([[p[4], 0.94], [p[3], 0.6], [p[2], 0.1]]),
  trail: bands([[p[2], 0.98], [p[1], 0.82], [p[1], 0.18]]),
  impact_flash: bands([['#ffffff', 1], [p[4], 0.8]]),
  impact_sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.8]]),
  linger_smoke: bands([[p[1], 0.55], [p[0], 0.4], [p[0], 0.2]]),
});

const emitters: Emitter[] = [
  {
    id: 'charge_glow', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.26, 0.3], speed: 0, size: [0.5, 0.7], rate: 0, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'local',
    colorOverLifetime: [], // replaced per element below
    sizeOverLifetime: [[0, 0.4], [0.7, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  {
    // A solid rim preserves the hue when the luminous core crosses a bright sky.
    id: 'mantle', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 8,
    lifetime: 0.12, speed: 0, size: 0.41, rate: 24, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.65, 0.91], [1, 0.35]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'core', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 24,
    lifetime: [0.12, 0.16], speed: 0, size: [0.27, 0.32], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.02 }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.25], [0.25, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    id: 'streak', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 24,
    lifetime: [0.12, 0.22], speed: 0, size: [0.1, 0.15], rate: 90, bursts: [],
    shape: { type: 'sphere', radius: 0.018 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 0.85, order: 0 },
  },
  {
    id: 'trail', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 90,
    lifetime: [0.25, 0.4], speed: [0, 0.15], size: [0.15, 0.29], rate: 95, bursts: [],
    shape: { type: 'sphere', radius: 0.045 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
  },
  {
    id: 'impact_flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.14, speed: 0, size: [1.5, 1.8], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.4, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1 },
  },
  {
    id: 'impact_sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 60,
    // Short burst (toon impact sparks are short): the farthest spark stays within about 1 world unit of the target,
    // inside the room the rig leaves beside `to` (spec/render-rig.json fromToAbout).
    lifetime: [0.22, 0.38], speed: [1.4, 2.6], size: [0.05, 0.09], rate: 0, bursts: [{ time: 0, count: 40 }],
    shape: { type: 'cone', angle: 50, radius: 0.05 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    gravity: 4,
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    id: 'linger_smoke', phase: 'linger', anchor: 'target', loop: false, maxParticles: 12,
    lifetime: [0.5, 0.6], speed: [0.1, 0.3], size: [0.5, 0.7], rate: 0, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'circle', radius: 0.2 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.3]],
    velocity: [0, 0.8, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
];

const fire = gradients(FIRE);
export default defineEffect({
  id: 'projectile/orb',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'travel', start: 0.3, end: 1.1 },
    { name: 'impact', start: 1.1, end: 1.4 },
    { name: 'linger', start: 1.4, end: 2 },
  ],
  motion: { kind: 'arc', height: 0.4 },
  defaultElement: 'fire',
  elements: { fire: { gradients: fire }, ice: { gradients: gradients(ICE) } },
  // The base colour of each emitter is its fire gradient; every element overrides all of them.
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fire[e.id]! })),
});
