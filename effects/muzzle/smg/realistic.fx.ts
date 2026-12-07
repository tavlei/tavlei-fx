// muzzle/smg, realistic (basic, physical): a short four-round burst from a submachine gun at the barrel, pointing at
// `to`. Built to repeat fast without stacking: every shot lives only about one frame and the next one replaces it. Each
// shot is a different small flash, never a disc: a white-hot slit of a core stretched down the bore over a darker amber
// body, a narrow noise-eroded forward jet, and two or three short licks thrown at random angles (random size and count
// per shot, so no two shots match). Per shot a pinch of hot metal sparks is spat ahead and arcs down, and a brass casing is kicked up
// and back out of the port, tumbles and bounces once on the ground. Minimal smoke: one faint plume sprite per shot
// (textures/procedural/smoke_plume.png on a smoke ramp) drifts off and climbs, so a thin haze trail is left after the
// burst and thins out over a second; a small heat-haze quad wobbles over the barrel. Physical palette, low saturation.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> warm smoke: a dark grey-brown underside and a lit, paler top. */
const SMOKE: Gradient = g([[0, '#2e2925', 1], [0.45, '#4f4740', 1], [1, '#857b72', 1]]);
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
/** Shot times: one round every 0.1 s (600 rpm). */
const SHOTS = [0.01, 0.11, 0.21, 0.31];
const per = (count: number, dt = 0) => SHOTS.map((t) => ({ time: t + dt, count }));
/** Jet and licks: white-hot root, pale yellow, dull amber, a dusty brown edge as it dies. */
const FLAME = g([[0, P[4], 1], [0.2, P[3], 1], [0.45, '#c98040', 1], [0.8, '#8e5530', 0.75], [1, '#6e4630', 0]]);
const CASING = { procedural: 'cone' as const, radiusBottom: 0.3, radiusTop: 0.3, height: 1.4, segments: 6 };

/** One faint plume sprite per shot drifting at `v`, stretched a little along it. */
const smoke = (id: string, v: [number, number, number], size: [number, number], dt: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
  lifetime: [0.8, 1.0], speed: [0.05, 0.2], size, rotation: [0, 360],
  bursts: per(1, dt), shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: v, gravity: -0.35,
  colorOverLifetime: g([[0, '#ffffff', 0], [0.08, '#ffffff', 0.5], [0.5, '#ffffff', 0.34], [1, '#ffffff', 0]]),
  sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.8]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'stretched', stretch: 0.3, texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
});

// Draw order: smoke and haze (-1); casings and sparks; body, jet and licks (1); the core on top (2).
const emitters: Emitter[] = [
  // Smoke: one faint plume sprite per shot, half carried ahead down the bore and half climbing off the barrel, so the
  // burst leaves a thin ragged trail, never a cloud.
  smoke('smoke_ahead', [1.4, 0.3, 0], [0.32, 0.44], 0.01),
  smoke('smoke_rise', [0.3, 0.75, 0], [0.28, 0.38], 0.03),
  {
    // Heat haze: one subtle quad over the barrel for the burst.
    id: 'haze', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.01, count: 1 }],
    shape: { type: 'point' }, space: 'world', lifetime: 0.6, size: 0.6, velocity: [0.3, 0.2, 0],
    colorOverLifetime: g([[0, '#ffffff', 0], [0.15, '#ffffff', 0.8], [1, '#ffffff', 0]]), sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Casings: one brass casing per shot, kicked up and back out of the port, tumbling down and bouncing once.
    id: 'casings', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.75, 0.9], speed: [0.1, 0.4], size: [0.06, 0.07], bursts: per(1, 0.015), rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'point' }, space: 'world', velocity: [-1.0, 2.6, 0.4], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.4 },
    colorOverLifetime: g([[0, '#d8a860', 1], [0.85, '#a87a40', 1], [1, '#a87a40', 0]]),
    render: { mode: 'mesh', mesh: CASING, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: a pinch of hot metal grains per shot spat ahead in a narrow fan, mixed lengths, arcing down; a darker
    // amber tail so they hold on light.
    id: 'sparks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 18,
    lifetime: [0.22, 0.4], speed: [0.4, 1.6], size: [0.035, 0.055], bursts: per(4),
    shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [4.6, 0.7, 0], gravity: 8,
    colorOverLifetime: g([[0, P[4], 1], [0.25, P[3], 1], [0.55, P[2], 1], [0.8, '#8a5228', 1], [1, '#6a3e20', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.5 },
  },
  {
    // Body: a darker amber shell under each flash, its size different every round, so the flash keeps its shape on a
    // light background.
    id: 'body', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.075, 0.09], speed: [0.3, 1.5], size: [0.2, 0.34], bursts: per(1),
    shape: { type: 'point' }, space: 'local', velocity: [9, 0.1, 0],
    colorOverLifetime: g([[0, P[3], 0.9], [0.35, '#d08a44', 0.85], [0.75, '#a0643a', 0.7], [1, '#6e4a30', 0]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lick', order: 1 },
  },
  {
    // Jet: a narrow noise-eroded forward flame per shot, its size different every round.
    id: 'jet', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 2,
    lifetime: [0.075, 0.095], speed: [0.5, 2.5], size: [0.2, 0.42], bursts: per(1), rotation: [0, 360],
    shape: { type: 'point' }, space: 'local', velocity: [12, 0.2, 0], colorOverLifetime: FLAME,
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'lick', order: 1 },
  },
  {
    // Licks: two or three short tongues per shot thrown out at random angles (biased forward), so each flash has its
    // own ragged outline.
    id: 'licks', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.065, 0.085], speed: [3, 6], size: [0.12, 0.2], bursts: SHOTS.map((time, i) => ({ time, count: [3, 2, 4, 2][i]! })),
    shape: { type: 'sphere', radius: 0.02 }, space: 'local', velocity: [3.5, 0, 0], colorOverLifetime: FLAME,
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'lick', order: 1 },
  },
  {
    // Core: a white-hot slit at the barrel per shot, the brightest thing of each round.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: per(1),
    shape: { type: 'point' }, space: 'local', lifetime: 0.07, size: [0.08, 0.11], velocity: [5, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.6, P[4], 0.9], [1, P[3], 0]]), sizeOverLifetime: [[0, 1], [0.5, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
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
    // Flame tongue: a soft blob warped and noise-eroded so its edge is ragged, never a clean ellipse.
    lick: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.1, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.5, scroll: [0.3, 0], octaves: 2, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.25, edgeColor: '#7a4a24' },
      { node: 'soft', distance: 0.2 },
    ] },
    // The plume atlas is white: its brightness picks the smoke ramp.
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SMOKE }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c98a', intensity: [[0, 1.4], [0.25, 0.4], [0.3, 1.3], [0.55, 0.4], [0.6, 1.3], [0.85, 0.4], [0.9, 1.2], [1, 0]], range: 0.8 }],
});
