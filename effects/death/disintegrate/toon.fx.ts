// death/disintegrate, toon (basic): a unit breaks into glowing specks that lift off and fade, leaving almost nothing.
// Unlike death/ash (a capsule burnt through by noise holes), the body here IS a stack of hard flat shards: hidden
// carriers place seven rows of faceted shards (star masks turned in 3D, so each reads as a sharp crystal chip) from the
// feet to the head. The shards flash near-white, step through a mid band to the element's deep band, then the rows
// peel away from the head down: each row lifts on its own updraft and slides sideways (alternate rows slow and fast, so the rows shear apart),
// so the body comes apart in bands, and every shard shrinks out. Glowing motes rise from where the body was, each
// stepping down the ramp and shrinking out (no sub-pixel specks). Lightning adds tiny crackle flashes. Nothing stays.
// The shard column is part of the preview: in a game it plays over (or instead of) the unit's own mesh.
// Basic tier: small, muted ramps (each ramp mixed toward its grey). Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];

/** Basic tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c) => mute(c, 0.2)) as unknown as Palette;

/** taxonomy/element.yaml ramps, dark to light (muted); `body` is the stand-in's own flat colour per element. */
const RAMPS: Record<'fire' | 'lightning', { p: Palette; body: string }> = {
  fire: { p: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']), body: '#4a2a26' },
  lightning: { p: muted(['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff']), body: '#2e2c58' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);
const SEEDS = ['seed_low', 'seed_mid', 'seed_high'] as const;
/** Shard rows: [height, updraft (negative gravity), sideways drift]. The head row goes first, the feet last. */
const ROWS: [number, number, number][] = [
  [0.18, -2, 0.3], [0.42, -2.6, 0.75], [0.66, -3.2, 0.35], [0.9, -3.9, 0.85], [1.14, -4.6, 0.4],
  [1.38, -5.3, 0.95], [1.6, -6, 0.45],
];
const rowIds = ROWS.map((_, i) => `row_${i}`);
const shardIds = ROWS.map((_, i) => `shard_${i}`);

const look = (el: 'fire' | 'lightning'): Record<string, Gradient> => {
  const { p } = RAMPS[el];
  const g: Record<string, Gradient> = {
    specks: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 1]]),
    crackle: el === 'lightning' ? bandsAt([[0, p[4], 1], [0.3, p[2], 1], [0.6, p[3], 1]]) : HIDDEN,
  };
  // Shards: a light band, a mid band, then the deep band; the motes keep the near-white top value.
  for (const id of shardIds) g[id] = bandsAt([[0, p[3], 1], [0.09, p[2], 1], [0.22, p[1], 1]]);
  for (const id of [...SEEDS, ...rowIds]) g[id] = HIDDEN;
  return g;
};
const ELEMENTS = { fire: look('fire'), lightning: look('lightning') };
const BASE = ELEMENTS.fire;

const CL = 0.05; // carrier life: it moves two steps (1/30 s) before it fires its death sub emitters
/** Hidden carriers that pop motes out of the body at height `y` (± the sphere radius) while it breaks up. */
const seed = (id: string, y: number, rate: number): Emitter => ({
  id, phase: 'linger', anchor: 'source', loop: true, rate, bursts: [], maxParticles: 8,
  lifetime: CL, speed: 0, size: 0.01, shape: { type: 'sphere', radius: 0.24 }, space: 'world',
  velocity: [0, y / CL, 0], colorOverLifetime: [],
  subEmitters: [{ trigger: 'death', emitter: 'specks' }, { trigger: 'death', emitter: 'crackle' }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** Hidden carriers placing one row of shards at height `y` at the start. */
const row = (i: number, y: number): Emitter => ({
  id: rowIds[i]!, phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 9 }], maxParticles: 9,
  lifetime: CL, speed: 0, size: 0.01, shape: { type: 'sphere', radius: 0.2 }, space: 'world',
  velocity: [0, y / CL, 0], colorOverLifetime: [], subEmitters: [{ trigger: 'death', emitter: shardIds[i]! }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** One row's shards: a faceted chip each (a star mask turned in 3D), held in place, then lifted by the row's updraft
 * (y = g t^2 / 2, so it sits still at first and peels off faster and faster), sliding sideways, shrinking out. */
const shard = (i: number, gravity: number, drift: number): Emitter => ({
  id: shardIds[i]!, sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 9,
  lifetime: [0.95 - i * 0.065, 1.05 - i * 0.065], speed: [0, 0.06], size: [0.26, 0.34],
  rotation3d: [[35, 65], [-35, 35], [0, 360]], shape: { type: 'point' }, space: 'world',
  velocity: [drift, 0, 0], gravity, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.5], [0.05, 1.15], [0.1, 1], [0.55, 0.95], [1, 0]],
  render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
});

// Draw order: the shard rows (mesh batch), then motes and crackle on top.
const emitters: Emitter[] = [
  ...ROWS.map(([y], i) => row(i, y)),
  ...ROWS.map(([, g, d], i) => shard(i, g, d)),
  // Mote carriers at the feet, the chest and the head.
  seed('seed_low', 0.4, 6),
  seed('seed_mid', 0.95, 8),
  seed('seed_high', 1.45, 8),
  {
    // Glowing motes: pop out of the body, lift off faster and faster with a little sway, step down the ramp and
    // shrink out over their last ~2 frames; never smaller than a readable dot before that.
    id: 'specks', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 2 }], maxParticles: 60,
    lifetime: [0.4, 0.5], speed: [0.1, 0.35], size: [0.09, 0.12], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.35, 0], gravity: -2.6,
    noise: { strength: 0.5, frequency: 1.8, scrollSpeed: 0.8, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.25, 1], [0.55, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Lightning only: tiny six-ray crackle flashes where a mote breaks off, flickering two bands.
    id: 'crackle', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 30,
    lifetime: [0.12, 0.16], speed: 0, size: [0.22, 0.3], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'death/disintegrate',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'linger', start: 0.15, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'glow_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2], [0.5, 1], [1, 0.3]], range: 3 }],
});
