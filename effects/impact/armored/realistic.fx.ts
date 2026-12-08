// impact/armored, realistic (basic, physical): a blow that rings off plate armour, a hard clank. Frame 1: a white-hot
// contact core (the brightest value) with a thin tilted metal glint across it and a few ragged hot blobs; a spray of
// short hot sparks fans up and out to the right (with a thinner spit back to the left), arcs over under gravity and
// skitters on the ground. Steel flakes (faceted dark meshes) pop off, tumble and settle. Under the core the struck plate
// keeps a small dull-orange dent glow that cools to deep red over half a second, with a faint heat shimmer over it.
// Grey-brown dust from a generated smoke puff (k6lite smoke_puff_r6_s802, brightness mapped to a dust ramp: lit tops,
// shadowed undersides) is knocked off the plate, then a thin blue-grey wisp rises and thins out over about two seconds.
// No rings, nothing symmetric. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
/** Spark cooling: white-hot, pale amber, orange, deep red (blackbody, moderate saturation). */
const HOT = ['#fff4e0', '#f6c27a', '#d0702c', '#7a3014'] as const;
/** Dark steel for the grit flecks. */
const STEEL = ['#3a3836'] as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
const c = (t: number, color: string, a: number) => ({ t, color, a });
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => c(t, '#ffffff', a));

/** Atlas brightness -> dust knocked off a plate: shadowed brown-grey underside to a lit pale top (low saturation). */
const DUST_RAMP: Gradient = [c(0, '#26221f', 1), c(0.3, '#3e3833', 1), c(0.55, '#5a5249', 1), c(0.8, '#7a7166', 1), c(1, '#a09684', 1)];
/** Billow lumps: shadowed underside and lit top of the knocked-off dust. */
const BILLOW = { shade: '#36322e', lit: '#6e675e' } as const;
/** Thin smoke wisp: a cooler blue-grey that tells it apart from the warm dust. */
const WISP = ['#6e7074', '#5a5d62'] as const;


/** Overall scale: the rig frames a ~4 m area and a clank on a body should read in it. */
const K = 1.8;
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, shape: { type: 'point' as const } };

/** One jet of sparks: `vel` is the throw direction, `count` the sparks in it. */
const jet = (id: string, vel: [number, number, number], count: number, time: number, speed: [number, number], life: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4,
  lifetime: life, speed: [speed[0] * K, speed[1] * K], size: [0.016 * K, 0.026 * K], bursts: [{ time, count }],
  shape: { type: 'cone', angle: 22, radius: 0.04 * K }, space: 'world', velocity: [vel[0] * K, vel[1] * K, vel[2] * K], gravity: 8 * K,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.55, lifetimeLoss: 0.35 },
  colorOverLifetime: [c(0, HOT[0], 1), c(0.15, HOT[1], 1), c(0.55, HOT[2], 0.95), c(1, HOT[3], 0)],
  sizeOverLifetime: [[0, 1], [1, 0.45]],
  render: { mode: 'stretched', stretch: 0.035 * K, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
});

const emitters: Emitter[] = [
  {
    // Wisp: thin cool smoke rising off the struck plate after the dust, slowly spreading and thinning out; the last
    // thing on screen.
    id: 'wisp', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [1.6, 1.95], speed: [0.04 * K, 0.1 * K], size: [0.55 * K, 0.75 * K], bursts: [{ time: 0, count: 2 }, { time: 0.15, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 * K }, space: 'world', velocity: [0.1 * K, 0.42 * K, 0],
    colorOverLifetime: [c(0, WISP[0], 0), c(0.15, WISP[0], 0.3), c(0.55, WISP[1], 0.18), c(1, WISP[1], 0)],
    sizeOverLifetime: [[0, 0.45], [0.4, 1], [1, 1.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp' },
  },
  {
    // Dust: the generated puff knocked off the plate, out to the right with the sparks; lit by its ramp.
    id: 'dust', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0.01, count: 1 }], space: 'world',
    lifetime: 1.0, size: 0.62 * K, rotation: -18, velocity: [0.18 * K, 0.28 * K, 0],
    colorOverLifetime: white([[0, 0], [0.08, 0.7], [0.35, 0.4], [0.65, 0.06], [1, 0]]),
    sizeOverLifetime: [[0, 0.35], [0.25, 0.85], [1, 1.25]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // Lump: a smaller, later, rounder lump of the same dust lifting to the left (not a twin of the first).
    id: 'lump', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0.05, count: 1 }], space: 'world',
    lifetime: 0.85, size: 0.36 * K, rotation: 140, velocity: [-0.2 * K, 0.36 * K, 0],
    colorOverLifetime: white([[0, 0], [0.1, 0.55], [0.4, 0.28], [0.7, 0.04], [1, 0]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 0.9], [1, 1.3]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // Billows: uneven noise-eroded lumps that break the puff's outline; dark low ones (the shadowed underside) fade
    // first, pale ones (lit from above) ride higher and last longer, so no dark disc is left behind.
    id: 'billow_shade', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.45, 0.7], speed: [0.15 * K, 0.4 * K], size: [0.2 * K, 0.36 * K], bursts: [{ time: 0.01, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 * K }, space: 'world', velocity: [0.15 * K, 0.12 * K, 0],
    colorOverLifetime: [c(0, BILLOW.shade, 0), c(0.12, BILLOW.shade, 0.62), c(0.5, BILLOW.shade, 0.3), c(1, BILLOW.shade, 0)],
    sizeOverLifetime: [[0, 0.5], [0.3, 0.9], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    id: 'billow_lit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.7, 1.05], speed: [0.2 * K, 0.45 * K], size: [0.18 * K, 0.34 * K], bursts: [{ time: 0.03, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 * K }, space: 'world', velocity: [0.1 * K, 0.4 * K, 0],
    colorOverLifetime: [c(0, BILLOW.lit, 0), c(0.12, BILLOW.lit, 0.6), c(0.5, BILLOW.lit, 0.3), c(1, BILLOW.lit, 0)],
    sizeOverLifetime: [[0, 0.5], [0.3, 0.95], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'smoke' },
  },
  {
    // Grit: fine dark dust flecks spat off the plate, dropping fast.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.35, 0.55], speed: [0.8 * K, 1.8 * K], size: [0.02 * K, 0.03 * K], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'cone', angle: 50, radius: 0.05 * K }, space: 'world', velocity: [0.9 * K, 1.2 * K, 0], gravity: 9.8 * K,
    collision: { plane: 'ground', bounce: 0.15, dampen: 0.8, lifetimeLoss: 0.5 },
    colorOverLifetime: [c(0, P[1], 1), c(0.7, STEEL[0], 0.9), c(1, STEEL[0], 0)],
    render: { mode: 'stretched', stretch: 0.03 * K, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flakes: a few small steel chips knocked off the plate, thrown up at about 45 degrees, falling, bouncing and
    // settling. Pre-shaded faceted chip atlas (lit top facets, dark sides) tinted dark blue-grey steel; on the ground
    // they shrink and fade together over the last 40% of life instead of popping out one by one.
    id: 'flakes', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [1.0, 1.15], speed: [1.6 * K, 2.6 * K], size: [0.045 * K, 0.07 * K], bursts: [{ time: 0, count: 3 }, { time: 0.02, count: 2 }],
    rotation: [0, 360],
    shape: { type: 'cone', angle: 55, radius: 0.04 * K }, space: 'world', velocity: [0.45 * K, 2.0 * K, 0.7 * K], gravity: 9.8 * K,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0 },
    colorOverLifetime: [c(0, '#8a93a0', 1), c(0.6, '#5c6470', 1), c(1, '#5c6470', 0)],
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  {
    // Glints: two or three tiny bright specks flung with the chips, a chip edge catching the light, gone early.
    id: 'chip_glints', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.3, 0.45], speed: [1.8 * K, 2.6 * K], size: [0.012 * K, 0.018 * K], bursts: [{ time: 0.01, count: 3 }],
    shape: { type: 'cone', angle: 50, radius: 0.04 * K }, space: 'world', velocity: [0.45 * K, 2.0 * K, 0.7 * K], gravity: 9.8 * K,
    colorOverLifetime: [c(0, '#e8ecf2', 1), c(0.5, '#b8c0cc', 0.8), c(1, '#b8c0cc', 0)],
    render: { mode: 'stretched', stretch: 0.02 * K, texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // Shimmer: one small subtle heat-haze quad over the dent.
    id: 'shimmer', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0.03, count: 1 }], space: 'world',
    lifetime: 0.6, size: 0.7 * K, velocity: [0, 0.25 * K, 0],
    colorOverLifetime: white([[0, 0], [0.2, 1], [1, 0]]),
    sizeOverLifetime: [[0, 0.7], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  // the main spray goes up and out to the right, a thinner spit back to the left: not a mirrored pair
  jet('sparks', [1.15, 2.4, 0.3], 28, 0, [1.1, 2.3], [0.3, 0.55]),
  jet('spit', [-1.5, 1.4, -0.2], 10, 0.015, [0.9, 1.9], [0.2, 0.4]),
  {
    // Scorch: a small dark smudge left on the plate at the hit point, under the dent glow, fading out late.
    id: 'scorch', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0.04, count: 1 }], space: 'world',
    lifetime: 1.9, size: 0.2 * K, rotation: -30,
    colorOverLifetime: [c(0, '#2a2420', 0), c(0.08, '#2a2420', 0.55), c(0.6, '#2a2420', 0.45), c(1, '#2a2420', 0)],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'breakup' },
  },
  {
    // Dent: the struck plate's small heated spot, dull orange cooling to deep red, outlasting the flash.
    id: 'dent', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0.02, count: 1 }], space: 'world',
    lifetime: 1.1, size: 0.16 * K, rotation: 20,
    colorOverLifetime: [c(0, HOT[1], 0.9), c(0.15, HOT[2], 0.75), c(0.45, HOT[3], 0.4), c(1, HOT[3], 0)],
    sizeOverLifetime: [[0, 1], [1, 0.75]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.1, material: 'breakup', order: 1 },
  },
  {
    // Blaze: a few ragged hot blobs off the contact for two or three frames (never one round disc).
    id: 'blaze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.16, 0.24], speed: [0.3 * K, 0.7 * K], size: [0.24 * K, 0.4 * K], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 * K }, space: 'world',
    colorOverLifetime: [c(0, P[4], 1), c(0.35, P[3], 0.8), c(0.7, P[2], 0.35), c(1, P[1], 0)],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'breakup', order: 1 },
  },
  {
    // Glint: the metal catching the flash, one thin tilted streak across the contact for a few frames.
    id: 'glint', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0, count: 1 }], space: 'world',
    // a soft sprite drawn out along a slow drift, so it is a thin smear of light with soft ends, not a hard shape
    lifetime: 0.2, size: 0.1 * K, velocity: [0.55 * K, -0.13 * K, 0],
    colorOverLifetime: [c(0, P[4], 1), c(0.5, P[3], 0.6), c(1, P[3], 0)],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.5 * K, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Core: the white-hot contact point itself, the brightest thing in the first frame.
    id: 'core', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0, count: 1 }], space: 'world',
    // holds for three frames, white to orange to dull red, so the hit stays the brightest spot one beat longer
    lifetime: 0.5, size: 0.34 * K,
    colorOverLifetime: [c(0, P[4], 1), c(0.2, P[3], 0.9), c(0.5, HOT[2], 0.65), c(0.8, HOT[3], 0.35), c(1, HOT[3], 0)],
    sizeOverLifetime: [[0, 0.85], [0.15, 1], [1, 0.45]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.5, order: 1 },
  },
];

export default defineEffect({
  id: 'impact/armored',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'hold', start: 0.1, end: 0.5 },
    { name: 'linger', start: 0.5, end: 1.4 },
    { name: 'dissipation', start: 1.4, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
  materials: {
    // generated dust clip kept white; its brightness picks the dust ramp (lit tops, shadowed undersides)
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_RAMP }, { node: 'soft', distance: 1.0 }] },
    // lumps: warped, noise-eroded edges (turbulent, never a clean disc) and a deep soft fade where they meet geometry
    smoke: {
      nodes: [
        { node: 'distortion', strength: 0.22, scale: 1.4, scroll: [0.02, 0.06] },
        { node: 'noise', scale: 1.1, scroll: [0, 0.08], octaves: 3, seed: 7 },
        { node: 'dissolve', from: 0, to: 0.35, edge: 0.4, edgeColor: '#2e2a26' },
        { node: 'soft', distance: 0.8 },
      ],
    },
    // warped uvs break the round sprite into a ragged wisp
    breakup: {
      nodes: [
        { node: 'distortion', strength: 0.18, scale: 1.3, scroll: [0.02, 0.06] },
        { node: 'soft', distance: 0.2 },
      ],
    },
    // stronger, slowly rolling warp: the rising smoke frays into uneven wisps instead of a round blob
    wisp: {
      nodes: [
        { node: 'distortion', strength: 0.3, scale: 1.6, scroll: [0.03, 0.08] },
        { node: 'soft', distance: 0.4 },
      ],
    },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  lights: [{ id: 'clank', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 3.5], [0.4, 1], [1, 0]], range: 3.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.08 }], hitstop: { seconds: 0.04 } },
});
