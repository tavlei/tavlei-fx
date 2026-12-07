// muzzle/bow, toon: the string snap of a bow at the hand (basic intensity), pointing at `to`. Silhouette: a bold
// ")" ripple snapping forward off the string. Layers:
// - snap: an outlined flat flash at the nock (outline, mid band, hot core: the brightest value), ~3 frames, shrinking out;
// - ripple: a tapered ")" arc in two bands (dark backing, mid band, hot inner band) that pops out of the string, slides
//   forward and widens, then shrinks out; a smaller echo ripple follows it a beat later;
// - speed lines: a few short stretched lines shot forward along the shot axis;
// - fibers: a few short strands flicked forward and out of the string, slowing and shrinking;
// - dust: two small low flat puffs left hanging at the hand (physical), or two curved streaks over and under (wind).
// Low saturation (basic): the bodies take the ramp's light stops; the darkest stop is the outline, so it reads on
// light. No additive layer. One look, recoloured per element (physical, wind). Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the others. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  dust: only(el, ['physical'], bandsAt([[0, p[2], 0.85], [0.55, p[1], 0.7], [0.85, p[1], 0.45]])),
  lines: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  swirl_up_back: only(el, ['wind'], bandsAt([[0, p[1], 1]])),
  swirl_up: only(el, ['wind'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  swirl_down_back: only(el, ['wind'], bandsAt([[0, p[1], 1]])),
  swirl_down: only(el, ['wind'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  fibers: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  ripple_back: bandsAt([[0, p[0], 1]]),
  ripple: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  ripple_hot: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  echo_back: bandsAt([[0, p[1], 1]]),
  echo: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  snap_outline: bandsAt([[0, p[0], 1]]),
  snap_mid: bandsAt([[0, p[3], 1]]),
  snap: bandsAt([[0, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
/** A thin arc mesh (crescent: centred on +X in XZ, tapering to points at both tips); `rotation3d` [90, 0, 0] stands it
 * up facing the camera as a ")" ahead of the hand. */
const arc = (radius: number, width: number, deg: number, order = 0) =>
  ({ mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order });
const RIPPLE_SIZE: [number, number][] = [[0, 0.35], [0.15, 1.1], [0.35, 1], [0.6, 1.05], [1, 0.15]];
const SWIRL_SIZE: [number, number][] = [[0, 0.4], [0.2, 1.05], [0.5, 1], [1, 0.15]];
/** Root scale of the whole snap (art, by eye). */
const K = 2;
const SNAP_SIZE: [number, number][] = [[0, 0.6], [0.25, 1.15], [0.5, 1], [1, 0.15]];

// Draw order: dust puffs, fiber strands, swirl and ripple arcs (backing under band, by order), then the snap dot on top.
const emitters: Emitter[] = [
  {
    // Dust (physical): two small flat puffs hanging at the hand, drifting up and shrinking out last.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2, bursts: [{ time: 0.01, count: 2 }],
    lifetime: [0.32, 0.38], speed: [0.2, 0.5], size: [0.14 * K, 0.18 * K], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [0.8, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Fibers: a few short thin strands flicked forward and out of the string, slowing, shrinking out.
    id: 'fibers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0.005, count: 5 }],
    lifetime: [0.14, 0.2], speed: [2, 4], size: [0.06, 0.08], shape: { type: 'sphere', radius: 0.1 },
    space: 'local', velocity: [4.5, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Speed lines: four short stretched lines shot straight forward along the shot axis, over and under it.
    id: 'lines', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.01, count: 4 }],
    lifetime: [0.14, 0.18], speed: 0, size: [0.07, 0.09], shape: { type: 'circle', radius: 0.32 },
    space: 'local', velocity: [6, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.2, 1], [0.6, 0.9], [1, 0.15]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Wind: two curved streaks peeling off the string, one over and one under the line, sliding forward.
  ...([['up', 90], ['down', -90]] as [string, number][]).flatMap(([side, yaw]) => [
    {
      id: `swirl_${side}_back`, phase: 'impact' as const, ...at, ...once(0.015), lifetime: 0.3, size: K,
      rotation3d: [90, yaw, 0] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const,
      velocity: [1.6, 0, 0] as [number, number, number], colorOverLifetime: [], sizeOverLifetime: SWIRL_SIZE,
      render: arc(0.26, 0.11, 80, 1),
    },
    {
      id: `swirl_${side}`, phase: 'impact' as const, ...at, ...once(0.015), lifetime: 0.3, size: K,
      rotation3d: [90, yaw, 0] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const,
      velocity: [1.6, 0, 0] as [number, number, number], colorOverLifetime: [], sizeOverLifetime: SWIRL_SIZE,
      render: arc(0.25, 0.07, 72, 2),
    },
  ]),
  {
    // Ripple: a thin ")" off the string, dark backing under a light band, sliding forward and widening.
    id: 'ripple_back', phase: 'impact', ...at, ...once(), lifetime: 0.24, size: 1.3 * K, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [2.6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.3, 0.15, 124, 1),
  },
  {
    id: 'ripple', phase: 'impact', ...at, ...once(), lifetime: 0.24, size: 1.3 * K, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [2.6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.288, 0.11, 116, 2),
  },
  {
    // Hot inner band of the ripple.
    id: 'ripple_hot', phase: 'impact', ...at, ...once(), lifetime: 0.24, size: 1.3 * K, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [2.6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.282, 0.05, 96, 3),
  },
  {
    // Echo: a smaller, dimmer ripple a beat behind.
    id: 'echo_back', phase: 'impact', ...at, ...once(0.04), lifetime: 0.22, size: 0.9 * K, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [2, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.3, 0.14, 114, 1),
  },
  {
    id: 'echo', phase: 'impact', ...at, ...once(0.04), lifetime: 0.22, size: 0.9 * K, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [2, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.288, 0.09, 106, 2),
  },
  {
    // Snap: an outlined flat flash at the nock (outline, mid band, hot core: the brightest value), shrinking out over
    // ~3 frames.
    id: 'snap_outline', phase: 'impact', ...at, ...once(), lifetime: 0.1, size: 0.48, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: SNAP_SIZE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'snap_mid', phase: 'impact', ...at, ...once(), lifetime: 0.1, size: 0.4, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: SNAP_SIZE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'snap', phase: 'impact', ...at, ...once(), lifetime: 0.1, size: 0.24, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: SNAP_SIZE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
];

export default defineEffect({
  id: 'muzzle/bow',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.06 },
    { name: 'dissipation', start: 0.06, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
