// muzzle/suppressed, toon: the firing of a suppressed gun at the barrel (basic intensity), pointing at `to`. Almost no
// flash: a tiny warm lobed pip with a dark outline, near-white for one frame, dull amber the next, at the barrel tip;
// then the hero, a small quick puff of flat banded grey smoke, leaks out of the barrel, drifts forward and up and thins
// out; two pale heat-wisp arcs with dark edges rise off the barrel in a small wavy S; a thin faint thread of smoke hangs
// on into the last frames. Smoke is low value and saturation: warm grey on physical, cool slate on neutral.
// Light-background read: the pip and the wisps carry the ramp's darkest stop as their edge, and the smoke is darker
// than the light rig, so everything holds on both backgrounds. No additive layer.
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
    // Heat wisps: a pale arc over a slightly wider dark edge arc, both thinning out as they rise.
    wisp_edge: bandsAt([[0, p[0], 0.5], [0.45, p[0], 0.32], [0.75, p[0], 0.16]]),
    wisp: bandsAt([[0, p[4], 0.55], [0.45, s[2], 0.4], [0.75, s[2], 0.2]]),
    // Grey from birth (only the flash is warm), darkening and thinning.
    smoke: bandsAt([[0, s[2], 0.9], [0.4, s[1], 0.75], [0.72, s[0], 0.45]]),
    // Late residue: a thin pale thread of smoke left hanging at the barrel.
    linger: bandsAt([[0, s[2], 0.5], [0.45, s[1], 0.35], [0.75, s[1], 0.18]]),
    pip_outline: bandsAt([[0, p[0], 1]]),
    pip: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  };
  return { ...g, wisp_edge_b: g.wisp_edge!, wisp_b: g.wisp! };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
/** Flat mesh texture: an inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Heat wisp: a flat arc (crescent mesh turned to face the camera) rising off the barrel. Two of them bowed opposite
 * ways, the upper one rising faster, read as a small wavy S. No randomness, so the dark edge arc and the pale arc
 * stay exactly together. */
const wisp = (id: string, width: number, bow: number, rise: number): Emitter => ({
  id, phase: 'impact', ...at, ...once(0.03),
  lifetime: 0.4, size: 0.85, rotation3d: [90, bow, 0], velocity: [0.7, rise, 0], shape: { type: 'point' },
  space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]], textureSheet: FLAT,
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 0.24, width, arc: 120, segments: 24 },
    texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
});

// Draw order: batches draw in the order of their first emitter: wisp edge arcs, pale wisp arcs, linger thread, smoke
// puffs; order 1 the flash on top.
const emitters: Emitter[] = [
  wisp('wisp_edge', 0.15, 0, 2.6),
  wisp('wisp_edge_b', 0.15, 180, 1.6),
  wisp('wisp', 0.09, 0, 2.6),
  wisp('wisp_b', 0.09, 180, 1.6),
  {
    // Residue: two small faint puffs leaking out late and rising slowly, so the last frames hold a thin wisp.
    id: 'linger', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.5, 0.56], speed: [0.05, 0.1], size: [0.26, 0.3],
    bursts: [0.1, 0.14].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'local', velocity: [0.5, 0.7, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // The hero: a small quick puff of flat lobed smoke leaking out of the barrel tip, drifting forward and up,
    // swelling a little and thinning out.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.3, 0.36], speed: [0.1, 0.25], size: [0.38, 0.46],
    bursts: [0.005, 0.025, 0.05, 0.075].map((time) => ({ time, count: 1 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [1.6, 0.5, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.25, 1], [0.7, 1.2], [1, 0.8]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a tiny warm lobed pip at the barrel tip, outlined, near-white for one frame then dull amber, gone in two.
    id: 'pip_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.09, size: 0.5, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 0.45]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'pip', phase: 'impact', ...at, ...once(),
    lifetime: 0.09, size: 0.4, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 0.45]],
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
