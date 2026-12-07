// muzzle/rifle, realistic (basic, physical): the firing flash of a rifle at the barrel, pointing at `to`. Silhouette:
// a LONG FORWARD CONE. For one frame a white-hot needle core runs down the bore inside a tapered flash cone built from
// three noise-eroded tongues of different reach (long and thin ahead, short and fat at the barrel), over a saturated
// orange body with a darker rim so it reads on a light background, with two short side jets splayed forward-up and
// forward-down off the barrel (asymmetric: the upper one longer); the next frame shows a shrunk, cooler, torn remnant. A spray of thin metal sparks of mixed length shoots
// down the line and arcs down. Then a thin smoke jet: soft, noise-eroded wisps of mixed size streamed out along the line
// over a short window (fast ones ahead, slow ones at the barrel), curling on turbulence, rising and spreading; a darker
// underside layer that hangs low and a lighter top layer that climbs give it top light. A small heat-haze quad.
// Physical palette, low-saturation smoke. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));

/** Flash: two waves, one per rendered frame (frames sample at 0.0625 s and 0.1875 s), the second a touch smaller and cooler. */
const FLASH = 0.12;
const WAVE2 = 0.125;
/** Cone tongue: pale yellow at birth, then saturated orange and amber as it dies (the white is the additive core only). */
const TONGUE = g([[0, '#ffe6a8', 1], [0.3, '#fbc060', 1], [0.6, '#f0962e', 1], [0.85, '#c8662a', 0.85], [1, '#8e4a24', 0]]);
/** Side jet: starts a step cooler than the cone, so the cone stays the hottest shape. */
const PETAL = g([[0, P[3], 1], [0.45, '#f0a040', 1], [0.8, '#c06a2a', 0.8], [1, '#7a4428', 0]]);
/** Remnant: the second frame's flash, cooler and thinner, already breaking up. */
const REMNANT = g([[0, '#f8b452', 0.95], [0.4, '#e8862a', 0.9], [0.8, '#c0601e', 0.6], [1, '#8a4420', 0]]);
/** Body: a saturated orange shell under the tongues (darker eroded rim), so the flash keeps contrast on white. */
const BODY = g([[0, '#f29030', 1], [0.5, '#e07422', 1], [0.8, '#b85418', 0.9], [1, '#7a3a18', 0]]);

/** One flash tongue: a noise-eroded stretched lick thrown along `v` (local; the head leads, the tail sits at the barrel). */
const lick = (id: string, v: [number, number, number], size: number, life: number, stretch: number, col: Gradient, time = 0, material = 'lick'): Emitter => ({
  id, phase: 'impact', ...at, ...once(time), lifetime: life, size, velocity: v, space: 'local',
  colorOverLifetime: col, sizeOverLifetime: [[0, 0.85], [0.3, 1], [1, 0.55]],
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1.15, material, order: 1 },
});

/** Smoke jet layer: soft eroded wisps streamed along the line at `v` over a short window, curling and spreading. */
const jet = (id: string, v: [number, number, number], o: { n: number; size: [number, number]; life: [number, number];
  rise: number; color: string; a: number; start: number }): Emitter => ({
  id, phase: 'impact', ...at, loop: false, rate: 140, maxParticles: o.n,
  lifetime: o.life, speed: [0.02, 0.22], size: o.size, rotation: [0, 360],
  bursts: [{ time: o.start, count: 2 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
  velocity: v, gravity: o.rise, noise: { strength: 0.2, frequency: 1.4, scrollSpeed: 0.4, octaves: 2 },
  colorOverLifetime: g([[0, o.color, 0], [0.08, o.color, o.a], [0.45, o.color, o.a * 0.7], [0.8, o.color, o.a * 0.3], [1, o.color, 0]]),
  sizeOverLifetime: [[0, 0.35], [0.25, 0.95], [1, 2.0]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
});

// Draw order: smoke jet and haze (-1); sparks; body, tongues and side jets (1); the needle core on top (2).
const emitters: Emitter[] = [
  // Smoke jet: the darker underside first (hangs low), then the lit top (climbs); fast far wisps, slower near ones.
  jet('jet_shade_far', [2.1, 0.05, 0], { n: 12, size: [0.2, 0.34], life: [0.9, 1.15], rise: -0.05, color: '#46403a', a: 0.7, start: 0.01 }),
  jet('jet_shade_mid', [1.4, 0.08, 0], { n: 12, size: [0.22, 0.38], life: [0.95, 1.2], rise: -0.08, color: '#46403a', a: 0.7, start: 0.02 }),
  jet('jet_shade_near', [0.7, 0.12, 0], { n: 12, size: [0.24, 0.4], life: [1.0, 1.3], rise: -0.1, color: '#46403a', a: 0.7, start: 0.03 }),
  jet('jet_lit_far', [1.9, 0.4, 0], { n: 10, size: [0.18, 0.3], life: [0.9, 1.15], rise: -0.5, color: '#8a827a', a: 0.72, start: 0.015 }),
  jet('jet_lit_mid', [1.2, 0.45, 0], { n: 10, size: [0.2, 0.34], life: [0.95, 1.2], rise: -0.55, color: '#8a827a', a: 0.72, start: 0.025 }),
  jet('jet_lit_near', [0.55, 0.5, 0], { n: 10, size: [0.22, 0.36], life: [1.0, 1.3], rise: -0.6, color: '#8a827a', a: 0.72, start: 0.035 }),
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
  // Body: the orange shell of the cone, fatter than the tongues.
  lick('body', [17, 0.1, 0], 0.58, FLASH, 0.045, BODY),
  // Flash cone: three tongues of different reach make a tapered cone (head far ahead, root at the barrel).
  lick('cone_long', [28, 0.15, 0], 0.28, FLASH, 0.05, TONGUE),
  lick('cone_mid', [18, -0.35, 0.05], 0.4, FLASH - 0.01, 0.045, TONGUE),
  lick('cone_root', [8, 0.25, 0], 0.52, FLASH - 0.02, 0.04, TONGUE),
  // Side jets: short, splayed forward-up (longer) and forward-down (shorter), not a mirror pair.
  lick('petal_up', [7.5, 7.0, 0], 0.27, FLASH - 0.02, 0.05, PETAL),
  lick('petal_down', [7.0, -5.0, 0], 0.23, FLASH - 0.03, 0.045, PETAL),
  // Second frame: a shrunk, cooler remnant of the cone, torn up by stronger erosion (not a held copy of frame one).
  lick('remnant_body', [10, -0.2, 0], 0.32, FLASH, 0.045, REMNANT, WAVE2, 'torn'),
  lick('remnant_cone', [15, 0.25, 0.05], 0.2, FLASH - 0.02, 0.05, REMNANT, WAVE2, 'torn'),
  lick('remnant_down', [5.5, -4.5, 0], 0.16, FLASH - 0.03, 0.045, REMNANT, WAVE2, 'torn'),
  {
    // Needle core: the white-hot line down the bore, brightest, thinner than any tongue.
    id: 'core', phase: 'impact', ...at, ...once(), space: 'local',
    lifetime: FLASH, size: 0.1, velocity: [21, 0, 0], colorOverLifetime: g([[0, P[4], 1], [0.6, P[4], 0.95], [1, P[3], 0]]),
    sizeOverLifetime: [[0, 1], [0.5, 0.85], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 2 },
  },
  {
    // Remnant core: a short, dimmer white ember at the barrel in the second frame.
    id: 'core_remnant', phase: 'impact', ...at, ...once(WAVE2), space: 'local',
    lifetime: FLASH - 0.02, size: 0.07, velocity: [9, 0, 0], colorOverLifetime: g([[0, P[4], 0.8], [0.6, P[3], 0.6], [1, P[3], 0]]),
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.3, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/rifle',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.25 },
    { name: 'dissipation', start: 0.25, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  materials: {
    // Flash tongue: a soft blob warped and noise-eroded so its edge is ragged, never a clean ellipse; a dark-amber rim.
    lick: { nodes: [
      { node: 'distortion', strength: 0.24, scale: 1.2, scroll: [0.5, 0] },
      { node: 'noise', scale: 0.55, scroll: [0.35, 0], octaves: 2, seed: 19 },
      { node: 'dissolve', from: 0, to: 0.28, edge: 0.3, edgeColor: '#e8862a' },
      { node: 'soft', distance: 0.2 },
    ] },
    // Torn: the remnant tongue, eroded hard so it breaks into ragged shreds, with an orange (never dark) edge.
    torn: { nodes: [
      { node: 'distortion', strength: 0.3, scale: 1.4, scroll: [0.6, 0] },
      { node: 'noise', scale: 0.7, scroll: [0.4, 0], octaves: 2, seed: 29 },
      { node: 'dissolve', from: 0.25, to: 0.65, edge: 0.3, edgeColor: '#e07a26' },
      { node: 'soft', distance: 0.2 },
    ] },
    // Wisp: a soft blob warped and noise-eroded with a soft edge (no hard cut), so the jet reads as torn smoke.
    wisp: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 0.9, scroll: [0.15, 0.08] },
      { node: 'noise', scale: 0.5, scroll: [0.1, 0.06], octaves: 2, seed: 23 },
      { node: 'dissolve', from: 0, to: 0.22, edge: 0.5, edgeColor: '#5e5750' },
      { node: 'soft', distance: 0.3 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'impact', color: '#f2c98a', intensity: [[0, 2.2], [0.5, 0.8], [1, 0]], range: 1.0 }],
});
