// muzzle/smg, realistic (basic, physical): a short four-round burst from a submachine gun at the barrel, pointing at
// `to`. Built to repeat fast without stacking: every round lives about one frame and the next one replaces it. Every
// round has its own flash shape, never an oval: a forward cone with side prongs (round 1), a long narrow spear with one
// prong up (2), a short wide cone with three prongs and a back stub (3), a tilted cone with one long prong down (4).
// Each is built from a soft hot-gas body and noise-warped petals in a saturated warm orange alpha body that reads on a
// light background, a pale inner tongue down the longest petal and a white-hot additive slit core; a petal drifts
// slowly back so its stretched tail lies forward along the bore. Per round a pinch of hot metal sparks is spat ahead
// and arcs down, and a brass casing (a short brass streak) is kicked up and back, falls and skips once. Minimal smoke:
// a thin jet of plume sprites (textures/procedural/smoke_plume.png) lit from above: a darker base streamed ahead down
// the bore through the burst and sinking, and a paler layer rising off it; they curl (noise) and thin out softly over a
// second. A small heat-haze quad wobbles over the barrel. Physical palette. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> smoke, lit from above: the sinking base layer is darker, the rising top layer paler; the darkest
 * value stays a mid grey-brown, so no dark line detail shows on a light background. */
const SMOKE_BASE: Gradient = g([[0, '#403a35', 1], [1, '#5e5750', 1]]);
const SMOKE_TOP: Gradient = g([[0, '#746c64', 1], [1, '#9a928a', 1]]);
/** Hot-gas body: a soft orange glow behind the petals, cooling. */
const GAS = g([[0, '#f5b040', 0.95], [0.5, '#e07a1c', 0.75], [1, '#9a4a1c', 0]]);
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
/** Shot times: one round every 0.1 s (600 rpm). */
const SHOTS = [0.01, 0.11, 0.21, 0.31];
const per = (count: number, dt = 0) => SHOTS.map((t) => ({ time: t + dt, count }));
/** Jet and licks: white-hot root, pale yellow, dull amber, a dusty brown edge as it dies. */
/** Petal body: saturated warm orange, alpha ~1, cooling to a dull brown edge. */
const BODY = g([[0, '#f0a030', 1], [0.45, '#e07a1c', 1], [0.8, '#b0521a', 0.85], [1, '#7a3a18', 0]]);
/** Inner tongue: pale yellow-white, then orange. */
const TONGUE = g([[0, P[4], 1], [0.35, P[3], 1], [0.75, '#f5b040', 0.9], [1, '#e88a2a', 0]]);
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SHRINK: [number, number][] = [[0, 0.9], [0.3, 1], [0.75, 0.6], [1, 0.25]];
const FLASH = 0.075;

/** Petal [vx, vy, size, stretch]: drifts slowly along v; its stretched tail lies opposite, so vx < 0 points forward. */
type Petal = [vx: number, vy: number, size: number, stretch: number];
/** Every round its own flash: a forward cone with side prongs, each round a different set (never the same oval). */
const SHAPES: Petal[][] = [
  [[-1.3, 0, 0.2, 0.5], [-0.55, -0.5, 0.12, 0.5], [-0.6, 0.45, 0.11, 0.45]], // cone + up and down prongs
  [[-1.6, 0.05, 0.17, 0.55], [-0.7, -0.35, 0.1, 0.45]], // long narrow spear, one prong up
  [[-0.9, 0, 0.24, 0.45], [-0.45, -0.6, 0.13, 0.45], [-0.5, 0.55, 0.13, 0.45], [0.35, -0.3, 0.09, 0.4]], // short wide, three prongs and a back stub
  [[-1.2, -0.12, 0.2, 0.5], [-0.65, 0.5, 0.13, 0.5]], // tilted cone, one long prong down
];

/** Round i's flash: a soft hot-gas body, orange petal bodies (two coincident sprites each, so they hold on light, each
 * with a small random jitter), a pale inner tongue down the longest petal, and a white-hot additive slit core. */
const round = (i: number): Emitter[] => {
  const t = SHOTS[i]!;
  const base = { phase: 'impact' as const, ...at, loop: false, rate: 0, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
  const [lead] = SHAPES[i]!;
  return [
    {
      ...base, id: `r${i + 1}_gas`, maxParticles: 1, bursts: [{ time: t, count: 1 }], lifetime: FLASH, size: 0.28,
      rotation: [0, 360], velocity: [1.2, 0, 0], colorOverLifetime: GAS, sizeOverLifetime: SHRINK,
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
    },
    ...SHAPES[i]!.map(([vx, vy, size, stretch], j): Emitter => ({
      ...base, id: `r${i + 1}_petal${j + 1}`, maxParticles: 2, bursts: [{ time: t, count: 2 }], lifetime: FLASH, size: size * 1.25,
      speed: [0, 0.3],
      velocity: [vx * 1.2, vy * 1.2, 0], colorOverLifetime: BODY, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
    })),
    {
      ...base, id: `r${i + 1}_tongue`, maxParticles: 1, bursts: [{ time: t, count: 1 }], lifetime: FLASH, size: lead![2] * 0.5,
      velocity: [lead![0] * 0.85, lead![1], 0], colorOverLifetime: TONGUE, sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch: lead![3], texture: 'soft_circle', blend: 'alpha', intensity: 1.2, material: 'lick', order: 1 },
    },
    {
      ...base, id: `r${i + 1}_core`, maxParticles: 1, bursts: [{ time: t, count: 1 }], lifetime: FLASH, size: 0.15,
      velocity: [-0.6, 0, 0], colorOverLifetime: g([[0, P[4], 1], [0.5, P[4], 0.85], [1, P[3], 0]]), sizeOverLifetime: SHRINK,
      render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'additive', intensity: 2.3, order: 2 },
    },
  ];
};

/** Smoke layer: plume billboards streamed out through the burst at `v`, curling with noise. `low` is the darker base that
 * sinks; otherwise the paler top layer that rises off it. */
const smoke = (id: string, v: [number, number, number], rate: number, size: [number, number], a: number, low: boolean): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate, maxParticles: 20, bursts: [],
  lifetime: [0.7, 0.9], speed: [0.05, 0.2], size, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v, gravity: low ? 0.2 : -0.35,
  noise: { strength: 0.1, frequency: 1.4, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: white([[0, 0], [0.08, a], [0.5, a * 0.7], [1, 0]]),
  sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 2.2]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: low ? 'smoke_base' : 'smoke_top', order: -1 },
});

// Draw order: smoke and haze (-1); casings and sparks; gas, petals and tongues (1); cores on top (2).
const emitters: Emitter[] = [
  // Smoke, lit from above: a darker base jet carried ahead down the bore and sinking, and a paler layer rising off it.
  smoke('smoke_base', [2.4, 0.1, 0], 45, [0.22, 0.3], 0.45, true),
  smoke('smoke_top', [1.8, 0.45, 0], 28, [0.24, 0.34], 0.38, false),
  {
    // Heat haze: one subtle quad over the barrel for the burst.
    id: 'haze', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.01, count: 1 }],
    shape: { type: 'point' }, space: 'world', lifetime: 0.6, size: 0.6, velocity: [0.3, 0.2, 0],
    colorOverLifetime: white([[0, 0], [0.15, 0.8], [1, 0]]), sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Casings: one brass casing per shot, kicked up and back out of the port, falling and skipping once (short brass
    // streaks, no mesh).
    id: 'casings', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.75, 0.9], speed: [0.1, 0.4], size: 0.05, bursts: per(1, 0.015),
    shape: { type: 'point' }, space: 'world', velocity: [-1.0, 2.6, 0.4], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.4 },
    colorOverLifetime: g([[0, '#e0b066', 1], [0.85, '#a8783c', 1], [1, '#a8783c', 0]]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a pinch of hot metal grains per shot spat ahead in a narrow fan, mixed lengths, arcing down; a darker
    // amber tail so they hold on light.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 18,
    lifetime: [0.22, 0.4], speed: [0.4, 1.6], size: [0.035, 0.055], bursts: per(4),
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [4.6, 0.7, 0], gravity: 8,
    colorOverLifetime: g([[0, P[4], 1], [0.25, P[3], 1], [0.55, '#e8962e', 1], [0.8, '#9a5222', 1], [1, '#6a3a1c', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.4 },
  },
  ...SHOTS.flatMap((_, i) => round(i)),
];

export default defineEffect({
  id: 'muzzle/smg',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.36 },
    { name: 'dissipation', start: 0.36, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    // Flame petal and gas: a soft blob warped by noise so its edge is ragged, never a clean ellipse; no dissolve, so no
    // dark knotted lines.
    lick: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0.4, 0] },
      { node: 'soft', distance: 0.2 },
    ] },
    // The plume atlas is white: its brightness picks the layer's smoke ramp; a light warp softens the cell edges.
    smoke_base: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'distortion', strength: 0.03, scale: 1.2, scroll: [0.1, 0.2] },
      { node: 'ramp', input: 'luma', gradient: SMOKE_BASE },
      { node: 'soft', distance: 0.3 },
    ] },
    smoke_top: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'distortion', strength: 0.03, scale: 1.2, scroll: [0.1, 0.2] },
      { node: 'ramp', input: 'luma', gradient: SMOKE_TOP },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c98a', intensity: [[0, 1.4], [0.25, 0.4], [0.3, 1.3], [0.55, 0.4], [0.6, 1.3], [0.85, 0.4], [0.9, 1.2], [1, 0]], range: 0.8 }],
});
