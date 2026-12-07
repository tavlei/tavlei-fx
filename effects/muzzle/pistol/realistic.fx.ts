// muzzle/pistol, realistic (basic, physical): the firing flash of a pistol at the barrel, pointing at `to`. The smallest
// and quickest gun muzzle: for one frame a white-hot core sits in a small petal flash of four short, uneven,
// noise-eroded tongues over a darker amber body (the longest straight down the bore, two short ones splayed up-forward and down-forward, a stub
// kicked a little back), all velocity-stretched so the flash is longer than it is tall; one or two hot metal sparks
// are spat ahead and arc down; then a thin wisp of grey-brown smoke (textures/procedural/smoke_plume.png on a smoke
// ramp: a few overlapping sprites of different size and turn, stretched along their drift, plus a thin trail rising
// off the barrel) leaves the barrel, slows,
// curls up and thins out over a second; a small heat-haze quad wobbles over the barrel. Physical palette, low
// saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> warm smoke: a dark grey-brown underside and a lit, paler top (reads on dark and light). */
const SMOKE: Gradient = g([[0, '#2e2925', 1], [0.45, '#4f4740', 1], [1, '#8a8077', 1]]);
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
/** Flash tongue colour: white-hot at the root, pale yellow, dull amber, a dusty brown edge as it dies. */
const TONGUE = g([[0, P[4], 1], [0.3, P[3], 1], [0.5, '#c98040', 1], [0.85, '#8e5530', 0.75], [1, '#6e4630', 0]]);
/** Flash body: a darker amber shell under the tongues, so the flash keeps its shape on a light background. */
const BODY = g([[0, P[3], 0.9], [0.35, '#d08a44', 0.85], [0.75, '#a0643a', 0.7], [1, '#6e4a30', 0]]);

/** One flash tongue: a short noise-eroded stretched lick thrown along `v` (local, +X forward). */
const tongue = (id: string, v: [number, number, number], size: number, life: number, stretch: number): Emitter => ({
  id, phase: 'impact', ...at, ...once(), lifetime: life, size, velocity: v, space: 'local',
  colorOverLifetime: TONGUE, sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.55]],
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'lick', order: 1 },
});

/** One smoke lobe: plume sprites drifting at `v`, stretched a little along it. */
const lobe = (id: string, v: [number, number, number], time: number, count: number, size: [number, number],
  life: [number, number]): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: count,
  lifetime: life, speed: [0.05, 0.2], size, rotation: [0, 360],
  bursts: [{ time, count }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
  velocity: v, gravity: -0.45, colorOverLifetime: g([[0, '#ffffff', 0], [0.06, '#ffffff', 0.68], [0.5, '#ffffff', 0.48], [1, '#ffffff', 0]]),
  sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.7]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'stretched', stretch: 0.3, texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
});

// Draw order: smoke and haze (-1) under everything; sparks; the body and tongues (1); the core on top (2).
const emitters: Emitter[] = [
  // Wisp: three lobes of overlapping plume sprites pushed out of the barrel at different speeds, so the smoke is one
  // ragged mass stretched along the bore (fast lobe ahead, slow lobe at the barrel), slowing and climbing.
  lobe('wisp_far', [1.5, 0.35, 0], 0.02, 2, [0.42, 0.6], [1.0, 1.15]),
  lobe('wisp_mid', [0.85, 0.5, 0.05], 0.035, 2, [0.5, 0.7], [1.1, 1.3]),
  lobe('wisp_near', [0.35, 0.55, -0.05], 0.05, 1, [0.55, 0.7], [1.15, 1.3]),
  {
    // Curl: a thin trail of smaller sprites left at the barrel for a moment, rising off it, so the wisp is one ragged
    // ribbon from the barrel up, not a lone ball.
    id: 'curl', phase: 'impact', ...at, loop: false, rate: 60, maxParticles: 8,
    lifetime: [0.8, 1.1], speed: [0.05, 0.15], size: [0.3, 0.45], rotation: [0, 360],
    bursts: [], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
    velocity: [0.3, 0.7, 0], gravity: -0.5, colorOverLifetime: g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.6], [0.5, '#ffffff', 0.42], [1, '#ffffff', 0]]),
    sizeOverLifetime: [[0, 0.6], [0.35, 1], [1, 1.6]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'stretched', stretch: 0.35, texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
  },
  {
    // Heat haze: one subtle quad over the barrel.
    id: 'haze', phase: 'impact', ...at, ...once(0.02), space: 'world',
    lifetime: 0.45, size: 0.6, velocity: [0.3, 0.25, 0], colorOverLifetime: g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [1, '#ffffff', 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Sparks: one or two hot metal grains spat ahead, arcing down; a darker amber tail so they hold on light.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.32, 0.45], speed: [0.3, 0.9], size: [0.045, 0.06], bursts: [{ time: 0.02, count: 2 }],
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [4.2, 0.9, 0], gravity: 8,
    colorOverLifetime: g([[0, P[4], 1], [0.25, P[3], 1], [0.6, P[2], 1], [1, '#7a4a24', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.5 },
  },
  // Petal flash: the long tongue down the bore, two short splayed ones, a stub kicked back; uneven, never a disc.
  {
    // Body: a darker amber shell under the tongues, a little bigger, stretched forward.
    id: 'body', phase: 'impact', ...at, ...once(), lifetime: 0.1, size: 0.3, velocity: [9, 0.2, 0], space: 'local',
    colorOverLifetime: BODY, sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
  },
  tongue('tongue_fwd', [14, 0.3, 0], 0.26, 0.11, 0.042),
  tongue('tongue_up', [5.6, 4.6, 0], 0.2, 0.1, 0.05),
  tongue('tongue_down', [6.4, -3.4, 0], 0.18, 0.095, 0.045),
  tongue('tongue_back', [-1.8, 2.6, 0], 0.13, 0.09, 0.05),
  {
    // Core: the white-hot point at the barrel, brightest for one frame.
    id: 'core', phase: 'impact', ...at, ...once(), space: 'local',
    lifetime: 0.1, size: 0.15, velocity: [5, 0, 0], colorOverLifetime: g([[0, P[4], 1], [0.6, P[4], 0.9], [1, P[3], 0]]),
    sizeOverLifetime: [[0, 1], [0.4, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/pistol',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    // Flash tongue: a soft blob warped and noise-eroded so its edge is ragged, never a clean ellipse.
    lick: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.1, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.5, scroll: [0.3, 0], octaves: 2, seed: 7 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.25, edgeColor: '#7a4a24' },
      { node: 'soft', distance: 0.2 },
    ] },
    // The plume atlas is white: its brightness picks the smoke ramp.
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SMOKE }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c98a', intensity: [[0, 1.8], [0.5, 0.5], [1, 0]], range: 0.8 }],
});
