// muzzle/rifle, realistic (basic, physical): the firing flash of a rifle at the barrel, pointing at `to`. Silhouette:
// a LONG FORWARD CONE. For one to two frames a white-hot needle core runs down the bore inside a tapered flash cone
// built from three noise-eroded tongues of different reach (long and thin ahead, short and fat at the barrel), with two
// short side petals splayed forward-up and forward-down off the barrel (asymmetric: the upper one longer). A spray of
// thin metal sparks of mixed length shoots down the line and arcs down. Then a thin smoke streak: overlapping smoke_plume
// sprites (grey-brown luma ramp) strung along the line from the barrel forward, one ragged band that slows, climbs and
// thins out (never separate round puffs). A small heat-haze quad over the barrel.
// Physical palette, low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> grey-brown smoke: dark underside, lit top (holds on both backgrounds). */
const SMOKE: Gradient = g([[0, '#2c2824', 1], [0.45, '#514a43', 1], [1, '#8c847c', 1]]);
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));

/** Cone tongue: white-hot root, pale yellow, dull amber, a dusty brown edge as it dies. */
const TONGUE = g([[0, P[4], 1], [0.35, P[3], 1], [0.6, '#cf8644', 0.95], [0.85, '#8e5530', 0.7], [1, '#6e4630', 0]]);
/** Petal: starts a step cooler than the cone, so the cone stays the hottest shape. */
const PETAL = g([[0, P[3], 1], [0.4, '#d89050', 0.95], [0.8, '#94593a', 0.65], [1, '#6e4630', 0]]);

/** One flash tongue: a noise-eroded stretched lick thrown along `v` (local; the head leads, the tail sits at the barrel). */
const lick = (id: string, v: [number, number, number], size: number, life: number, stretch: number, petal = false): Emitter => ({
  id, phase: 'impact', ...at, ...once(), lifetime: life, size, velocity: v, space: 'local',
  colorOverLifetime: petal ? PETAL : TONGUE, sizeOverLifetime: [[0, 0.75], [0.3, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1.15, material: 'lick', order: 1 },
});

/** Smoke wisps along the line: plume sprites drifting at `v`, slowing and climbing. */
const wisp = (id: string, v: [number, number, number], time: number, count: number, size: [number, number], life: [number, number]): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: count,
  lifetime: life, speed: [0.05, 0.2], size, rotation: [0, 360],
  bursts: [{ time, count }], shape: { type: 'sphere', radius: 0.14 }, space: 'world',
  velocity: v, gravity: -0.4,
  colorOverLifetime: white([[0, 0], [0.12, 0.55], [0.5, 0.42], [1, 0]]),
  sizeOverLifetime: [[0, 0.55], [0.3, 1], [1, 1.8]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
});

// Draw order: wisps, haze (-1); sparks; cone tongues and petals (1); the needle core on top (2).
const emitters: Emitter[] = [
  {
    // Veil: a soft, noise-eroded haze laid under the wisps along the whole line, so they read as one band of smoke.
    id: 'veil', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 6,
    lifetime: [1.0, 1.25], speed: [0.2, 0.9], size: [0.6, 0.8], rotation: [0, 360],
    bursts: [{ time: 0.03, count: 6 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [1.2, 0.42, 0], gravity: -0.35,
    colorOverLifetime: g([[0, '#5e5750', 0], [0.12, '#5e5750', 0.32], [0.55, '#5a534c', 0.22], [1, '#5a534c', 0]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'veil', order: -1 },
  },
  // Wisps: a thin streak of smoke strung along the line (fast far lobe, slow near lobe), one ragged mass.
  wisp('wisp_0', [2.2, 0.3, 0], 0.02, 3, [0.3, 0.55], [1.0, 1.2]),
  wisp('wisp_1', [1.65, 0.36, 0.03], 0.03, 3, [0.32, 0.6], [1.05, 1.25]),
  wisp('wisp_2', [1.15, 0.42, -0.03], 0.04, 3, [0.34, 0.62], [1.1, 1.3]),
  wisp('wisp_3', [0.7, 0.5, 0.02], 0.05, 3, [0.34, 0.62], [1.15, 1.35]),
  wisp('wisp_4', [0.3, 0.56, -0.02], 0.06, 3, [0.32, 0.6], [1.2, 1.4]),
  {
    // Heat haze: one subtle quad over the barrel.
    id: 'haze', phase: 'impact', ...at, ...once(0.02), space: 'world',
    lifetime: 0.5, size: 0.8, velocity: [0.6, 0.25, 0], colorOverLifetime: white([[0, 0], [0.15, 0.8], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Sparks: a narrow jet of thin metal grains of mixed length down the line, arcing down; darker amber tails so
    // they hold on light.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 26,
    lifetime: [0.22, 0.48], speed: [0.2, 1.6], size: [0.032, 0.052],
    bursts: [{ time: 0, count: 14 }, { time: 0.03, count: 8 }, { time: 0.06, count: 4 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [6.2, 0.5, 0], gravity: 7,
    colorOverLifetime: g([[0, P[4], 1], [0.2, P[3], 1], [0.5, P[2], 1], [0.8, '#8a4e22', 1], [1, '#5a3418', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.55]],
    render: { mode: 'stretched', stretch: 0.055, texture: 'spark', blend: 'alpha', intensity: 1.5 },
  },
  // Flash cone: three tongues of different reach make a tapered cone (head far ahead, root at the barrel).
  lick('cone_long', [28, 0.15, 0], 0.28, 0.12, 0.05),
  lick('cone_mid', [18, -0.35, 0.05], 0.4, 0.12, 0.045),
  lick('cone_root', [8, 0.25, 0], 0.52, 0.11, 0.04),
  // Side petals: short, splayed forward-up (longer) and forward-down (shorter), not a mirror pair.
  lick('petal_up', [7.5, 7.0, 0], 0.27, 0.1, 0.05, true),
  lick('petal_down', [7.0, -5.0, 0], 0.23, 0.09, 0.045, true),
  {
    // Needle core: the white-hot line down the bore, brightest for one frame, thinner than any tongue.
    id: 'core', phase: 'impact', ...at, ...once(), space: 'local',
    lifetime: 0.11, size: 0.17, velocity: [21, 0, 0], colorOverLifetime: g([[0, P[4], 1], [0.55, P[4], 0.9], [1, P[3], 0]]),
    sizeOverLifetime: [[0, 1], [0.5, 0.85], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/rifle',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    // Flash tongue: a soft blob warped and noise-eroded so its edge is ragged, never a clean ellipse.
    lick: { nodes: [
      { node: 'distortion', strength: 0.24, scale: 1.2, scroll: [0.5, 0] },
      { node: 'noise', scale: 0.55, scroll: [0.35, 0], octaves: 2, seed: 19 },
      { node: 'dissolve', from: 0, to: 0.32, edge: 0.25, edgeColor: '#7a4a24' },
      { node: 'soft', distance: 0.2 },
    ] },
    // The plume atlas is white: its brightness picks the smoke ramp.
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SMOKE }, { node: 'soft', distance: 0.3 }] },
    // Veil: a soft blob warped and eroded at its edge.
    veil: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 0.8, scroll: [0.1, 0.05] },
      { node: 'noise', scale: 0.45, scroll: [0.05, 0.05], octaves: 2, seed: 23 },
      { node: 'dissolve', from: 0, to: 0.25, edge: 0.25, edgeColor: '#4a443e' },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c98a', intensity: [[0, 2.2], [0.5, 0.6], [1, 0]], range: 1.0 }],
});
