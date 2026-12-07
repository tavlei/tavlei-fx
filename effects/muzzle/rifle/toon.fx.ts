// muzzle/rifle, toon: the firing flash of a rifle at the barrel (basic intensity, physical), pointing at `to`.
// Silhouette: a MEDIUM CROSS, a long forward flame cone with two side petals splayed forward-up and forward-down off
// the barrel, over a small four-point star. Layers:
// - cross: an outlined four-point star at the barrel (dark shell, near-white core), ~2 frames;
// - cone: a long teardrop stabbing forward along the firing line, three shells (outline, amber body, white core);
// - petals: two shorter outlined flame petals splayed 55 degrees off the line, sliding out along their own axis;
// - sparks: a few hot flecks thrown forward that arc down (no outline: sparks);
// - smoke: a thin string of small flat puffs left along the firing line, drifting up and thinning out last.
// Smoke is low value and saturation, so the flash stays the hottest thing; the only additive layer is a small glow.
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
  glow: [{ t: 0, color: p[2], a: 0.28 }, { t: 1, color: p[1], a: 0 }],
  smoke: bandsAt([[0, p[3], 0.8], [0.12, s[2], 0.7], [0.45, s[1], 0.5], [0.75, s[0], 0.28]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  petal_up_outline: bandsAt([[0, p[0], 1]]),
  petal_down_outline: bandsAt([[0, p[0], 1]]),
  petal_up: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  petal_down: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  petal_up_core: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  petal_down_core: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  cone_outline: bandsAt([[0, p[0], 1]]),
  cone: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  cone_core: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  cross_outline: bandsAt([[0, p[0], 1]]),
  cross: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const OUTLINE = 1.17;

/** An outlined flame teardrop in three shells (dark outline, amber body, near-white core) (streak texture: round head leads along +X turned by `rot`), sliding along its axis. */
const tongue = (id: string, o: { size: number; rot: number; speed: number; life: number; order: number }): Emitter[] => {
  const r = (o.rot * Math.PI) / 180;
  return [[`${id}_outline`, OUTLINE], [id, 1], [`${id}_core`, 0.62]].map(([eid, k]) => ({
    id: eid as string, phase: 'impact', ...at, ...once(),
    lifetime: o.life, size: o.size * (k as number), rotation: o.rot,
    velocity: [o.speed * Math.cos(r), o.speed * Math.sin(r), 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.3, 1.1], [1, 0.35]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: o.order },
  }) as Emitter);
};

// Draw order: glow, smoke, sparks; order 1 the petals, the cone, then the cross star on top.
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.08, size: 1.0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Thin smoke: small puffs born one after another along the firing line, drifting forward and up, thinning out.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.36, 0.42], speed: [0.1, 0.2], size: [0.26, 0.34],
    bursts: [0.01, 0.025, 0.04, 0.055, 0.07].map((time, i) => ({ time, count: 1 + (i % 2) })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 }, space: 'local', velocity: [2.6, 0.6, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.65, 1.15], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.14, 0.2], speed: [0.4, 0.9], size: [0.055, 0.065], bursts: [{ time: 0.005, count: 4 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [8, 1.2, 0], gravity: 14, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...tongue('petal_up', { size: 1.25, rot: 55, speed: 4, life: 0.06, order: 1 }),
  ...tongue('petal_down', { size: 1.25, rot: -55, speed: 4, life: 0.06, order: 1 }),
  ...tongue('cone', { size: 2.1, rot: 0, speed: 9, life: 0.075, order: 1 }),
  {
    id: 'cross_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.05, size: 1.15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'cross', phase: 'impact', ...at, ...once(),
    lifetime: 0.05, size: 0.9, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/rifle',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.48,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'dissipation', start: 0.08, end: 0.48 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
