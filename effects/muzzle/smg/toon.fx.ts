// muzzle/smg, toon: a short burst from a submachine gun at the barrel (basic intensity, physical), pointing at `to`.
// Silhouette: a FAST FLICKER BURST, four small stars one after another two steps apart, each a different size and
// alternately thrown out on a thin forward jab, built to repeat at a high fire rate without stacking up. Layers:
// - shot1..shot4: outlined four-point stars (dark shell, amber body, near-white core), each alive ~2-3 steps, sizes
//   varied (small, big, smallest, mid) so the burst flickers rather than repeats;
// - jab2, jab4: a thin forward teardrop under the bigger shots, pointing the burst down the firing line;
// - sparks: a short spray of hot flecks per shot, arcing down through the second half;
// - casings: one brass casing per shot kicked up and back out of the port, tumbling down through the end;
// - puff: one tiny smoke puff per shot, thinning fast (minimal smoke: nothing builds up over a long burst).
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

/** Shot times (s), sizes and whether the shot carries a forward jab. */
const SHOTS: { t: number; size: number; jab: boolean }[] = [
  { t: 0, size: 0.72, jab: false },
  { t: 0.04, size: 1.0, jab: true },
  { t: 0.08, size: 0.58, jab: false },
  { t: 0.12, size: 0.86, jab: true },
];
const TIMES = SHOTS.map((s) => s.t);

const look = ({ p, smoke: s }: { p: Palette; smoke: Smoke }): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    glow: [{ t: 0, color: p[2], a: 0.22 }, { t: 1, color: p[1], a: 0 }],
    puff: bandsAt([[0, s[2], 0.7], [0.4, s[1], 0.5], [0.7, s[1], 0.3]]),
    casings: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  };
  for (const id of [...SHOTS.map((_, i) => `shot${i + 1}`), 'jab2', 'jab4']) {
    g[`${id}_outline`] = bandsAt([[0, p[0], 1]]);
    g[id] = bandsAt([[0, p[3], 1], [0.6, p[2], 1]]);
    g[`${id}_core`] = bandsAt([[0, p[4], 1]]);
  }
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const POP: [number, number][] = [[0, 0.8], [0.35, 1.2], [1, 0.2]];
/** One shape in three shells (dark outline, amber body, near-white core), same timing. */
const shells = (id: string, k: [number, number, number], e: Omit<Emitter, 'id' | 'size'> & { size: number }): Emitter[] =>
  ([[`${id}_outline`, k[0]], [id, k[1]], [`${id}_core`, k[2]]] as [string, number][]).map(([eid, f]) =>
    ({ ...e, id: eid, size: e.size * f }) as Emitter);

// Draw order: glow, puffs, casings, sparks; order 1 the jabs, then the stars over them.
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2, speed: 0,
    bursts: TIMES.map((time) => ({ time, count: 1 })),
    lifetime: 0.04, size: 0.6, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Minimal smoke: one tiny puff per shot off the tip, thinning fast.
    id: 'puff', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.24, 0.3], speed: [0.1, 0.2], size: [0.2, 0.26],
    bursts: TIMES.map((t) => ({ time: t + 0.01, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [1.5, 1.1, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // One brass casing per shot, kicked up and back out of the port, tumbling down through the end.
    id: 'casings', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.3, 0.36], speed: [0.2, 0.5], size: 0.075, bursts: TIMES.map((t) => ({ time: t + 0.01, count: 1 })),
    shape: { type: 'point' }, space: 'local', velocity: [-1.4, 3.6, 0], gravity: 14, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: two hot flecks per shot spat forward, arcing down.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.2, 0.32], speed: [0.6, 1.4], size: [0.04, 0.05], bursts: TIMES.map((time) => ({ time, count: 2 })),
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [5.5, 1.2, 0], gravity: 9,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...SHOTS.filter((s) => s.jab).flatMap((s) => shells(`jab${SHOTS.indexOf(s) + 1}`, [1.2, 1, 0.62], {
    phase: 'impact', ...at, ...once(s.t), lifetime: 0.045, size: 1.15 * s.size, velocity: [9, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.4, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  })),
  ...SHOTS.flatMap((s, i) => shells(`shot${i + 1}`, [1.3, 1, 0.6], {
    phase: 'impact', ...at, ...once(s.t), lifetime: 0.045, size: s.size, velocity: [s.jab ? 5 : 1, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  })),
];

export default defineEffect({
  id: 'muzzle/smg',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.45,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.14 },
    { name: 'dissipation', start: 0.14, end: 0.45 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
