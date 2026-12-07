// muzzle/bow, toon: the string snap of a bow at the hand (basic intensity), pointing at `to`. Silhouette: a SMALL
// THIN ")" ripple snapping forward off the string. Layers:
// - snap: a tiny outlined dot at the nock, the brightest value, ~3 frames, shrinking out;
// - ripple: a thin tapered ")" arc (dark backing under a light band) that pops out of the string, slides forward and
//   widens, then thins away; a smaller echo ripple follows it a beat later;
// - fibers: a few short thin strands flicked forward and out of the string, slowing and shrinking;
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
  dust: only(el, ['physical'], bandsAt([[0, p[2], 0.6], [0.45, p[1], 0.5], [0.8, p[1], 0.25]])),
  swirl_up_back: only(el, ['wind'], bandsAt([[0, p[1], 1]])),
  swirl_up: only(el, ['wind'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  swirl_down_back: only(el, ['wind'], bandsAt([[0, p[1], 1]])),
  swirl_down: only(el, ['wind'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  fibers: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  ripple_back: bandsAt([[0, p[0], 1]]),
  ripple: bandsAt([[0, p[4], 1], [0.35, p[3], 1]]),
  echo_back: bandsAt([[0, p[1], 1]]),
  echo: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  snap_outline: bandsAt([[0, p[0], 1]]),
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
const RIPPLE_SIZE: [number, number][] = [[0, 0.35], [0.2, 1.1], [0.4, 1], [0.75, 1.1], [1, 0.35]];
const SWIRL_SIZE: [number, number][] = [[0, 0.4], [0.3, 1.05], [0.7, 1], [1, 0.3]];

// Draw order: dust puffs, fiber strands, swirl and ripple arcs (backing under band, by order), then the snap dot on top.
const emitters: Emitter[] = [
  {
    // Dust (physical): two small flat puffs hanging at the hand, drifting up and shrinking out last.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2, bursts: [{ time: 0.01, count: 2 }],
    lifetime: [0.26, 0.32], speed: [0.1, 0.25], size: [0.14, 0.18], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.04 }, space: 'local', velocity: [0.4, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Fibers: a few short thin strands flicked forward and out of the string, slowing, shrinking out.
    id: 'fibers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5, bursts: [{ time: 0.005, count: 5 }],
    lifetime: [0.12, 0.18], speed: [1, 2], size: [0.035, 0.045], shape: { type: 'sphere', radius: 0.05 },
    space: 'local', velocity: [2.6, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Wind: two curved streaks peeling off the string, one over and one under the line, sliding forward.
  ...([['up', 90], ['down', -90]] as [string, number][]).flatMap(([side, yaw]) => [
    {
      id: `swirl_${side}_back`, phase: 'impact' as const, ...at, ...once(0.015), lifetime: 0.2, size: 1,
      rotation3d: [90, yaw, 0] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const,
      velocity: [1.0, 0, 0] as [number, number, number], colorOverLifetime: [], sizeOverLifetime: SWIRL_SIZE,
      render: arc(0.26, 0.085, 80, 1),
    },
    {
      id: `swirl_${side}`, phase: 'impact' as const, ...at, ...once(0.015), lifetime: 0.2, size: 1,
      rotation3d: [90, yaw, 0] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const,
      velocity: [1.0, 0, 0] as [number, number, number], colorOverLifetime: [], sizeOverLifetime: SWIRL_SIZE,
      render: arc(0.25, 0.05, 72, 2),
    },
  ]),
  {
    // Ripple: a thin ")" off the string, dark backing under a light band, sliding forward and widening.
    id: 'ripple_back', phase: 'impact', ...at, ...once(), lifetime: 0.18, size: 1.3, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [1.6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.3, 0.13, 124, 1),
  },
  {
    id: 'ripple', phase: 'impact', ...at, ...once(), lifetime: 0.18, size: 1.3, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [1.6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.285, 0.085, 116, 2),
  },
  {
    // Echo: a smaller, dimmer ripple a beat behind.
    id: 'echo_back', phase: 'impact', ...at, ...once(0.04), lifetime: 0.16, size: 0.9, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [1.2, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.3, 0.12, 114, 1),
  },
  {
    id: 'echo', phase: 'impact', ...at, ...once(0.04), lifetime: 0.16, size: 0.9, rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', velocity: [1.2, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: RIPPLE_SIZE, render: arc(0.285, 0.075, 106, 2),
  },
  {
    // Snap: a tiny outlined dot at the nock, the brightest value, gone in ~3 frames.
    id: 'snap_outline', phase: 'impact', ...at, ...once(), lifetime: 0.07, size: 0.2, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'snap', phase: 'impact', ...at, ...once(), lifetime: 0.07, size: 0.14, shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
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
