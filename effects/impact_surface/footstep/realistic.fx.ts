// impact_surface/footstep, realistic (basic, physical): a heavy boot landing on dry, dusty ground. No flash, no light,
// no sparks: the effect stays low and close to the ground, but fills the view. Layers, bottom to top: a dark heel scuff
// pressed into the ground (outlasts the rest); a low dust sheet squeezed flat out from under the sole; a low wide kick
// of dust rolling back off the heel (generated dust kick, Kandinsky 6 Lite video -> 8x8 flipbook,
// textures/flipbooks/k6lite/dust_kick_r6_s802.png, kept white, its brightness mapped to a warm dust ramp: shadowed
// brown undersides, lit warm tan tops), with two rolling puffs (smoke_puff_r6_s802, same ramp) lifting off it; a skirt
// of soft dust lumps; low streaks skidding out in the first frames; fine grit flicked back; dark angular chips that hop
// once, land and settle; and a faint haze that settles last. The step goes to the right, dust is kicked back to the
// left. Low saturation, no rings. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Dust: warm, low-saturation browns: shadowed underside, body, lit top (the lit top is the lightest value). */
const DUST = { shade: '#4a3c30', body: '#7e6a56', lit: '#bca286' } as const;
const HAZE = '#6a5c4e';
/** The scuff: packed, scraped earth, darker and warmer than the dust. */
const PRINT = '#3a2e24';
const KICK = { file: 'textures/flipbooks/k6lite/dust_kick_r6_s802.png' } as const;
const PUFF = { file: 'textures/flipbooks/k6lite/smoke_puff_r6_s802.png' } as const;
/** Atlas brightness -> warm dust: dark shadowed underside, brown body, lit warm tan top. */
const DUST_RAMP: Gradient = [
  { t: 0, color: '#3e3228', a: 1 },
  { t: 0.25, color: '#5e4c3c', a: 1 },
  { t: 0.5, color: '#6e5a48', a: 1 },
  { t: 0.75, color: '#9a8268', a: 1 },
  { t: 1, color: '#cfb694', a: 1 },
];
/** Grit chip: a squat, irregular four-sided lump (~0.6 m tall at size 1). */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0.14, height: 0.55, segments: 4 };
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, shape: { type: 'point' as const } };
const c = (t: number, color: string, a: number) => ({ t, color, a });

/** The step goes to the right; the dust is kicked back to the left. */
const BACK = -1;
/** Overall scale of the step (the rig frames a ~4 m area; a heavy step should fill a good part of it). */
const K = 2.1;

const emitters: Emitter[] = [
  {
    // Scuff: a dark heel scrape pressed into the ground, stretched back along the step, under everything, outlasting
    // the rest.
    id: 'scuff', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0.02, count: 1 }], space: 'world',
    lifetime: 1.6, size: 0.9 * K, rotation: 8,
    colorOverLifetime: [c(0, PRINT, 0), c(0.04, PRINT, 0.55), c(0.7, PRINT, 0.42), c(1, PRINT, 0)],
    sizeOverLifetime: [[0, 0.6], [0.06, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2, material: 'scrape' },
  },
  {
    // Sheet: the first dust squeezed flat out from under the sole, lying on the ground and spreading wide and low
    // (a dark, shadowed underside for the kick above it).
    id: 'sheet', phase: 'impact', anchor: 'target', ...once, bursts: [{ time: 0, count: 1 }], space: 'world',
    lifetime: 0.75, size: 1.15 * K, rotation: 0, velocity: [BACK * 0.3 * K, 0, 0],
    colorOverLifetime: [c(0, DUST.body, 0.5), c(0.12, DUST.shade, 0.6), c(0.5, DUST.shade, 0.3), c(1, DUST.shade, 0)],
    sizeOverLifetime: [[0, 0.45], [0.25, 0.95], [1, 1.3]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1, material: 'scrape' },
  },
  {
    // Haze: faint dust that hangs just over the ground behind the step and settles; the last thing to go.
    id: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 3,
    lifetime: [1.15, 1.4], speed: [0.05 * K, 0.12 * K], size: [0.9 * K, 1.1 * K], bursts: [{ time: 0.12, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 * K }, space: 'world', velocity: [BACK * 0.3 * K, 0.08 * K, 0],
    colorOverLifetime: [c(0, HAZE, 0), c(0.25, HAZE, 0.3), c(0.65, HAZE, 0.18), c(1, HAZE, 0)],
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Skirt: soft dust lumps rolling out low and backwards (a few forward); gravity keeps it flat and wide.
    id: 'skirt', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.8, 1.05], speed: [0.25 * K, 0.65 * K], size: [0.4 * K, 0.6 * K], bursts: [{ time: 0.02, count: 9 }, { time: 0.05, count: 5 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.12 * K }, space: 'world', velocity: [BACK * 0.75 * K, 0.25 * K, 0], gravity: 0.6 * K,
    colorOverLifetime: [c(0, DUST.body, 0.2), c(0.12, DUST.body, 0.55), c(0.3, DUST.shade, 0.5), c(0.7, DUST.shade, 0.24), c(1, DUST.shade, 0)],
    sizeOverLifetime: [[0, 0.5], [0.25, 0.9], [1, 1.35]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Kick: the generated low dust kick, two copies thrown back off the heel at different speeds, playing every frame;
    // its brightness picks the dust ramp, so the tops are lit warm tan and the undersides shadowed brown.
    id: 'kick', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2, bursts: [{ time: 0, count: 2 }],
    lifetime: [1.0, 1.2], speed: [0.05 * K, 0.2 * K], size: [1.05 * K, 1.25 * K], rotation: [-6, 6],
    shape: { type: 'sphere', radius: 0.05 * K }, space: 'world', velocity: [BACK * 0.5 * K, 0.16 * K, 0],
    colorOverLifetime: [c(0, '#ffffff', 0.55), c(0.1, '#ffffff', 0.85), c(0.6, '#ffffff', 0.7), c(1, '#ffffff', 0)],
    sizeOverLifetime: [[0, 0.55], [0.25, 0.95], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: KICK, blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // Puffs: two rolling curls of dust lifting off the kick a beat later, behind the heel (same ramp).
    id: 'puff', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 2, bursts: [{ time: 0.04, count: 2 }],
    lifetime: [1.0, 1.15], speed: [0.05 * K, 0.15 * K], size: [0.6 * K, 0.8 * K], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.1 * K }, space: 'world', velocity: [BACK * 0.55 * K, 0.3 * K, 0], gravity: 0.15 * K,
    colorOverLifetime: [c(0, '#ffffff', 0), c(0.12, '#ffffff', 0.8), c(0.6, '#ffffff', 0.6), c(1, '#ffffff', 0)],
    sizeOverLifetime: [[0, 0.4], [0.3, 0.9], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PUFF, blend: 'alpha', intensity: 1, material: 'dust' },
  },
  {
    // Streaks: low tongues of lit dust shot out sideways along the ground (mostly back off the heel) in the first frames.
    id: 'lit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    lifetime: [0.3, 0.42], speed: [0.4 * K, 0.9 * K], size: [0.26 * K, 0.36 * K], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.08 * K }, space: 'world', velocity: [BACK * 1.3 * K, 0.12 * K, 0], gravity: 0.5 * K,
    colorOverLifetime: [c(0, DUST.lit, 0.45), c(0.25, DUST.body, 0.38), c(1, DUST.body, 0)],
    sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 1.25]],
    render: { mode: 'stretched', stretch: 0.16, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soft' },
  },
  {
    // Grit: fine dark sand flicked back off the heel in a low fan, dropping within a hand's height and skidding.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    lifetime: [0.4, 0.6], speed: [0.4 * K, 1.3 * K], size: [0.024 * K, 0.034 * K], bursts: [{ time: 0.01, count: 16 }, { time: 0.04, count: 10 }],
    shape: { type: 'sphere', radius: 0.05 * K }, space: 'world', velocity: [BACK * 1.9 * K, 1.5 * K, 0], gravity: 9.8 * K,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.3 },
    colorOverLifetime: [c(0, '#6e5c4a', 1), c(0.3, '#5a4a3c', 1), c(0.8, '#4a3c30', 0.9), c(1, '#4a3c30', 0)],
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Chips: dark angular grit chips flicked back and low off the heel in two quick bursts; they arc under gravity,
    // hop once, skid and settle, then fade by frame 6. Lit tops, dark sides, so they read on both grounds.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22,
    lifetime: [0.6, 0.85], speed: [0.9 * K, 1.9 * K], size: [0.05 * K, 0.09 * K], bursts: [{ time: 0, count: 12 }, { time: 0.025, count: 8 }],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'cone', angle: 60, radius: 0.07 * K }, space: 'world', velocity: [BACK * 1.3 * K, 1.0 * K, 0], gravity: 9.8 * K,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.7, lifetimeLoss: 0 },
    colorOverLifetime: [c(0, '#6a5a4a', 1), c(0.3, '#4a3e32', 1), c(0.8, '#3a3027', 1), c(1, '#3a3027', 0)],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'impact_surface/footstep',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'linger', start: 0.2, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
  materials: {
    // soft particles only: no uv warp (small warped lumps read as stars)
    soft: { nodes: [{ node: 'soft', distance: 0.15 }] },
    // the scuff and sheet: a ragged, uneven edge, no clean disc
    scrape: { nodes: [{ node: 'distortion', strength: 0.18, scale: 1.3, scroll: [0, 0] }, { node: 'soft', distance: 0.1 }] },
    // generated dust clips kept white; their brightness picks the warm dust ramp (lit tops, shadowed undersides)
    dust: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_RAMP }, { node: 'soft', distance: 0.7 }] },
  },
  rigView: 'elevated',
});
