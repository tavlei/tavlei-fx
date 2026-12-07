// muzzle/pistol, realistic (basic, physical): the firing flash of a pistol at the barrel, pointing at `to`. The
// smallest and quickest gun muzzle. For two rendered frames a flash sits at the barrel: a soft hot-gas body and four
// uneven, noise-warped petals (a long one straight down the bore, two short ones splayed up-forward and down-forward, a
// stub kicked back) in a saturated warm orange alpha body that reads on a light background, paler yellow tongues inside
// them and a white-hot additive core; it cools and shrinks on the second frame. Each petal is a stretched sprite that
// drifts slowly backward, so its stretched tail lies forward along the bore from the barrel. A short spray of hot metal
// sparks is spat ahead and arcs down, and one brass casing is kicked up and back, falls and skips once (a short brass
// streak, no mesh). Smoke is a small wisp jet lit from above: overlapping plume sprites
// (textures/procedural/smoke_plume.png), a darker base streamed along the bore at two speeds and sinking a little, and
// a paler layer rising off it, curling (noise) and thinning out softly over a second; a small heat-haze quad wobbles
// over the barrel. Physical palette. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> smoke, lit from above: the sinking base layer is darker, the rising top layer paler; the darkest
 * value stays a mid grey-brown, so no dark line detail shows on a light background. */
const SMOKE_BASE: Gradient = g([[0, '#403a35', 1], [1, '#5e5750', 1]]);
const SMOKE_TOP: Gradient = g([[0, '#746c64', 1], [1, '#9a928a', 1]]);
/** Hot-gas body: a soft orange glow behind the petals, cooling. */
const GAS = g([[0, '#f5b040', 0.95], [0.5, '#e07a1c', 0.75], [1, '#9a4a1c', 0]]);
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** Petal body: saturated warm orange, alpha ~1, cooling to a dull brown edge as it dies. */
const BODY = g([[0, '#f0a030', 1], [0.45, '#e07a1c', 1], [0.8, '#b0521a', 0.85], [1, '#7a3a18', 0]]);
/** Inner tongue: pale yellow-white, then orange. */
const TONGUE = g([[0, P[4], 1], [0.35, P[3], 1], [0.75, '#f5b040', 0.9], [1, '#e88a2a', 0]]);
const SHRINK: [number, number][] = [[0, 0.9], [0.25, 1], [0.7, 0.6], [1, 0.2]];
/** Flash life: covers the first two rendered frames (t = 0.05 and 0.15). */
const FLASH = 0.17;

/**
 * One petal: a stretched sprite drifting slowly along `v`; its stretched tail trails opposite to `v`, so a petal that
 * drifts back (-X) lies forward along the bore. Length = size + |v| * stretch.
 */
const petal = (id: string, v: [number, number, number], size: number, stretch: number, color: Gradient, intensity: number): Emitter => ({
  id, phase: 'impact', ...at, ...once(), lifetime: FLASH, size, velocity: v, space: 'local',
  // Two coincident sprites per petal: one eroded soft sprite is too thin to read on a light background.
  maxParticles: 2, bursts: [{ time: 0, count: 2 }], speed: [0, 0.3], colorOverLifetime: color, sizeOverLifetime: SHRINK,
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity, material: 'lick', order: 1 },
});

/** Smoke wisp layer: plume billboards streamed out for a moment at `v`, curling with noise. `low` is the darker base
 * that sinks; otherwise the paler top layer that rises off it. */
const jet = (id: string, v: [number, number, number], rate: number, size: [number, number], life: [number, number], a: number,
  low: boolean): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate, maxParticles: 8, bursts: [],
  lifetime: life, speed: [0.3, 0.9], size, rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v, gravity: low ? 0.2 : -0.45,
  noise: { strength: 0.12, frequency: 1.4, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: white([[0, 0], [0.08, a], [0.5, a * 0.7], [1, 0]]),
  sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 2.3]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: low ? 'smoke_base' : 'smoke_top', order: -1 },
});

// Draw order: smoke and haze (-1); casing and sparks; petal bodies, then tongues (1); the core on top (2).
const emitters: Emitter[] = [
  // Wisp jet, lit from above: a darker base at two speeds along the bore, sinking a little, and a paler layer rising
  // off it at an angle, uneven so it never reads as a symmetric bow-tie.
  jet('wisp_fast', [2.1, 0.1, 0], 70, [0.26, 0.36], [0.85, 1.0], 0.56, true),
  jet('wisp_mid', [1.3, 0.2, 0], 60, [0.28, 0.38], [0.9, 1.1], 0.56, true),
  jet('wisp_rise', [0.9, 0.6, 0], 60, [0.3, 0.4], [0.95, 1.2], 0.5, false),
  {
    // Heat haze: one subtle quad over the barrel.
    id: 'haze', phase: 'impact', ...at, ...once(0.01), space: 'world',
    lifetime: 0.45, size: 0.6, velocity: [0.3, 0.25, 0], colorOverLifetime: white([[0, 0], [0.15, 0.8], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Casing: one brass casing kicked up and back out of the port, falling and skipping once (a short brass streak).
    id: 'casing', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 1, bursts: [{ time: 0.02, count: 1 }],
    lifetime: 0.8, speed: 0, size: 0.05, shape: { type: 'point' }, space: 'world', velocity: [-1.1, 2.6, 0.3], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.4 },
    colorOverLifetime: g([[0, '#e0b066', 1], [0.85, '#a8783c', 1], [1, '#a8783c', 0]]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a short spray of hot metal grains spat ahead in a narrow fan, mixed lengths, arcing down; a darker amber
    // tail so they hold on light.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.25, 0.5], speed: [0.4, 1.8], size: [0.035, 0.055], bursts: [{ time: 0, count: 6 }, { time: 0.03, count: 3 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [4.6, 0.8, 0], gravity: 8,
    colorOverLifetime: g([[0, P[4], 1], [0.25, P[3], 1], [0.55, '#e8962e', 1], [0.8, '#9a5222', 1], [1, '#6a3a1c', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.055, texture: 'spark', blend: 'alpha', intensity: 1.4 },
  },
  {
    // Hot-gas body: a soft orange glow at the barrel behind the petals, cooling and shrinking on the second frame.
    id: 'gas', phase: 'impact', ...at, ...once(), space: 'local', lifetime: FLASH, size: 0.34, rotation: [0, 360],
    velocity: [1.0, 0, 0], colorOverLifetime: GAS, sizeOverLifetime: SHRINK,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
  },
  // Petal bodies: the long one down the bore, two splayed, a stub kicked back; uneven lengths, never a disc.
  petal('petal_fwd', [-1.3, 0.02, 0], 0.3, 0.6, BODY, 1),
  petal('petal_up', [-0.6, -0.55, 0], 0.2, 0.6, BODY, 1),
  petal('petal_down', [-0.75, 0.38, 0], 0.18, 0.5, BODY, 1),
  petal('petal_back', [0.45, -0.3, 0], 0.12, 0.45, BODY, 1),
  // Inner tongues: paler, narrower, inside the long and the up petal.
  petal('tongue_fwd', [-1.1, 0.02, 0], 0.14, 0.6, TONGUE, 1.2),
  petal('tongue_up', [-0.5, -0.45, 0], 0.09, 0.55, TONGUE, 1.2),
  {
    // Core: the white-hot slit at the barrel, the brightest value, cooling on the second frame.
    id: 'core', phase: 'impact', ...at, ...once(), space: 'local',
    lifetime: FLASH, size: 0.2, velocity: [-0.7, 0, 0], colorOverLifetime: g([[0, P[4], 1], [0.4, P[4], 0.85], [1, P[3], 0]]),
    sizeOverLifetime: SHRINK,
    render: { mode: 'stretched', stretch: 0.45, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/pistol',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 1.2 },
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
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c98a', intensity: [[0, 1.8], [0.6, 1.0], [1, 0]], range: 0.8 }],
});
