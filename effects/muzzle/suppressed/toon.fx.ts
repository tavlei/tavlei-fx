// muzzle/suppressed, toon: the firing of a suppressed gun at the barrel (basic intensity), pointing at `to`. Almost no
// flash: a tiny forward slit of flame with a dark outline, pointing along the aim, near-white for one frame, dull
// amber the next, at the barrel tip, with three tiny hot flecks spat forward; then the hero, a small quick puff of
// gas, warm for a frame then flat banded two-tone grey (lit top over a darker shade), leaks out of the
// barrel, drifts forward and up and thins out; a thin faint thread of smoke hangs on into the last frames. Smoke is
// low value and saturation: warm grey on physical, cool slate on neutral.
// Light-background read: the slit carries the ramp's darkest stop as its edge, and the smoke is darker than the light
// rig, so everything holds on both backgrounds. No additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Smoke = readonly [string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral is a cool slate (pure grey reads colourless). */
const RAMPS: Record<string, { p: Palette; smoke: Smoke }> = {
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#5a534d', '#7e766f', '#a59d95'] },
  neutral: { p: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'], smoke: ['#4c5868', '#6e7b8c', '#97a3b2'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, smoke: s }: { p: Palette; smoke: Smoke }): Record<string, Gradient> => ({
    // Grey from birth (only the flash is warm), darkening and thinning.
    // Born as a warm puff of hot gas for a frame, then grey.
    smoke: bandsAt([[0, p[3], 0.95], [0.1, s[2], 0.9], [0.4, s[1], 0.75], [0.72, s[0], 0.45]]),
    // Shade under the puff: the same puffs a little lower and darker, so the cloud reads two-tone (lit top, shade).
    smoke_shade: bandsAt([[0, p[2], 0.9], [0.1, s[1], 0.85], [0.4, s[0], 0.7], [0.72, s[0], 0.4]]),
    vent: bandsAt([[0, s[2], 0.55], [0.5, s[1], 0.4]]),
    vent2: bandsAt([[0, s[2], 0.55], [0.5, s[1], 0.4]]),
    flecks: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 1]]),
    // Late residue: a thin pale thread of smoke left hanging at the barrel.
    linger: bandsAt([[0, s[2], 0.5], [0.45, s[1], 0.35], [0.75, s[1], 0.18]]),
    pip_outline: bandsAt([[0, p[0], 1]]),
    pip: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: batches draw in the order of their first emitter: linger thread, smoke puffs; order 1 the flash on top.
const emitters: Emitter[] = [
  {
    // Residue: two small faint puffs leaking out late and rising slowly, so the last frames hold a thin wisp.
    id: 'linger', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.38, 0.42], speed: [0.05, 0.1], size: [0.26, 0.3],
    bursts: [0.1, 0.14].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [0.5, 0.7, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Suppressor cue: tiny gas puffs vent sideways out of the can (up and down across the aim), low and faint.
    id: 'vent', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.2, 0.26], speed: [0.1, 0.2], size: [0.2, 0.24],
    bursts: [0.03, 0.06].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [0.3, 1.1, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Second side vent, the other way.
    id: 'vent2', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.2, 0.26], speed: [0.1, 0.2], size: [0.2, 0.24],
    bursts: [0.03, 0.06].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [0.3, -1.1, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'smoke_shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.3, 0.36], speed: [0.1, 0.25], size: [0.5, 0.58],
    bursts: [0.005, 0.025, 0.05, 0.075].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [1.5, 0.15, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.25, 1], [0.7, 1.2], [1, 0.8]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // The hero: a small quick puff of flat lobed smoke leaking out of the barrel tip, drifting forward and up,
    // swelling a little and thinning out.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.3, 0.36], speed: [0.1, 0.25], size: [0.46, 0.54],
    bursts: [0.005, 0.025, 0.05, 0.075].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [1.6, 0.5, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.25, 1], [0.7, 1.2], [1, 0.8]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flecks: three tiny hot flecks spat forward out of the can, arcing down (no outline: sparks).
    id: 'flecks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3, bursts: [{ time: 0.005, count: 3 }],
    lifetime: [0.14, 0.2], speed: [0.4, 1], size: 0.035, shape: { type: 'sphere', radius: 0.02 }, space: 'local',
    velocity: [5, 0.8, 0], gravity: 8, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Flash: a tiny forward slit (tapered streak along the aim, head forward) at the barrel tip, outlined, near-white
    // for one frame then dull amber, gone in two.
    id: 'pip_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.09, size: 0.62, velocity: [0.8, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.45]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'pip', phase: 'impact', ...at, ...once(),
    lifetime: 0.09, size: 0.52, velocity: [0.8, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.45]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/suppressed',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.55,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'dissipation', start: 0.15, end: 0.55 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
