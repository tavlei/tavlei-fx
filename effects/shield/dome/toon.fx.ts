// shield/dome, toon, arcane: a bubble barrier around a unit. It pops in with an overshoot while it dissolves in, holds
// with a scrolling banded shimmer and a fresnel rim, ripples when hit (proc) and shatters on the way out (outro).
// Numbers are art, tuned by eye on the render sheets (T17).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of arcane, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Defensive tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp: one flat band per entry, equal widths, no blending between bands (toon). */
function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

/** Bubble radius (m). The unit stands at the effect point, so the lower half reaches the ground. */
const R = 0.95;
const dome = { procedural: 'dome' as const, radius: R, segments: 48 };

/** Shell bands: transparent-dark, violet, pink. Defensive tier: low saturation, so no white band in the shell. */
const shellBands = (p: Palette) => bands([[p[0], 1], [p[0], 1], [mute(p[1], 0.35), 1], [mute(p[2], 0.45), 1]]);

const materials = (p: Palette): Record<string, MaterialStack> => ({
  // Intro: the shell dissolves in (threshold falls over the particle's life).
  shell_in: {
    nodes: [
      { node: 'distortion', strength: 0.12, scale: 1, scroll: [0.05, 0.15] },
      { node: 'noise', scale: 2.5, scroll: [0.03, 0.12], octaves: 2, seed: 2 },
      { node: 'ramp', input: 'mask', gradient: shellBands(p) },
      { node: 'dissolve', from: 0.95, to: 0, edge: 0.06, edgeColor: mute(p[3], 0.35) },
      { node: 'fresnel', power: 1.7, bias: 0 },
      { node: 'emissive', intensity: 1.3 },
    ],
  },
  // Loop: shimmer bands scroll slowly over the shell; strong rim, faint centre (the unit stays readable inside).
  shell: {
    nodes: [
      { node: 'distortion', strength: 0.12, scale: 1, scroll: [0.05, 0.15] },
      { node: 'noise', scale: 2.5, scroll: [0.03, 0.12], octaves: 2, seed: 2 },
      { node: 'ramp', input: 'mask', gradient: shellBands(p) },
      { node: 'dissolve', from: 0.38, to: 0.38, edge: 0, edgeColor: p[1] },
      { node: 'fresnel', power: 1.7, bias: 0 },
      { node: 'emissive', intensity: 1.9 },
    ],
  },
  // Outro: the shell breaks up (threshold rises), edges flash light pink.
  shell_out: {
    nodes: [
      { node: 'distortion', strength: 0.12, scale: 1, scroll: [0.05, 0.15] },
      { node: 'noise', scale: 2.5, scroll: [0.03, 0.12], octaves: 2, seed: 2 },
      { node: 'ramp', input: 'mask', gradient: shellBands(p) },
      { node: 'dissolve', from: 0.05, to: 1, edge: 0.08, edgeColor: p[4] },
      { node: 'fresnel', power: 1.4, bias: 0.1 },
      { node: 'emissive', intensity: 2 },
    ],
  },
  // Rim line: a camera-facing ring on the bubble's silhouette, two hard bands (the soft tail maps to black = no glow).
  rim: {
    nodes: [
      { node: 'ramp', input: 'alpha', gradient: [
          { t: 0, color: '#000000', a: 1 }, { t: 0.6, color: '#000000', a: 1 },
          { t: 0.6, color: mute(p[2], 0.45), a: 1 }, { t: 0.85, color: mute(p[2], 0.45), a: 1 },
          { t: 0.85, color: mute(p[3], 0.35), a: 1 }, { t: 1, color: mute(p[3], 0.35), a: 1 },
        ],
      },
      { node: 'emissive', intensity: 1.1 },
    ],
  },
  // Hit: the whole shell flashes bright for a moment.
  ripple: {
    nodes: [
      { node: 'noise', scale: 1.2, scroll: [0, 0.4], octaves: 1, seed: 6 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[1], 1], [p[2], 1], [p[3], 1]]) },
      { node: 'dissolve', from: 0.1, to: 0.9, edge: 0.05, edgeColor: p[3] },
      { node: 'fresnel', power: 1.2, bias: 0.3 },
      { node: 'emissive', intensity: 1.1 },
    ],
  },
  // Banded flash disc (hit point and break).
  banded: {
    nodes: [{ node: 'ramp', input: 'alpha', gradient: bands([['#000000', 1], [p[2], 1], [p[3], 1], [p[4], 1]]) }],
  },
});

const gradients = (p: Palette): Record<string, Gradient> => ({
  shell_in: [{ t: 0, color: p[2], a: 1 }, { t: 0.92, color: p[2], a: 1 }, { t: 1, color: p[2], a: 0 }],
  shell_in_low: [{ t: 0, color: p[2], a: 1 }, { t: 0.92, color: p[2], a: 1 }, { t: 1, color: p[2], a: 0 }],
  rim_in: [{ t: 0, color: p[3], a: 0 }, { t: 0.1, color: p[3], a: 1 }, { t: 0.9, color: p[3], a: 1 }, { t: 1, color: p[3], a: 0 }],
  shell: steady(p[2]),
  shell_low: steady(p[2]),
  rim: steady(p[3]),
  motes: bands([[p[4], 1], [p[3], 1], [p[2], 0.6]]),
  shell_out: bands([[p[3], 1], [p[2], 1], [p[2], 0.8], [p[1], 0.5]]),
  shell_out_low: bands([[p[3], 1], [p[2], 1], [p[2], 0.8], [p[1], 0.5]]),
  break_flash: bands([[p[4], 1], [p[3], 0.7]]),
  break_shards: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
  hit_flash: bands([[p[4], 1], [p[3], 0.8]]),
  hit_ring: bands([[mute(p[3], 0.3), 1], [mute(p[3], 0.3), 0.9], [p[2], 0.5]]),
  hit_shell: bands([[p[3], 1], [p[3], 0.8], [p[2], 0.4]]),
  hit_shell_low: bands([[p[3], 1], [p[3], 0.8], [p[2], 0.4]]),
  hit_sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
});

/** Same emitter for the upper and the lower half of the bubble (the lower half is the dome flipped). */
function halves(e: Emitter): Emitter[] {
  return [e, { ...e, id: `${e.id}_low`, rotation3d: [180, 0, 0] }];
}
const shellMesh = (material: string, mesh = dome) =>
  ({ mode: 'mesh', mesh, texture: 'noise', blend: 'additive', intensity: 1, material }) as const;

const LOOP = { start: 0.3, end: 1.6 };
/** Loop layers: short overlapping particles (rate 1/period, life = period + fade) whose linear fades sum to a constant,
 * so the shell is steady while it loops and is gone within `loopLife` after a stop. */
const LOOP_PERIOD = 0.25;
const loopLife = 0.3;
const fade = (loopLife - LOOP_PERIOD) / loopLife;
const steady = (color: string, a = 1): Gradient => [
  { t: 0, color, a: 0 },
  { t: fade, color, a },
  { t: 1 - fade, color, a },
  { t: 1, color, a: 0 },
];

const emitters: Emitter[] = [
  // Intro: the bubble pops in with an overshoot while dissolving in.
  ...halves({
    id: 'shell_in', phase: 'intro', anchor: 'source', loop: false, maxParticles: 2,
    // Lives into the loop until the first loop particles have faded in, then fades out under them.
    lifetime: 0.62, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.36, 0.95], [0.5, 1], [1, 1]],
    render: shellMesh('shell_in'),
  }),
  {
    id: 'rim_in', phase: 'intro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.66, speed: 0, size: (2 * R) / 0.8, rate: 0, bursts: [{ time: 0.12, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.15, 1.08], [0.35, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1, material: 'rim' },
  },
  // Loop: shell + rim, slow sparkle motes.
  ...halves({
    id: 'shell', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: loopLife, speed: 0, size: 1, rate: 1 / LOOP_PERIOD, bursts: [],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: shellMesh('shell'),
  }),
  {
    // The ring texture peaks at 0.8 of the half size: size = 2 * R / 0.8 puts the line on the silhouette.
    id: 'rim', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: loopLife, speed: 0, size: (2 * R) / 0.8, rate: 1 / LOOP_PERIOD, bursts: [],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1, material: 'rim' },
  },
  {
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: [0.5, 0.9], speed: [0.05, 0.2], size: [0.06, 0.1], rate: 18, bursts: [],
    shape: { type: 'sphere', radius: R * 0.95 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.2, 1.3], [0.4, 1], [1, 0]],
    velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  // Outro: the shell breaks into pieces with a flash and flying shards.
  ...halves({
    id: 'shell_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.4, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.12, 0.9], [0.25, 1.12], [1, 1.2]],
    render: shellMesh('shell_out'),
  }),
  {
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.12, speed: 0, size: 1.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.9, material: 'banded' },
  },
  {
    id: 'break_shards', phase: 'outro', anchor: 'source', loop: false, maxParticles: 40,
    lifetime: [0.4, 0.5], speed: [2.5, 4.5], size: [0.07, 0.12], rate: 0, bursts: [{ time: 0.04, count: 30 }],
    shape: { type: 'sphere', radius: R * 0.9 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    gravity: 4,
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
  },
  // Proc (hit): flash at the front of the shell, a ripple ring spreading over it, the shell flares, sparks.
  {
    id: 'hit_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.12, speed: 0, size: 0.9, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'banded' },
  },
  {
    id: 'hit_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 4,
    lifetime: 0.45, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }, { time: 0.08, count: 1 }],
    rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.1], [0.4, 0.75], [1, 1]],
    render: {
      mode: 'mesh', mesh: { procedural: 'ring', inner: R * 0.88, outer: R, segments: 64 },
      texture: 'noise', blend: 'additive', intensity: 1.5,
    },
  },
  ...halves({
    id: 'hit_shell', phase: 'proc', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.4, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.06], [0.3, 1.02], [1, 1]],
    render: shellMesh('ripple'),
  }),
  {
    id: 'hit_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 24,
    lifetime: [0.25, 0.4], speed: [2, 3.5], size: [0.05, 0.08], rate: 0, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'cone', angle: 60, radius: 0.1 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
];

const arcane = gradients(ARCANE);
export default defineEffect({
  id: 'shield/dome',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  duration: 2.1,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: LOOP.start },
    { name: 'loop', start: LOOP.start, end: LOOP.end },
    { name: 'outro', start: LOOP.end, end: 2.1 },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: arcane } },
  materials: materials(ARCANE),
  lights: [
    { id: 'shield_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1.5], [1, 1.5]], range: 4 },
    { id: 'hit_light', anchor: 'source', phase: 'proc', color: 'element', intensity: [[0, 4], [1, 0]], range: 4 },
  ],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: arcane[e.id]! })),
});
