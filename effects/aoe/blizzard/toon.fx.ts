// aoe/blizzard, toon (ice; damage): a blizzard bursts inside a circle, seen from above (rigView elevated). Telegraph: a
// dark-edged ring marks the real radius while a cold fill grows inside it and a few flakes start to circle. Impact: a
// star flash at the centre, a spiky frost decal snaps out across the ground with a scale pop and ice shards jut up
// over the circle. Linger: flat crescent gusts whip round inside the ring at stepped angles and rise, outlined
// snowflakes swirl up through them and the frost holds. Dissipation: the gusts stop, the shards shrink
// away, the frost and the edge dim in steps; the edge stays at the true radius. Alpha hard masks and frost sprites
// with baked outlines, so it reads on a light background; no additive layers. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ice ramp, dark to light. */
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Frost sprites with baked value bands (dark outline, mid band, pale core; tools/textures/frost.py). */
const FLAKE = { file: 'textures/toon/frost_flake.png' } as const;
const SHARD = { file: 'textures/toon/frost_shard.png' } as const;

const TEL = 0.45;
const IMP = 0.25;
const LINGER = 1.2;
const DIS = 0.5;
const T_IMP = TEL;
const T_LIN = TEL + IMP;
const T_DIS = T_LIN + LINGER;
const END = T_DIS + DIS;
/** Life of a layer that runs from the start of the impact to the end of the effect. */
const FROM_IMPACT = END - T_IMP;

const RAD = 1.45; // area radius (m): ring_hard outer radius is 0.45 x size, disc radius 0.45 x size
const S = RAD / 0.45;

const flat = { anchor: 'target' as const, loop: false, rate: 0, shape: { type: 'point' as const }, space: 'local' as const, speed: 0 };
const hz = (texture: 'ring_hard' | 'disc' | 'star', order?: number): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, ...(order ? { order } : {}) });

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: Palette) => Gradient };
/** A crescent gust lying flat, spinning in at a random angle and rising as it opens out. */
const gust = (id: string, phase: Emitter['phase'], size: number, rate: number, burst: number, loop: boolean, col: Layer['col']): Layer => ({
  ...flat, id, phase, loop, maxParticles: 12, lifetime: [0.3, 0.38], size: [size * 0.9, size], rate, bursts: [{ time: 0, count: burst }],
  shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 1.5, 0], rotation: [0, 360],
  sizeOverLifetime: [[0, 0.55], [0.25, 1.05], [0.6, 1], [1, 0.8]],
  col, render: { mode: 'horizontal', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
});

/** Share of a layer's life at effect time t, for a layer born at `start` that lives `life` seconds. */
const atT = (t: number, life: number, start = 0) => Math.min(1, Math.max(0, (t - start) / life));

const layers: Layer[] = [
  {
    // Fill: grows during the telegraph, turns frost-pale at the impact, dims in steps.
    ...flat, id: 'fill', phase: 'telegraph', maxParticles: 1, lifetime: END, size: S * 0.96, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.1], [atT(TEL * 0.85, END), 1], [1, 1]],
    col: (p) => bandsAt([[0, p[1], 0.3], [atT(T_IMP, END), p[1], 0.5], [atT(T_DIS, END), p[1], 0.3], [atT(T_DIS + 0.25, END), p[1], 0.15]]),
    render: hz('disc'),
  },
  {
    // Frost decal: a spiky star of frost snaps out across the ground at the impact, then dims in steps.
    ...flat, id: 'frost_dark', phase: 'impact', maxParticles: 1, lifetime: FROM_IMPACT, size: S * 0.72, bursts: [{ time: 0, count: 1 }],
    rotation: 15, sizeOverLifetime: [[0, 0.2], [0.07, 1.08], [0.13, 1], [1, 1]],
    col: (p) => bandsAt([[0, p[1], 0.9], [atT(T_DIS, FROM_IMPACT, T_IMP), p[1], 0.5], [atT(T_DIS + 0.25, FROM_IMPACT, T_IMP), p[1], 0.2]]),
    render: hz('star'),
  },
  {
    ...flat, id: 'frost', phase: 'impact', maxParticles: 1, lifetime: FROM_IMPACT, size: S * 0.62, bursts: [{ time: 0, count: 1 }],
    rotation: 15, sizeOverLifetime: [[0, 0.2], [0.07, 1.08], [0.13, 1], [1, 1]],
    col: (p) => bandsAt([[0, p[4], 1], [0.08, p[3], 0.9], [atT(T_LIN, FROM_IMPACT, T_IMP), p[2], 0.7], [atT(T_DIS + 0.12, FROM_IMPACT, T_IMP), p[2], 0.3]]),
    render: hz('star'),
  },
  {
    // Edge: dark outline, light body; pulses at the telegraph, flashes at impact, thins away. Stays at the true radius.
    ...flat, id: 'edge_dark', phase: 'telegraph', maxParticles: 1, lifetime: END, size: S * 1.06, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1], [atT(T_IMP, END), 1], [atT(T_IMP + 0.05, END), 1.06], [atT(T_IMP + 0.15, END), 1], [1, 1]],
    col: (p) => bandsAt([[0, p[0], 1], [atT(T_DIS, END), p[0], 0.7], [atT(T_DIS + 0.25, END), p[0], 0.35]]), render: hz('ring_hard'),
  },
  {
    ...flat, id: 'edge', phase: 'telegraph', maxParticles: 1, lifetime: END, size: S, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1], [atT(T_IMP, END), 1], [atT(T_IMP + 0.05, END), 1.06], [atT(T_IMP + 0.15, END), 1], [1, 1]],
    col: (p) => bandsAt([[0, p[2], 1], [atT(T_IMP, END), p[3], 1], [atT(T_IMP + 0.15, END), p[2], 0.9], [atT(T_DIS + 0.12, END), p[1], 0.5]]),
    render: hz('ring_hard'),
  },
  {
    // Telegraph: an inner ring contracts onto the centre.
    ...flat, id: 'inner', phase: 'telegraph', maxParticles: 1, lifetime: TEL, size: S * 0.8, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1], [0.85, 0.15], [1, 0.1]], col: (p) => bandsAt([[0, p[3], 0.9], [0.6, p[2], 0.9]]), render: hz('ring_hard'),
  },
  {
    // Telegraph: the first flakes start to circle up inside the ring.
    ...flat, id: 'first_flakes', phase: 'telegraph', maxParticles: 10, lifetime: [0.4, 0.5], size: [0.16, 0.22], rate: 14, bursts: [],
    shape: { type: 'sphere', radius: RAD * 0.7 }, space: 'world', velocity: [0.6, 0.9, 0], rotation: [0, 360],
    noise: { strength: 0.8, frequency: 0.8, scrollSpeed: 0.6, octaves: 1 },
    sizeOverLifetime: [[0, 0], [0.2, 1], [0.8, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[3], 1]]), render: { mode: 'billboard', texture: FLAKE, blend: 'alpha', intensity: 1 },
  },
  {
    // Shards jut up across the circle with a scale pop, hold, and shrink away in the dissipation.
    ...flat, id: 'shards', phase: 'impact', maxParticles: 12, lifetime: [FROM_IMPACT - 0.07, FROM_IMPACT - 0.02], size: [0.4, 0.55],
    bursts: [{ time: 0.02, count: 6 }, { time: 0.07, count: 4 }], shape: { type: 'sphere', radius: RAD * 0.7 }, space: 'world',
    sizeOverLifetime: [[0, 0], [0.04, 1.25], [0.09, 1], [0.72, 1], [0.8, 0.82], [0.88, 0.6], [0.95, 0.38], [1, 0.2]],
    col: (p) => bandsAt([[0, p[4], 1], [0.06, p[3], 1], [0.82, p[2], 1], [0.92, p[2], 0.6]]), render: { mode: 'billboard', texture: SHARD, blend: 'alpha', intensity: 1, order: 2 },
  },
  // The swirl: flat crescent gusts whip round the circle and rise, each at its own angle, on twos (a burst at the
  // impact, then a steady stream through the linger): outer gusts in the mid band, inner ones lighter.
  gust('gust_burst', 'impact', RAD * 1.6, 0, 4, false, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]])),
  gust('gusts', 'linger', RAD * 1.55, 7, 2, true, (p) => bandsAt([[0, p[2], 1], [0.6, p[1], 0.85]])),
  gust('gusts_in', 'linger', RAD * 0.95, 6, 1, true, (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
  {
    // Linger: outlined snowflakes swirl up through the gusts.
    ...flat, id: 'flakes', phase: 'linger', loop: true, maxParticles: 16, lifetime: [0.55, 0.75], size: [0.26, 0.34], rate: 16,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: RAD * 0.9 }, space: 'world', velocity: [0.3, 1.4, 0],
    rotation: [0, 360], noise: { strength: 1.0, frequency: 0.7, scrollSpeed: 0.8, octaves: 1 },
    sizeOverLifetime: [[0, 0], [0.12, 1.2], [0.25, 1], [0.8, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.3, p[3], 1]]), render: { mode: 'billboard', texture: FLAKE, blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    // Impact: a star flash at the centre over a dark backing star.
    ...flat, id: 'flash_dark', phase: 'impact', maxParticles: 1, lifetime: 0.15, size: 2.2, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.7]], col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    ...flat, id: 'flash', phase: 'impact', maxParticles: 1, lifetime: 0.13, size: 1.7, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.7]], col: (p) => bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  },
];

const grads = (p: Palette) => Object.fromEntries(layers.map((l) => [l.id, l.col(p)]));

export default defineEffect({
  id: 'aoe/blizzard',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: T_IMP },
    { name: 'impact', start: T_IMP, end: T_LIN },
    { name: 'linger', start: T_LIN, end: T_DIS },
    { name: 'dissipation', start: T_DIS, end: END },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'ice',
  elements: { ice: { gradients: grads(ICE) } },
  emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(ICE) }) as Emitter),
  lights: [{ id: 'burst', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 4], [1, 1.2]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 18, seconds: 0.2 }] },
});
