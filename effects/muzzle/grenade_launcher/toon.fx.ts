// muzzle/grenade_launcher, toon: the low THUMP of a grenade launcher at the barrel (basic intensity), pointing at `to`.
// No spikes: a fat round amber lobed pop with a near-white core and a dark outline swells for ~2 frames and breaks
// into the smoke; two side lobes squeezed out up and down and a forward tongue of two lobes thrown along the shot give
// the peak its +X direction; a thin, fast shock ring snaps out round the barrel and fades over ~3 frames while small
// dust puffs scatter from it (a broken dust ring); a few dull chunks and sparks drop out; then a fat ball of lobed smoke puffs rolls forward
// slowly and thins out last. Slower and heavier than muzzle/gun. Smoke is low value and saturation: warm grey on
// physical, cool slate on neutral, so the pop stays the brightest thing.
// Light-background read: every shape is alpha with the ramp's darkest stop as the outline; the only additive layer is a
// small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Smoke = readonly [string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral is a cool slate (pure grey reads colourless). */
const RAMPS: Record<string, { p: Palette; smoke: Smoke }> = {
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#4a4440', '#726b65', '#9c948c'] },
  neutral: { p: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'], smoke: ['#3e4856', '#64707f', '#8e99a8'] },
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
  // Lit by the pop for its first frame, then grey, darkening and thinning as it rolls.
  smoke: bandsAt([[0, p[3], 0.95], [0.1, s[2], 0.9], [0.4, s[1], 0.75], [0.72, s[0], 0.45]]),
  ring: bandsAt([[0, s[2], 0.7], [0.35, s[2], 0.45], [0.7, s[1], 0.22]]),
  dust: bandsAt([[0, s[2], 0.6], [0.35, s[1], 0.45], [0.7, s[0], 0.25]]),
  chunks: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.65, p[1], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  lobes_outline: bandsAt([[0, p[0], 1], [0.7, p[0], 0.4]]),
  lobes: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  // The outline thins out after the peak, so the pop breaks into the smoke instead of holding as a badge.
  pop_outline: bandsAt([[0, p[0], 1], [0.7, p[0], 0.4]]),
  pop: bandsAt([[0, p[3], 1], [0.7, p[2], 1]]),
  pop_core: bandsAt([[0, p[4], 1], [0.85, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
/** Flat mesh texture: an inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

/** The pop: squash then swell past full size, hold a beat, and shrink away (no spikes, so it reads as a thump). */
const POP_SIZE: [number, number][] = [[0, 0.55], [0.25, 1.15], [0.6, 1.05], [1, 0.45]];
/** Lobes squeezed out of the pop: up and down (so it is wider than long) and one thrown forward along the shot. */
const lobe = (id: string, size: number, v: [number, number], order: number): Emitter => ({
  id, phase: 'impact', ...at, ...once(0.005),
  lifetime: 0.1, size, rotation: v[1] * 5, velocity: [v[0], v[1], 0], shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.3]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

// Draw order: batches draw in the order of their first emitter: glow, shock ring mesh, dust puffs, smoke puffs,
// chunks and sparks; order 1 every outline of the pop and its side lobes; order 2 their fills, so the outlines merge
// into one silhouette.
const emitters: Emitter[] = [
  {
    // Low glow at the barrel: additive, one beat, about the pop's core size.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.12, size: 1.1, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Shock ring: a thin pale line of air snapping out round the barrel in ~3 frames, fading by steps (no fat donut).
    id: 'ring', phase: 'impact', ...at, ...once(0.02),
    lifetime: 0.19, size: 2.0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.35, 0.8], [1, 1.1]], textureSheet: FLAT, rotation3d: [90, 0, 0],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.46, outer: 0.5, segments: 48 }, texture: 'disc',
      blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Dust ring: small low grey puffs kicked out radially from the ring, so the shock reads broken and dusty, and
    // carries on a few frames after the line is gone.
    id: 'dust', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.32, 0.42], speed: [2.4, 3.0], size: [0.3, 0.42], bursts: [{ time: 0.03, count: 12 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke: a fat ball of flat lobed puffs rolling forward out of the barrel, slowing, banded light to dark.
    id: 'smoke', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.62, 0.7], speed: [0.3, 0.55], size: [0.95, 1.15], bursts: [{ time: 0.04, count: 5 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.22 }, space: 'local', velocity: [1.7, 0.3, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.18, 1], [0.6, 1.15], [1, 0.75]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Debris chunks: a few dull flat chips tossed out of the barrel and dropping (physical flavour).
    id: 'chunks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.34, 0.42], speed: [1.4, 2.2], size: [0.11, 0.14], bursts: [{ time: 0.02, count: 3 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [3.2, 2.4, 0], gravity: 10,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a few short hot flecks spat forward, falling (no outline: sparks).
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.16, 0.24], speed: [0.8, 1.6], size: [0.06, 0.08], bursts: [{ time: 0.015, count: 5 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'local', velocity: [3, 0.6, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  lobe('lobes_outline', 1.25, [1.4, 7], 1),
  lobe('lobes_outline_dn', 1.25, [1.4, -7], 1),
  lobe('lobes_outline_fwd', 1.3, [9, 0], 1),
  lobe('lobes_outline_tip', 1.0, [17, 0], 1),
  lobe('lobes', 1.05, [1.4, 7], 2),
  lobe('lobes_dn', 1.05, [1.4, -7], 2),
  lobe('lobes_fwd', 1.1, [9, 0], 2),
  lobe('lobes_tip', 0.8, [17, 0], 2),
  {
    // The pop: one fat round lobed puff, outlined, a touch forward of the barrel; squashes, swells, gone in ~2 frames.
    id: 'pop_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.1, size: 1.7, velocity: [2.4, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: POP_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'pop', phase: 'impact', ...at, ...once(),
    lifetime: 0.1, size: 1.46, velocity: [2.4, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: POP_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Hot core of the pop: a smaller near-white puff over the amber body (the body keeps the shape on light ground).
    id: 'pop_core', phase: 'impact', ...at, ...once(),
    lifetime: 0.1, size: 0.95, velocity: [2.4, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: POP_SIZE,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
];

/** The down and forward lobes share the up lobe's ramp. */
const grads = (g: Record<string, Gradient>): Record<string, Gradient> => ({
  ...g, lobes_outline_dn: g.lobes_outline!, lobes_dn: g.lobes!, lobes_outline_fwd: g.lobes_outline!, lobes_fwd: g.lobes!,
  lobes_outline_tip: g.lobes_outline!, lobes_tip: g.lobes!,
});

export default defineEffect({
  id: 'muzzle/grenade_launcher',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.75,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.13 },
    { name: 'dissipation', start: 0.13, end: 0.75 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: grads(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grads(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 18, seconds: 0.12 }] },
});
