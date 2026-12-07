// muzzle/shotgun, realistic (basic, physical): the firing blast of a shotgun at the barrel, pointing at `to`. The
// silhouette is a WIDE, forward-biased, irregular cone. Layers:
// - core: a white-hot additive slit at the mouth, stretched along the bore, the brightest value; a frame later a
//   smaller, cooler remnant;
// - blast: an uneven fan of long, thin flame tongues thrown forward and out (about -50..+55 degrees, unequal lengths),
//   an alpha-blended saturated orange-yellow body that reads on a light background, cooling to dull amber; a frame
//   later only some tongues re-fire as a shrunk, cooler, broken afterburn, so the two flash frames differ;
// - pellets: a dense spray of hot metal sparks in a narrow cone, mixed lengths, darker warm tails, dropping and skipping;
// - wad: two short dark streaks (the wad and a card) flung ahead fast, arcing down and skidding along the ground;
// - smoke: a forward JET, not a ball: soft noise-eroded wisps emitted over a short window in four speed bands, each
//   stretched along its drift so together they cover the line from the mouth forward; a darker underside band below a
//   clearly lighter top band that rises (top light); soft erosion with no dark edge; it spreads and thins out smoothly;
// - haze: a subtle heat-shimmer quad over the mouth.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
/** The jet window: smoke wisps are emitted at a steady rate over the impact phase. */
const JET = 0.18;

/** Blast tongues: angle (deg from the bore), speed, size. Uneven so the cone is ragged and forward-biased. */
const TONGUES: [deg: number, v: number, size: number][] = [
  [-50, 12, 0.26], [-33, 17, 0.32], [-17, 20, 0.34], [-5, 21.5, 0.3], [8, 19.5, 0.36], [22, 18, 0.32], [38, 14.5, 0.28], [55, 11, 0.24],
];
const BLAST: Gradient = g([[0, '#f8c060', 1], [0.4, '#f5b040', 1], [0.7, '#e88a2a', 0.9], [1, '#9a5e36', 0]]);
/** The afterburn a frame later: cooler, dimmer, shorter. */
const AFTER: Gradient = g([[0, '#f0a040', 0.95], [0.4, '#e08030', 0.85], [0.75, '#b8602c', 0.55], [1, '#7a4a30', 0]]);
/**
 * One flame tongue: a long, thin streak thrown out along its angle, so the tongues together make a wide ragged cone.
 * The blast pulse (at 0) fires every tongue; the afterburn pulse (a frame later) fires only some, slower, smaller and
 * cooler, so the two flash frames differ.
 */
const tongue = ([deg, v, size]: (typeof TONGUES)[number], i: number, after: boolean): Emitter => {
  const r = (deg * Math.PI) / 180;
  const k = after ? 0.55 : 1;
  return {
    id: `${after ? 'after' : 'blast'}${i}`, phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.11, 0.13], speed: [0.1, 0.6], size: [size * 0.8 * k, size * k], rotation: [-8, 8],
    bursts: [{ time: after ? 0.13 + (i % 3) * 0.006 : 0, count: after ? 1 : 2 }], shape: { type: 'sphere', radius: 0.03 }, space: 'local',
    velocity: [v * k * Math.cos(r), v * k * Math.sin(r), 0], colorOverLifetime: after ? AFTER : BLAST,
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [0.8, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'flash', order: 1 },
  };
};

/** One smoke band: soft eroded wisps emitted over the jet window, stretched back along their drift. */
const band = (id: string, vx: number, vy: number, size: [number, number], color: string, a: number, n: number): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: n / JET, bursts: [], maxParticles: n + 2,
  lifetime: [1.0, 1.35], speed: [0.05, 0.25], size, rotation: [-15, 15],
  shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [vx, vy, 0], gravity: -0.3,
  noise: { strength: 0.16, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: g([[0, color, 0], [0.06, color, a], [0.4, color, a * 0.7], [0.75, color, a * 0.3], [1, color, 0]]),
  sizeOverLifetime: [[0, 0.4], [0.2, 0.9], [1, 1.9]],
  render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
});

const emitters: Emitter[] = [
  // Smoke jet: underside (darker, a little lower) then the lit top (lighter), four speeds each.
  band('smoke_under_far', 2.4, -0.15, [0.3, 0.44], '#4a443e', 0.52, 6),
  band('smoke_under_mid', 1.6, -0.1, [0.36, 0.5], '#4a443e', 0.52, 6),
  band('smoke_under_near', 0.9, -0.02, [0.38, 0.52], '#4a443e', 0.5, 5),
  band('smoke_top_far', 2.2, 0.45, [0.26, 0.4], '#78716a', 0.58, 6),
  band('smoke_top_mid', 1.4, 0.6, [0.3, 0.44], '#78716a', 0.58, 6),
  band('smoke_top_near', 0.7, 0.75, [0.32, 0.46], '#78716a', 0.54, 5),
  {
    // Heat haze over the mouth.
    id: 'haze', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.45, size: 1.0, shape: { type: 'point' }, space: 'world', velocity: [0.6, 0.3, 0],
    colorOverLifetime: white([[0, 0], [0.15, 0.8], [1, 0]]), sizeOverLifetime: [[0, 0.7], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  {
    // Wad: two short dark streaks flung ahead, arcing down, skipping once and dying.
    id: 'wad', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.5, 0.6], speed: [0.2, 0.6], size: [0.05, 0.07], bursts: [{ time: 0.01, count: 2 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [4.2, 1.4, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.45, dampen: 0.25, lifetimeLoss: 0.3 },
    colorOverLifetime: g([[0, '#5a4636', 1], [0.85, '#3e3228', 1], [1, '#3e3228', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Pellets: a dense spray of hot metal sparks in a narrow cone, mixed lengths, darker warm tails, dropping.
    id: 'pellets', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 100,
    lifetime: [0.2, 0.42], speed: [0.3, 1.7], size: [0.022, 0.04],
    bursts: [{ time: 0, count: 48 }, { time: 0.02, count: 30 }, { time: 0.05, count: 16 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [6, 0.3, 0], gravity: 6,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: g([[0, P[4], 1], [0.15, P[3], 1], [0.5, P[2], 1], [0.8, '#8a4a20', 0.9], [1, '#5a3018', 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, order: 1 },
  },
  ...TONGUES.map((t, i) => tongue(t, i, false)),
  ...TONGUES.map((t, i) => [t, i] as const).filter(([, i]) => i % 2 === 1 || i === 2).map(([t, i]) => tongue(t, i, true)),
  {
    // Core: the white-hot slit at the mouth, brightest, held over two frames.
    id: 'core', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.12, size: 0.2, shape: { type: 'point' }, space: 'local', velocity: [3, 0, 0],
    colorOverLifetime: g([[0, P[4], 1], [0.6, P[4], 0.95], [0.85, P[3], 0.5], [1, P[2], 0]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
  {
    // Core remnant: a smaller, cooler hot point a frame later, under the afterburn.
    id: 'core_after', phase: 'impact', ...at, loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0.13, count: 1 }],
    lifetime: 0.11, size: 0.12, shape: { type: 'point' }, space: 'local', velocity: [1.6, 0, 0],
    colorOverLifetime: g([[0, P[3], 0.95], [0.6, P[3], 0.8], [1, P[2], 0]]), sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/shotgun',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: JET },
    { name: 'dissipation', start: JET, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    // Flash tongues: a soft blob with warped, noise-eroded edges, so each tongue is ragged.
    flash: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.2, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.6, scroll: [0.3, 0], octaves: 2, seed: 7 },
      { node: 'dissolve', from: 0, to: 0.15, edge: 0.15, edgeColor: '#f5b040' },
    ] },
    // Smoke wisps: soft, warped, noise-eroded; the edge colour matches the smoke so no dark specks appear.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0, 0.12] },
      { node: 'noise', scale: 0.3, scroll: [0, 0.06], octaves: 2, seed: 11 },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.4], [0.5, 1.4], [1, 0]], range: 1.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 25, seconds: 0.08 }] },
});
