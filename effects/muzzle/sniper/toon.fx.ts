// muzzle/sniper, toon: the firing flash of a sniper rifle at the barrel (basic intensity, physical), pointing at `to`.
// Silhouette: a LONG THIN spear of flash along the firing line, much longer than wide. Layers:
// - spear: a thin cone mesh from the barrel to a point far forward, three hard bands (dark outline shell, amber body,
//   near-white core), popping past full length on frame 1-2 and pulling back in;
// - vents: the muzzle brake's two side jets, short flame tongues straight up and straight down at the barrel, outlined;
// - sparks: a few fast hot flecks shot along the spear line (no outline: sparks);
// - dust: low flat puffs kicked out sideways and down under the barrel by the brake blast, dusty and slow;
// - shock: a dust shock, small puffs blown out radially from the brake that thin out fast (gone by about frame 6);
// - smoke: flat puffs left along the firing line, drifting up and thinning last; with the dust they carry the tail.
// Smoke and dust are low value and saturation, so the flash stays the hottest thing; the only additive layer is a
// small glow. One look, recoloured per element (physical: warm amber; neutral: cool slate). Numbers are art, tuned by
// eye on the factory renders; none is a target.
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
  glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
  dust: bandsAt([[0, s[2], 0.75], [0.35, s[1], 0.55], [0.7, s[1], 0.3]]),
  dust_fwd: bandsAt([[0, s[2], 0.75], [0.35, s[1], 0.55], [0.7, s[1], 0.3]]),
  shock: bandsAt([[0, p[3], 0.8], [0.15, s[2], 0.7], [0.45, s[1], 0.45], [0.75, s[1], 0.2]]),
  smoke: bandsAt([[0, p[3], 0.85], [0.12, s[2], 0.75], [0.45, s[1], 0.55], [0.75, s[0], 0.3]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  spear_outline: bandsAt([[0, p[0], 1]]),
  vent_outline_up: bandsAt([[0, p[0], 1]]),
  vent_outline_down: bandsAt([[0, p[0], 1]]),
  spear: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  vent_up: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  vent_down: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  spear_core: bandsAt([[0, p[4], 1]]),
  vent_core_up: bandsAt([[0, p[4], 1]]),
  vent_core_down: bandsAt([[0, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
/** Flat mesh texture: an inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

/** Spear: a thin cone along +Y (base at the barrel), turned onto +X; 1 m long at size 1. */
const cone = (radius: number, height: number) =>
  ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: 0, height, segments: 12 });
/** Spear length (m) and scale pop: past full length on frame 1-2, then pulling back toward the barrel. */
const SPEAR = 3.4;
const SPEAR_POP: [number, number][] = [[0, 0.45], [0.3, 1.08], [0.65, 0.8], [1, 0.25]];
const spear = (id: string, radius: number, height: number, life: number, order: number): Emitter => ({
  id, phase: 'impact', ...at, ...once(),
  lifetime: life, size: SPEAR, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: SPEAR_POP, textureSheet: FLAT, rotation3d: [0, 0, -90],
  render: { mode: 'mesh', mesh: cone(radius, height), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
});

/** Vent jets: a streak tongue straight up and one straight down, drifting out from the barrel. */
const VENT_POP: [number, number][] = [[0, 0.5], [0.3, 1.1], [0.65, 0.85], [1, 0.3]];
const vent = (id: string, dir: 1 | -1, size: number, life: number, order: number): Emitter => ({
  id, phase: 'impact', ...at, ...once(),
  lifetime: life, size, rotation: 90 * dir, velocity: [0.6, 4.2 * dir, 0], shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [], sizeOverLifetime: VENT_POP,
  render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
});

// Draw order: order 0 holds glow, dust, dust shock, smoke puffs, sparks (back to front); order 1 the outlines (spear
// shell and vents); order 2 the amber bodies; order 3 the white cores.
const emitters: Emitter[] = [
  {
    // Low glow at the barrel: additive, one beat.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.09, size: 1.2, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  ...([-1, 1] as const).map((side): Emitter => ({
    // Dust kick: low flat puffs pushed out sideways and down under the barrel, spreading and settling.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.62, 0.76], speed: [0.1, 0.35], size: [0.36, 0.5], bursts: [{ time: 0.02, count: 3 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [1.6 * side + 0.4, -1.5, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 0.9], [0.6, 1.15], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  })).map((e, i) => ({ ...e, id: i === 0 ? 'dust' : 'dust_fwd' })),
  {
    // Dust shock: a burst of small dusty puffs blown out radially from the brake, outrunning the flash and thinning
    // fast (gone by about frame 6).
    id: 'shock', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.22, 0.32], speed: [4, 5.2], size: [0.26, 0.34], bursts: [{ time: 0.015, count: 14 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 }, space: 'local', velocity: [0.5, 0, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.25, 1], [0.7, 1.2], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke: a few flat puffs left along the firing line, drifting up and thinning last.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 9,
    lifetime: [0.6, 0.74], speed: [0.3, 0.8], size: [0.34, 0.46],
    bursts: [0.02, 0.035, 0.05].map((time) => ({ time, count: 3 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 }, space: 'local', velocity: [2.6, 0.45, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a few fast hot flecks shot along the spear line.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.14, 0.24], speed: [0.4, 1.2], size: [0.05, 0.06], bursts: [{ time: 0.01, count: 7 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [12, 0, 0], gravity: 3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  spear('spear_outline', 0.08, 1, 0.17, 1),
  vent('vent_outline_up', 1, 1.2, 0.14, 1),
  vent('vent_outline_down', -1, 1.2, 0.14, 1),
  spear('spear', 0.056, 1, 0.17, 2),
  vent('vent_up', 1, 1.02, 0.14, 2),
  vent('vent_down', -1, 1.02, 0.14, 2),
  spear('spear_core', 0.028, 0.8, 0.12, 3),
  vent('vent_core_up', 1, 0.62, 0.1, 3),
  vent('vent_core_down', -1, 0.62, 0.1, 3),
];

export default defineEffect({
  id: 'muzzle/sniper',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.08 }] },
});
