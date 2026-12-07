// muzzle/smg, toon: the firing flash of a submachine gun at the barrel (basic intensity, physical), pointing at `to`.
// Silhouette: a FAST DOUBLE-STAR FLICKER, two tiny stars one frame apart (a small + at the barrel, then a bigger + thrown
// further out with a thin forward jab), built to repeat at a high fire rate without stacking up. Layers:
// - x_star, plus_star: outlined four-point stars (dark shell, amber body, near-white core), each alive ~2 frames;
// - jab: a thin forward teardrop under the second star, so the flicker points down the firing line;
// - casing: one brass casing kicked up and back out of the port, tumbling down (no outline);
// - puff: two tiny smoke puffs, gone within a third of a second (minimal smoke, nothing builds up over a burst).
// Smoke is low value and saturation; the only additive layer is a tiny glow per shot. One look, recoloured per element
// (physical: warm amber; neutral: cool slate). Numbers are art, tuned by eye on the factory renders; none is a target.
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
  glow: [{ t: 0, color: p[2], a: 0.22 }, { t: 1, color: p[1], a: 0 }],
  puff: bandsAt([[0, s[2], 0.7], [0.4, s[1], 0.5], [0.7, s[1], 0.3]]),
  casing: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  x_star_outline: bandsAt([[0, p[0], 1]]),
  x_star: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  x_star_core: bandsAt([[0, p[4], 1]]),
  plus_star_outline: bandsAt([[0, p[0], 1]]),
  plus_star: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  plus_star_core: bandsAt([[0, p[4], 1]]),
  jab_outline: bandsAt([[0, p[0], 1]]),
  jab: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  jab_core: bandsAt([[0, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const POP: [number, number][] = [[0, 0.8], [0.35, 1.2], [1, 0.2]];
/** One outlined star in three shells: dark outline, amber body, near-white core, same timing. */
const star = (id: string, time: number, size: number, rotation: number, vx: number): Emitter[] =>
  [[`${id}_outline`, 1.3], [id, 1], [`${id}_core`, 0.6]].map(([eid, k]) => ({
    id: eid as string, phase: 'impact', ...at, ...once(time),
    lifetime: 0.045, size: size * (k as number), rotation, velocity: [vx, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }) as Emitter);

// Draw order: glow, puffs, casing; order 1 the two stars and the jab.
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2, speed: 0,
    bursts: [{ time: 0, count: 1 }, { time: 0.05, count: 1 }],
    lifetime: 0.045, size: 0.6, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Minimal smoke: two tiny puffs, one per shot, popped off the tip and gone fast (so repeats never stack up).
    id: 'puff', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.26, 0.3], speed: [0.1, 0.2], size: [0.22, 0.26],
    bursts: [{ time: 0.01, count: 1 }, { time: 0.06, count: 1 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [1.4, 1.0, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // A brass casing kicked up and back out of the ejection port, tumbling down.
    id: 'casing', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 0.075, bursts: [{ time: 0.01, count: 1 }],
    shape: { type: 'point' }, space: 'local', velocity: [-1.6, 3.4, 0], gravity: 16, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Shot 1: a small + star at the barrel. Shot 2, three steps later: a bigger + star thrown further out, with the jab.
  ...star('x_star', 0, 0.8, 0, 0),
  ...star('plus_star', 0.05, 0.95, 0, 7),
  {
    // Jab: a thin forward stab under shot 2 so the double flicker points along the firing line.
    id: 'jab_outline', phase: 'impact', ...at, ...once(0.05),
    lifetime: 0.045, size: 1.2, velocity: [9, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.4, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'jab', phase: 'impact', ...at, ...once(0.05),
    lifetime: 0.045, size: 1.02, velocity: [9, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.4, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'jab_core', phase: 'impact', ...at, ...once(0.05),
    lifetime: 0.045, size: 0.62, velocity: [9, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.4, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/smg',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
