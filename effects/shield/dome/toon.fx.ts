// shield/dome, toon, arcane: a bubble barrier around a unit. It pops in with an overshoot while it dissolves in, holds
// with a scrolling banded shimmer and a fresnel rim, ripples when hit (proc) and shatters on the way out (outro).
// Rework (critic round 1): an alpha rim (dark outer band, violet inner band) so the bubble holds on light backgrounds,
// a soft inner fill band and a crescent shine so the hold is not an empty ring, alpha hard-disc motes, and a longer
// shatter with alpha shards falling under gravity. Numbers are art, tuned by eye on the render sheets (T17, rework).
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

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0). */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Bubble radius (m). The unit stands at the effect point, so the lower half reaches the ground. */
const R = 0.95;
const dome = { procedural: 'dome' as const, radius: R, segments: 48 };

/** Shell bands (3): transparent-dark, violet, pink. Defensive tier: low saturation, so no white band in the shell. */
const shellBands = (p: Palette) => bands([[p[0], 1], [mute(p[1], 0.35), 1], [mute(p[2], 0.45), 1]]);

const materials = (p: Palette): Record<string, MaterialStack> => ({
  // Intro: the shell dissolves in (threshold falls over the particle's life).
  shell_in: {
    nodes: [
            { node: 'noise', scale: 1, scroll: [0, 0.06], octaves: 1, seed: 2 },
      { node: 'ramp', input: 'mask', gradient: shellBands(p) },
      { node: 'dissolve', from: 0.95, to: 0, edge: 0.06, edgeColor: mute(p[3], 0.35) },
      { node: 'fresnel', power: 1.7, bias: 0 },
      { node: 'emissive', intensity: 0.9 },
    ],
  },
  // Intro on light backgrounds (silhouette check): an alpha copy of the dissolving-in shell in the dark violet bands,
  // so the pop reads where the additive shell washes out.
  shell_in_ol: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0.06], octaves: 1, seed: 2 },
      { node: 'ramp', input: 'mask', gradient: bands([[mute(p[0], 0.1), 1], [mute(p[1], 0.3), 1], [mute(p[2], 0.4), 1]]) },
      { node: 'dissolve', from: 0.3, to: 0, edge: 0.06, edgeColor: mute(p[3], 0.35) },
      { node: 'fresnel', power: 1, bias: 0.7 },
    ],
  },
  // Loop: shimmer bands scroll slowly over the shell; strong rim, faint centre (the unit stays readable inside).
  shell: {
    nodes: [
            { node: 'noise', scale: 1, scroll: [0, 0.06], octaves: 1, seed: 2 },
      { node: 'ramp', input: 'mask', gradient: shellBands(p) },
      { node: 'dissolve', from: 0.45, to: 0.45, edge: 0, edgeColor: p[1] },
      { node: 'fresnel', power: 2.6, bias: 0 },
      { node: 'emissive', intensity: 1.9 },
    ],
  },
  // Outro: the shell breaks up (threshold rises), edges flash light pink.
  shell_out: {
    nodes: [
            { node: 'noise', scale: 1, scroll: [0, 0.06], octaves: 1, seed: 2 },
      { node: 'ramp', input: 'mask', gradient: shellBands(p) },
      { node: 'dissolve', from: 0.1, to: 1, edge: 0.06, edgeColor: mute(p[3], 0.2) },
      { node: 'fresnel', power: 1.4, bias: 0.15 },
      { node: 'emissive', intensity: 2 },
    ],
  },
  // Rim line: a camera-facing ring on the bubble's silhouette, two hard bands (the soft tail maps to black = no glow).
  rim: {
    nodes: [
      { node: 'ramp', input: 'alpha', gradient: [
          { t: 0, color: '#000000', a: 1 }, { t: 0.6, color: '#000000', a: 1 },
          { t: 0.6, color: mute(p[1], 0.2), a: 1 }, { t: 0.85, color: mute(p[1], 0.2), a: 1 },
          { t: 0.85, color: mute(p[2], 0.2), a: 1 }, { t: 1, color: mute(p[2], 0.2), a: 1 },
        ],
      },
      { node: 'emissive', intensity: 1.1 },
    ],
  },
  // Outro rim: the rim line breaks into arcs (noise patches on the billboard) and they wink out one by one.
  rim_out: {
    nodes: [
      { node: 'noise', scale: 3, scroll: [0, 0], octaves: 1, seed: 9 },
      { node: 'ramp', input: 'alpha', gradient: [
          { t: 0, color: '#000000', a: 1 }, { t: 0.6, color: '#000000', a: 1 },
          { t: 0.6, color: mute(p[1], 0.2), a: 1 }, { t: 0.85, color: mute(p[1], 0.2), a: 1 },
          { t: 0.85, color: mute(p[2], 0.2), a: 1 }, { t: 1, color: mute(p[2], 0.2), a: 1 },
        ],
      },
      { node: 'dissolve', from: 0.15, to: 1, edge: 0, edgeColor: p[3] },
      { node: 'emissive', intensity: 1.2 },
    ],
  },
  // Outline: a slightly larger alpha-blended shell, visible only at grazing angles (high fresnel power) = a thin deep
  // violet contour that keeps the silhouette on light backgrounds, where the additive layers wash out.
  outline: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 4 },
      { node: 'ramp', input: 'mask', gradient: bands([[p[1], 1]]) },
      { node: 'fresnel', power: 3, bias: 0 },
    ],
  },
  // Break shards: flat two-band chips.
  shard: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 12 },
      { node: 'ramp', input: 'mask', gradient: bands([[mute(p[1], 0.2), 1], [mute(p[2], 0.2), 1], [mute(p[3], 0.2), 1]]) },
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
  shell_in_ol: [{ t: 0, color: '#ffffff', a: 0.9 }, { t: 0.6, color: '#ffffff', a: 0.9 }, { t: 0.75, color: '#ffffff', a: 0.4 }, { t: 1, color: '#ffffff', a: 0 }],
  shell_in_ol_low: [{ t: 0, color: '#ffffff', a: 0.9 }, { t: 0.6, color: '#ffffff', a: 0.9 }, { t: 0.75, color: '#ffffff', a: 0.4 }, { t: 1, color: '#ffffff', a: 0 }],
  rim_in: [{ t: 0, color: p[3], a: 0 }, { t: 0.1, color: p[3], a: 1 }, { t: 0.9, color: p[3], a: 1 }, { t: 1, color: p[3], a: 0 }],
  shell: steady(p[2]),
  shell_low: steady(p[2]),
  outline: steady(p[1]),
  outline_low: steady(p[1]),
  rim: flat(p[3], 1),
  rim_out: bands([[p[3], 1], [p[3], 1], [p[3], 0.8]]),
  motes: bands([[p[3], 1], [p[2], 1], [mute(p[1], 0.2), 1]]),
  shell_out: bands([[p[3], 1], [p[2], 1], [p[2], 0.8], [p[1], 0.5]]),
  shell_out_low: bands([[p[3], 1], [p[2], 1], [p[2], 0.8], [p[1], 0.5]]),
  break_flash: bands([[p[4], 1], [p[3], 0.8], [p[3], 0.4]]),
  break_shards: bands([[p[3], 1], [p[3], 1], [p[2], 1]]),
  // Alpha rim bands, inner fill band and shine (intro / loop / outro copies share a colour).
  ...trioGradients('rim_ol', flat(mute(p[0], 0.1), 1), bands([[mute(p[0], 0.1), 1], [mute(p[0], 0.1), 0.55], [mute(p[0], 0.1), 0.25]])),
  ...trioGradients('rim_band', flat(mute(p[1], 0.25), 1), bands([[mute(p[1], 0.25), 1], [mute(p[1], 0.25), 0.55], [mute(p[1], 0.25), 0.25]])),
  ...trioGradients('fill', flat(mute(p[2], 0.35), 0.16), bands([[mute(p[2], 0.35), 0.16], [mute(p[2], 0.35), 0.08]])),
  fill_in: bandsAt([[0, mute(p[2], 0.35), 0.16], [0.91, mute(p[2], 0.35), 0.08]]),
  ...trioGradients('shine', flat(p[4], 1), bands([[p[4], 1], [p[3], 0.5]])),
  hit_flash: bands([[p[4], 1], [p[3], 0.8]]),
  hit_ring: bands([[mute(p[2], 0.2), 1], [mute(p[2], 0.2), 0.8], [p[1], 0.5]]),
  hit_shell: bands([[p[3], 1], [p[3], 0.8], [p[2], 0.4]]),
  hit_shell_low: bands([[p[3], 1], [p[3], 0.8], [p[2], 0.4]]),
  hit_sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
});

const flat = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];
function trioGradients(id: string, hold: Gradient, out: Gradient): Record<string, Gradient> {
  return { [`${id}_in`]: hold, [id]: hold, [`${id}_out`]: out };
}

/** Same emitter for the upper and the lower half of the bubble (the lower half is the dome flipped). */
function halves(e: Emitter): Emitter[] {
  return [e, { ...e, id: `${e.id}_low`, rotation3d: [180, 0, 0] }];
}
const shellMesh = (material: string, blend: 'additive' | 'alpha' = 'additive') =>
  ({ mode: 'mesh', mesh: dome, texture: 'noise', blend, intensity: 1, material }) as const;

const LOOP = { start: 0.3, end: 1.6 };
const END = 2.45;

/** Flat alpha bands facing the camera: the rim outline (dark, just outside the silhouette), the violet rim band, a
 * faint inner fill band and a crescent shine at the upper left. Loop copies are born back to back (BAND_STEP apart, each
 * living BAND_STEP, a whole number of them per loop period), so semi-transparent bands never stack and a stop leaves
 * them up for at most one step; the intro copy pops in on the shell's own scale curve, the outro copy swells and steps
 * out under the shatter. */
const BAND_STEP = (LOOP.end - LOOP.start) / 5;
const FLAT_BANDS: { id: string; mesh: Emitter['render']['mesh']; rot: number; order: number }[] = [
  { id: 'fill', mesh: { procedural: 'ring', inner: R * 0.7, outer: R * 0.93, segments: 64 }, rot: 0, order: -3 },
  { id: 'rim_ol', mesh: { procedural: 'ring', inner: R * 0.985, outer: R * 1.06, segments: 64 }, rot: 0, order: -2 },
  { id: 'rim_band', mesh: { procedural: 'ring', inner: R * 0.93, outer: R * 0.99, segments: 64 }, rot: 0, order: -1 },
  { id: 'shine', mesh: { procedural: 'crescent', radius: R * 0.8, width: R * 0.07, arc: 50, segments: 16 }, rot: 120, order: 1 },
];
const flatBands = (): Emitter[] => FLAT_BANDS.flatMap(({ id, mesh, rot, order }): Emitter[] => {
  const base = {
    anchor: 'source' as const, speed: 0, size: 1, shape: { type: 'point' as const }, space: 'local' as const,
    colorOverLifetime: [], rotation3d: [90, rot, 0] as [number, number, number],
    // A held full-alpha cell of `disc` (the ring's uvs run round and across it): a flat solid fill.
    textureSheet: { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 },
    render: { mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order },
  };
  return [
    // The shell_in curve (0.62 s life) remapped onto this copy's life; it reaches a hair into the loop, as the loop's
    // first burst lands a step after the phase starts.
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
      lifetime: LOOP.start + 0.03, sizeOverLifetime: [[0, 0.3], [0.37, 1.2], [0.67, 0.95], [0.91, 1], [1, 1]] },
    { ...base, id, phase: 'loop', loop: true, maxParticles: 2, rate: 0,
      bursts: [0, 1, 2, 3, 4].map((k) => ({ time: k * BAND_STEP, count: 1 })), lifetime: BAND_STEP },
    { ...base, id: `${id}_out`, phase: 'outro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
      lifetime: 0.26, sizeOverLifetime: [[0, 1], [0.25, 0.95], [0.5, 1.05], [1, 1.12]] },
  ];
});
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
  ...halves({
    id: 'shell_in_ol', phase: 'intro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.62, speed: 0, size: 1.01, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.36, 0.95], [0.5, 1], [1, 1]],
    render: shellMesh('shell_in_ol', 'alpha'),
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
  ...halves({
    id: 'outline', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: loopLife, speed: 0, size: 1.06, rate: 1 / LOOP_PERIOD, bursts: [],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: shellMesh('outline', 'alpha'),
  }),
  {
    // The ring texture peaks at 0.8 of the half size: size = 2 * R / 0.8 puts the line on the silhouette. Rework: back
    // to back burst copies (the rate copies left a one-frame gap, critic f10 flicker).
    id: 'rim', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: BAND_STEP + 0.01, speed: 0, size: (2 * R) / 0.8, rate: 0,
    bursts: [0, 1, 2, 3, 4].map((k) => ({ time: k * BAND_STEP, count: 1 })),
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1, material: 'rim' },
  },
  {
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.6, 0.9], speed: [0.05, 0.2], size: [0.06, 0.09], rate: 12, bursts: [],
    shape: { type: 'sphere', radius: R * 0.95 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.2, 1.3], [0.4, 1], [1, 0]],
    velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  ...flatBands(),
  // Outro: the shell breaks into pieces with a flash and flying shards.
  ...halves({
    id: 'shell_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.45, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.12, 0.93], [0.25, 1.04], [1, 1.06]],
    render: shellMesh('shell_out'),
  }),
  {
    id: 'rim_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.45, speed: 0, size: (2 * R) / 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 1.03]],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1, material: 'rim_out' },
  },
  {
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 2,
    // A bright flash of the rim line (same banded ring as the loop rim), held for a beat as the shell cracks.
    lifetime: 0.14, speed: 0, size: (2 * R) / 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.96], [0.4, 1.03], [1, 1.04]],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.6, material: 'rim' },
  },
  {
    id: 'break_shards', phase: 'outro', anchor: 'source', loop: false, maxParticles: 40,
    lifetime: [0.55, 0.68], speed: [1.2, 2.2], size: [0.2, 0.3], rate: 0, bursts: [{ time: 0.04, count: 18 }],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    shape: { type: 'sphere', radius: R * 0.9 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.75, 0.9], [1, 0]],
    gravity: 3.5,
    render: {
      mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.45, radiusTop: 0, height: 1, segments: 3 },
      texture: 'noise', blend: 'alpha', intensity: 1, material: 'shard', cull: 'none',
    },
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
      texture: 'noise', blend: 'additive', intensity: 1,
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
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: LOOP.start },
    { name: 'loop', start: LOOP.start, end: LOOP.end },
    { name: 'outro', start: LOOP.end, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: arcane } },
  materials: materials(ARCANE),
  lights: [
    { id: 'shield_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 1.5], [1, 1.5]], range: 4 },
    { id: 'break_light', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.5], [0.3, 1], [1, 0]], range: 4 },
    { id: 'hit_light', anchor: 'source', phase: 'proc', color: 'element', intensity: [[0, 4], [1, 0]], range: 4 },
  ],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: arcane[e.id]! })),
});
