// impact/punch, realistic (basic, physical): a bare fist landing on a body or a wall, the blow travelling along +x.
// The story: a two-frame pinch of air tightening on the contact, then a ragged hot flash squashed flat against the
// struck face (tall and thin, never round) around a white-hot point, the brightest thing; a small hot burst core (the
// procedural fireball atlas on a blackbody ramp) that flares and cools in two or three frames; short bright spark
// streaks in two uneven jets along the blow, arcing down under gravity; a few short air streaks (the speed lines);
// angular grit chips that arc out, fall and skip; then mid-dark grey-brown dust torn out of the far side and pushed
// back along the blow: many uneven noise-eroded bits, sheared along their own motion, ramped on noise so they show lit
// folds and dark pockets with no bright middle; one faint heat shimmer; a thin low haze that thins out for two seconds.
// Small and quick so rapid hits do not pile up; no rings. Numbers are art, tuned by eye on the factory renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Vec3 = [number, number, number];
/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** White tint with alpha keys: for materials whose ramp supplies the colour. */
const w = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Procedural volumetric 8x8 atlas (white, one-shot): the burst core. */
const BLAST = { file: 'textures/procedural/fireball_burst.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Burst brightness -> blackbody: white heart, yellow, orange, deep red, soot. */
const BLACKBODY: Gradient = g([0, '#3a2a20', 1], [0.04, '#7a3418', 1], [0.08, '#c85c1c', 1], [0.14, '#f6a044', 1], [0.22, '#ffd890', 1], [0.34, '#fff4dc', 1]);
/** Dust folds: the noise mask picks a mid-dark warm grey-brown; lit folds stay well below the hit's values. */
const DUST_RAMP: Gradient = g([0, '#2c2420', 1], [0.35, '#3c322c', 1], [0.6, '#52463c', 1], [0.85, '#6a5c4e', 1], [1, '#78695a', 1]);
/** Anticipation: the pinch runs this long before the blow lands. */
const AT = 0.04;
const one = (time: number) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }], shape: { type: 'point' as const } });
const base = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, space: 'world' as const };

/** One uneven jet of short bright spark streaks along the blow, arcing down and skipping. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  ...base, id, maxParticles: count + 3, bursts: [{ time: AT, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.04 }, velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
  colorOverLifetime: g([0, '#ffffff', 1], [0.15, '#fff0c8', 1], [0.45, '#f2b060', 1], [0.8, '#b0561e', 0.85], [1, '#6a3010', 0]),
  sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, order: 1 },
});

const emitters: Emitter[] = [
  {
    // Haze: a thin low dust veil left hanging after the hit; it thins and drifts on along the blow, the last to go.
    ...base, id: 'haze', maxParticles: 4,
    lifetime: [1.8, 2.05], speed: [0.04, 0.12], size: [0.8, 1.25], bursts: [{ time: AT + 0.03, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, velocity: [0.12, 0.1, 0],
    colorOverLifetime: w([0, 0], [0.15, 0.4], [0.45, 0.3], [0.75, 0.15], [1, 0]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1], [1, 1.4]],
    noise: { strength: 0.08, frequency: 0.6, scrollSpeed: 0.2, octaves: 2 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_b', order: -1 },
  },
  {
    // Dust: the main tear of dust knocked out of the far side and shoved back along the blow; many bits of uneven
    // size, stretched along their own throw (sheared and torn), braking hard and swelling as they thin.
    ...base, id: 'dust', maxParticles: 18,
    bursts: [{ time: AT + 0.005, count: 8 }, { time: AT + 0.04, count: 5 }, { time: AT + 0.08, count: 3 }],
    lifetime: [0.9, 1.6], speed: [0.15, 0.6], size: [0.25, 0.7], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.16 }, velocity: [0.55, 0.22, 0], gravity: 0.15,
    noise: { strength: 0.14, frequency: 0.9, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: w([0, 0], [0.06, 0.95], [0.35, 0.85], [0.7, 0.45], [1, 0]),
    sizeOverLifetime: [[0, 0.35], [0.25, 0.9], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust', order: -1 },
  },
  {
    // Kick: a few low dust bits thrown down and sideways off the contact, so the cloud is lopsided, not a ball.
    ...base, id: 'kick', maxParticles: 6,
    bursts: [{ time: AT + 0.02, count: 5 }],
    lifetime: [0.7, 1.1], speed: [0.3, 0.9], size: [0.18, 0.4], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [0.5, -0.25, 0.2], gravity: 0.4,
    colorOverLifetime: w([0, 0], [0.08, 0.85], [0.5, 0.5], [1, 0]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.4]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_b', order: -1 },
  },
  {
    // Heat: one faint shimmer over the contact, a large slow quad of refraction (no colour of its own).
    ...base, id: 'heat', ...one(AT), lifetime: 0.45, size: 0.9, velocity: [0.3, 0.15, 0],
    colorOverLifetime: w([0, 0], [0.15, 0.8], [1, 0]),
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Burst core: three small torn sheets of the fireball atlas flaring just past the contact and cooling through the
    // blackbody to soot in two or three frames, the hot middle stage between the flash and the dust.
    ...base, id: 'burst', maxParticles: 4, bursts: [{ time: AT, count: 3 }],
    lifetime: [0.28, 0.4], speed: [0.3, 0.7], size: [0.32, 0.55], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [0.7, 0.2, 0],
    colorOverLifetime: g([0, '#ffffff', 1], [0.35, '#ffffff', 0.95], [0.65, '#c8a088', 0.6], [1, '#504038', 0]),
    sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BLAST, blend: 'alpha', intensity: 1.2, material: 'burst' },
  },
  {
    // Chips: angular grit knocked loose, arcing out along the blow at ~45 degrees, falling and skipping to rest.
    ...base, id: 'chips', maxParticles: 8, bursts: [{ time: AT, count: 6 }],
    lifetime: [0.6, 0.85], speed: [0.5, 1.1], size: [0.06, 0.1], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [1.7, 1.8, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: g([0, P[3], 1], [0.12, '#a08c78', 1], [0.75, '#7a6a5c', 0.95], [1, '#7a6a5c', 0]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Streaks: the speed lines, a few short pale streaks of displaced air shooting on along the blow, a few frames.
    ...base, id: 'streaks', maxParticles: 7,
    lifetime: [0.07, 0.12], speed: [0.6, 1.6], size: [0.025, 0.04], bursts: [{ time: AT, count: 5 }],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [4.2, 0.3, 0],
    colorOverLifetime: g([0, '#c8bcac', 0], [0.15, '#e8dccb', 0.7], [0.6, '#c8bcac', 0.35], [1, '#a89c90', 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  // Sparks: two uneven jets of short bright streaks thrown along the blow, one up, one low; they arc down and skip.
  jet('sparks', 14, [2.6, 2.0, 0.2], [0.8, 2.0], [0.2, 0.4], [0.03, 0.045]),
  jet('sparks_low', 7, [2.8, 0.4, -0.4], [0.6, 1.6], [0.15, 0.3], [0.026, 0.038]),
  {
    // Pinch (anticipation): a dim warm glint tightening on the contact for two frames before the blow lands.
    ...base, id: 'pinch', ...one(0), lifetime: AT + 0.01, size: 0.34,
    colorOverLifetime: g([0, P[2], 0], [0.6, P[3], 0.35], [1, P[4], 0.7]),
    sizeOverLifetime: [[0, 1.4], [1, 0.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.2, material: 'flare', order: 2 },
  },
  {
    // Squash: the flash, a few ragged hot blobs flattened against the struck face: they spread up and down across the
    // blow (stretched along y), so the flash is tall and thin, then cool to amber and go.
    ...base, id: 'squash', maxParticles: 5,
    lifetime: [0.1, 0.15], speed: [0.3, 0.6], size: [0.16, 0.26], bursts: [{ time: AT, count: 4 }],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [0.15, 0, 0], gravity: 0,
    colorOverLifetime: g([0, P[4], 1], [0.35, P[3], 0.85], [0.7, P[2], 0.35], [1, P[1], 0]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'flare', order: 2 },
  },
  {
    // Core: the white-hot contact point, the brightest thing in the first frames.
    ...base, id: 'core', ...one(AT), lifetime: 0.11, size: 0.28,
    colorOverLifetime: g([0, '#ffffff', 1], [0.45, P[4], 0.6], [1, P[3], 0]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'flare', order: 2 },
  },
];

export default defineEffect({
  id: 'impact/punch',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'hold', start: 0.15, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
  materials: {
    // Dust bits: warped soft quads; the ramp reads the noise (lit folds, dark pockets), the same noise eats the edges.
    dust: { nodes: [
      { node: 'distortion', strength: 0.12, scale: 0.7, scroll: [0.05, 0.1] },
      { node: 'noise', scale: 0.35, scroll: [0.03, 0.06], octaves: 3, seed: 7 },
      { node: 'ramp', input: 'mask', gradient: DUST_RAMP },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.35, edgeColor: '#3c322c' },
      { node: 'soft', distance: 0.4 },
    ] },
    dust_b: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.55, scroll: [-0.03, 0.08] },
      { node: 'noise', scale: 0.45, scroll: [-0.02, 0.05], octaves: 3, seed: 29 },
      { node: 'ramp', input: 'mask', gradient: DUST_RAMP },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.35, edgeColor: '#3c322c' },
      { node: 'soft', distance: 0.4 },
    ] },
    // The burst atlas: its brightness picks the blackbody ramp.
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    // Ragged flash: a warped soft sprite, so it is never a clean disc.
    flare: { nodes: [{ node: 'distortion', strength: 0.18, scale: 1.2, scroll: [0, 0.2] }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  lights: [{ id: 'contact', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 3], [0.5, 0.9], [1, 0]], range: 2.2 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 24, seconds: 0.12 }], hitstop: { seconds: 0.05 } },
});
