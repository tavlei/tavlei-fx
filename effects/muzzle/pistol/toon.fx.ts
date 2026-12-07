// muzzle/pistol, toon: the firing flash of a pistol at the barrel (basic intensity, physical), pointing at `to`.
// Silhouette: a SMALL SPIKY POP, a hot little lobed ball at the muzzle with a crown of short hot spikes shot out of
// it (longest forward), the smallest and quickest of the gun muzzles. Layers:
// - ball: an outlined lobed hot ball at the barrel (thin brown rim, amber body, big near-white core), ~2 frames, pushed a
//   little forward;
// - spikes: short hot needles fanned forward out of the muzzle (+X), none back into the gun (stretched along motion);
// - sparks: a fan of hot flecks spat forward that arc down through the rest of the shot (no outline: sparks);
// - wisp: a short curl of small smoke puffs rising off the barrel tip, gone by the end.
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
  wisp: bandsAt([[0, s[2], 0.75], [0.35, s[2], 0.55], [0.7, s[1], 0.3]]),
  sparks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  spikes: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  ball_outline: bandsAt([[0, p[1], 1]]),
  ball: bandsAt([[0, p[3], 1], [0.75, p[2], 1]]),
  ball_core: bandsAt([[0, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

/** Three concentric shells of one shape (outline, body, core), same timing. */
const shells = (id: string, scales: [number, number, number], e: Omit<Emitter, 'id' | 'size'> & { size: number }): Emitter[] =>
  ([[`${id}_outline`, scales[0]], [id, scales[1]], [`${id}_core`, scales[2]]] as [string, number][]).map(([eid, k]) =>
    ({ ...e, id: eid, size: e.size * k }) as Emitter);

// Draw order: glow, wisp, sparks; order 1 the ball, then the spikes over it.
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.06, size: 0.8, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Wisp: three small puffs off the tip, one after another, rising and curling; short-lived.
    id: 'wisp', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.3, 0.36], speed: [0.15, 0.3], size: [0.24, 0.32],
    bursts: [0.015, 0.03, 0.045].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [1.4, 2.2, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.55]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a short fan spat forward, arcing down, lasting into the wisp.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.26, 0.38], speed: [0.6, 1.4], size: [0.04, 0.05], bursts: [{ time: 0.005, count: 4 }, { time: 0.03, count: 2 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [4.5, 1.6, 0], gravity: 9,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...shells('ball', [1.14, 1, 0.66], {
    phase: 'impact', ...at, ...once(), lifetime: 0.055, size: 0.75, rotation: 15, velocity: [1.5, 0, 0], shape: { type: 'point' },
    space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1.15], [1, 0.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  }),
  {
    // Spikes: short hot needles shot out of the ball, biased forward, gone in ~2 frames (no outline).
    id: 'spikes', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12, bursts: [{ time: 0, count: 12 }],
    lifetime: [0.045, 0.06], speed: [3, 7], size: [0.07, 0.09], shape: { type: 'sphere', radius: 0.05 },
    space: 'local', velocity: [19, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.02, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/pistol',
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
