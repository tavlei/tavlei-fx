// muzzle/pistol, toon: the firing flash of a pistol at the barrel (basic intensity, physical), pointing at `to`.
// Silhouette: a SMALL QUICK four-point star (points on the firing line and across it), the smallest and fastest of the
// gun muzzles. Layers:
// - star: an outlined four-point star (dark shell, amber body, near-white core) that pops past full size on frame 1
//   and is gone by frame 2;
// - tongue: a short stubby flame tongue poking forward out of the star (gives the star its forward lean);
// - sparks: one or two hot flecks thrown forward that arc down (no outline: sparks);
// - wisp: a thin curl of three small smoke puffs, rising off the barrel tip and thinning out last.
// Smoke is low value and saturation, so the flash stays the hottest thing; the only additive layer is a tiny glow.
// One look, recoloured per element (physical: warm amber; neutral: cool slate). Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Smoke = readonly [string, string, string];
/** taxonomy/element.yaml ramps, dark to light, with the smoke greys that go with each (low saturation). */
const RAMPS: Record<string, { p: Palette; smoke: Smoke }> = {
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#4a443f', '#6e6760', '#9a928a'] },
  neutral: { p: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'], smoke: ['#3e4654', '#606b7c', '#8f9aab'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, smoke: s }: { p: Palette; smoke: Smoke }): Record<string, Gradient> => ({
  glow: [{ t: 0, color: p[2], a: 0.25 }, { t: 1, color: p[1], a: 0 }],
  wisp: bandsAt([[0, s[2], 0.8], [0.35, s[2], 0.6], [0.65, s[1], 0.4]]),
  sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  tongue_outline: bandsAt([[0, p[0], 1]]),
  tongue: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  star_outline: bandsAt([[0, p[0], 1]]),
  star: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const POP: [number, number][] = [[0, 0.75], [0.3, 1.2], [1, 0.25]];

// Draw order: glow, wisp puffs, sparks; order 1 the star, then the tongue over it.
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.06, size: 0.8, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Wisp: three small puffs off the barrel tip, one after another, rising and curling back a little.
    id: 'wisp', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.32, 0.38], speed: [0.15, 0.35], size: [0.3, 0.38],
    bursts: [0.01, 0.025, 0.04].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [0.9, 2.4, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.25, 1], [0.7, 1.25], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.12, 0.16], speed: [0.4, 0.8], size: [0.05, 0.06], bursts: [{ time: 0.005, count: 2 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [7, 1.6, 0], gravity: 14, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Star: four points, on and across the firing line; outlined; pops and is gone in ~2 frames.
    id: 'star_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.055, size: 1.25, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'star', phase: 'impact', ...at, ...once(),
    lifetime: 0.055, size: 0.98, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Tongue: a short stubby teardrop poking forward out of the star, drawn over it.
    id: 'tongue_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.065, size: 1.55, velocity: [5, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.05], [1, 0.35]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'tongue', phase: 'impact', ...at, ...once(),
    lifetime: 0.065, size: 1.33, velocity: [5, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.05], [1, 0.35]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/pistol',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.42,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.06 },
    { name: 'dissipation', start: 0.06, end: 0.42 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
