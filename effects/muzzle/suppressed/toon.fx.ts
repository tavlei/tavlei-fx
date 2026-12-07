// muzzle/suppressed, toon: the firing of a suppressed gun at the barrel (basic intensity), pointing at `to`. Almost no
// flash: a tiny dull warm pip with a dark outline shows for one frame at the barrel tip; then the hero, a small ball
// of flat banded grey smoke puffs, leaks out of the barrel one puff after another, drifts forward and up, swells and
// thins out; thin pale arc wisps of heat shimmer rise off the barrel in a faint wavy S at low alpha. Smoke is low value and
// saturation: warm grey on physical, cool slate on neutral.
// Light-background read: the pip carries the ramp's darkest stop as its outline, and the smoke is darker than the
// light rig, so the puff holds on both backgrounds; the shimmer is a dark-background accent only. No additive layer.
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

const look = ({ p, smoke: s }: { p: Palette; smoke: Smoke }): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
  // Thin pale wisps: low alpha (bright over dark reads ~3x its `a`), gone before the smoke.
  shimmer: bandsAt([[0, p[4], 0.16], [0.45, s[2], 0.12], [0.75, s[2], 0.06]]),
  // Grey from birth (only the pip is warm), darkening and thinning.
  smoke: bandsAt([[0, s[2], 0.88], [0.42, s[1], 0.72], [0.75, s[0], 0.42]]),
  pip_outline: bandsAt([[0, p[0], 1]]),
  pip: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  };
  return { ...g, shimmer_b: g.shimmer! };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
/** Flat mesh texture: an inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Heat shimmer: thin flat arcs (crescent meshes turned to face the camera) rising off the barrel, in pairs bowed
 * opposite ways, the upper one rising faster, so the column reads as a faint wavy S; each opens up, drifts up and thins out. */
const wisp = (id: string, times: number[], bow: number, rise: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: times.length,
  lifetime: [0.3, 0.36], size: [0.9, 1.05], rotation3d: [90, [bow - 10, bow + 10], 0],
  bursts: times.map((time) => ({ time, count: 1 })),
  shape: { type: 'sphere', radius: 0.04 }, speed: [0.05, 0.12], space: 'local', velocity: [0.8, rise, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.25]], textureSheet: FLAT,
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 0.24, width: 0.05, arc: 130, segments: 24 },
    texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
});

// Draw order: batches draw in the order of their first emitter: shimmer arc meshes, smoke puffs; order 1 the pip on top.
const emitters: Emitter[] = [
  wisp('shimmer', [0.02, 0.1], 0, 3.4),
  wisp('shimmer_b', [0.02, 0.1], 180, 2.2),
  {
    // The hero: small flat lobed puffs leaking out of the barrel tip one after another, drifting forward and up,
    // swelling and thinning out; the first is born with the pip.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.5, 0.6], speed: [0.2, 0.45], size: [0.72, 0.9],
    bursts: [0.005, 0.025, 0.05, 0.075, 0.1, 0.13].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [2.0, 0.7, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.2, 1], [0.65, 1.25], [1, 0.8]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Pip: a tiny dull warm dot at the barrel tip, outlined, one frame.
    id: 'pip_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.05, size: 0.42, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1.1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'pip', phase: 'impact', ...at, ...once(),
    lifetime: 0.05, size: 0.32, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.4, 1.1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'muzzle/suppressed',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'dissipation', start: 0.15, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
