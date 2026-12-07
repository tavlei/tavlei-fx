// death/disintegrate, toon (basic): a unit cracks into hard shards that lift off and shrink away, leaving almost nothing.
// Unlike death/ash (a capsule burnt through by noise holes), the body here breaks into angular chips. Frame one is a
// solid stand-in body (a hard capsule and a head disc, each a dark outline shell, a pale rim band and a bright element
// body) that pops and flashes; then it cracks: hidden carriers place seven rows of angular shards (triangle and quad
// masks from tools/textures/shard_masks.py, each three aligned bands: dark outline, pale rim, element body) over the
// body's shape. The rows peel away head first: each row lifts on its own updraft and slides sideways (alternate rows
// left and right, so the rows shear apart while the body shape still reads), and every shard shrinks out whole.
// Glowing motes rise from where the body was, stepping down the ramp and shrinking out. Lightning adds tiny crackle
// flashes. Nothing stays. The stand-in is part of the preview: in a game it plays over (or instead of) the unit's mesh.
// Basic tier: small, muted ramps (each ramp mixed toward its grey). Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { carry } from '../../../spec/src/bands';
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
const BANDS = ['out', 'rim', 'body'] as const;
type Band = (typeof BANDS)[number];
/** Shard rows, feet to head: [height, count, mask, rotation, updraft (negative gravity), sideways drift, life]. The head
 * row lives shortest, so the body peels away from the head down. */
const ROWS: [y: number, n: number, mask: 'a' | 'b' | 'c', rot: number, g: number, drift: number, life: number][] = [
  [0.2, 3, 'a', 10, -1.8, 0.22, 1.22],
  [0.42, 4, 'b', 140, -2.3, -0.3, 1.12],
  [0.64, 4, 'c', 250, -2.8, 0.34, 1.04],
  [0.86, 4, 'a', 200, -3.3, -0.36, 0.96],
  [1.08, 4, 'b', 300, -3.8, 0.38, 0.9],
  [1.3, 4, 'c', 60, -4.3, -0.34, 0.84],
  [1.52, 3, 'a', 110, -4.8, 0.28, 0.78],
];
const rowIds = ROWS.map((_, i) => `row_${i}`);
const shardId = (i: number, b: Band) => `shard_${i}_${b}`;
const BODY = ['body_out', 'body_rim', 'body_core', 'head_out', 'head_rim', 'head_core'] as const;

const look = (el: 'fire' | 'lightning'): Record<string, Gradient> => {
  const { p } = RAMPS[el];
  const g: Record<string, Gradient> = {
    specks: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.3, p[2], 1], [0.6, p[1], 1]]),
    crackle: el === 'lightning' ? bandsAt([[0, p[4], 1], [0.3, p[2], 1], [0.6, p[3], 1]]) : HIDDEN,
    // Stand-in: dark shell, pale rim, bright body that flashes one band lighter just before it cracks.
    body_out: bandsAt([[0, p[0], 1]]), body_rim: bandsAt([[0, p[4], 1]]), body_core: bandsAt([[0, p[2], 1], [0.6, p[3], 1]]),
    head_out: bandsAt([[0, p[0], 1]]), head_rim: bandsAt([[0, p[4], 1]]), head_core: bandsAt([[0, p[2], 1], [0.6, p[3], 1]]),
    head_carrier: HIDDEN,
  };
  // Shards: dark outline, a pale rim (near-white, then the light band), an element body (flash light, then mid).
  ROWS.forEach((_, i) => {
    g[shardId(i, 'out')] = bandsAt([[0, p[0], 1]]);
    g[shardId(i, 'rim')] = bandsAt([[0, p[4], 1], [0.55, p[3], 1]]);
    g[shardId(i, 'body')] = bandsAt([[0, p[3], 1], [0.1, p[2], 1]]);
  });
  for (const id of [...SEEDS, ...rowIds]) g[id] = HIDDEN;
  return g;
};
const ELEMENTS = { fire: look('fire'), lightning: look('lightning') };
const BASE = ELEMENTS.fire;

const CL = 0.05; // carrier life: it moves two steps before it fires its death sub emitters
const CRACK = 0.09; // when the row carriers leave: the shards appear ~0.13 s in, as the stand-in goes
const BODY_LIFE = 0.15;
/** Hidden carriers that pop motes out of the body at height `y` (± the sphere radius) while it breaks up. */
const seed = (id: string, y: number, rate: number): Emitter => ({
  id, phase: 'linger', anchor: 'source', loop: true, rate, bursts: [], maxParticles: 8,
  lifetime: CL, speed: 0, size: 0.01, shape: { type: 'sphere', radius: 0.24 }, space: 'world',
  velocity: carry([0, y, 0], CL), colorOverLifetime: [],
  subEmitters: [{ trigger: 'death', emitter: 'specks' }, { trigger: 'death', emitter: 'crackle' }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** Hidden carriers placing one row of shards at height `y`, spread over the body's width. */
const row = (i: number, y: number, n: number): Emitter => ({
  id: rowIds[i]!, phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: CRACK, count: n }], maxParticles: n,
  lifetime: CL, speed: 0, size: 0.01, shape: { type: 'sphere', radius: i === ROWS.length - 1 ? 0.12 : 0.23 }, space: 'world',
  velocity: carry([0, y, 0], CL), colorOverLifetime: [], subEmitters: BANDS.map((b) => ({ trigger: 'death' as const, emitter: shardId(i, b) })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** One band of one row's shards. All three bands share size, rotation, life, drift and updraft (no random ranges), so
 * they stay aligned: held in place, then lifted (y = g t^2 / 2, slow at first), sliding sideways, shrinking out whole. */
const shard = (i: number, b: Band): Emitter => {
  const [, n, m, rot, g, drift, life] = ROWS[i]!;
  return {
    id: shardId(i, b), sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: n,
    lifetime: life, speed: 0, size: i === ROWS.length - 1 ? 0.32 : 0.37, rotation: rot, shape: { type: 'point' }, space: 'world',
    velocity: [drift, 0, 0], gravity: g, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.05, 1.1], [0.12, 1], [0.45, 1], [1, 0]],
    render: { mode: 'billboard', texture: { file: `textures/toon/shard_${m}_${b}.png` }, blend: 'alpha', intensity: 1 },
  };
};
/** The stand-in body: a disc stretched up from the feet (length = size + speed x stretch), three bands. */
const POP: [number, number][] = [[0, 0.85], [0.2, 1.07], [0.4, 1], [1, 1]];
const torso = (id: string, size: number): Emitter => ({
  id, phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
  lifetime: BODY_LIFE, speed: 0, size, velocity: [0, -0.01, 0], shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [], sizeOverLifetime: POP,
  render: { mode: 'stretched', stretch: 92, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
});
const head = (id: string, size: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
  lifetime: BODY_LIFE - 0.033, speed: 0, size, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  sizeOverLifetime: POP,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
});

// Draw order: the shard rows (bands per mask), then the stand-in (order 1, over the shards while it cracks), then motes.
const emitters: Emitter[] = [
  ...ROWS.map(([y, n], i) => row(i, y, n)),
  ...ROWS.flatMap((_, i) => BANDS.map((b) => shard(i, b))),
  // Mote carriers at the feet, the chest and the head.
  seed('seed_low', 0.4, 6),
  seed('seed_mid', 0.95, 8),
  seed('seed_high', 1.45, 8),
  {
    id: 'head_carrier', phase: 'impact', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.034, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world', velocity: carry([0, 1.44, 0], 0.034),
    colorOverLifetime: [], subEmitters: (['head_out', 'head_rim', 'head_core'] as const).map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  torso('body_out', 0.62), torso('body_rim', 0.55), torso('body_core', 0.45),
  head('head_out', 0.5), head('head_rim', 0.43), head('head_core', 0.34),
  {
    // Glowing motes: pop out of the body, lift off faster and faster with a little sway, step down the ramp and
    // shrink out over their last ~2 frames; never smaller than a readable dot before that.
    id: 'specks', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 2 }], maxParticles: 60,
    lifetime: [0.4, 0.5], speed: [0.1, 0.35], size: [0.09, 0.12], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.35, 0], gravity: -2.6,
    noise: { strength: 0.5, frequency: 1.8, scrollSpeed: 0.8, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.25, 1], [0.55, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Lightning only: tiny six-ray crackle flashes where a mote breaks off, flickering two bands.
    id: 'crackle', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 30,
    lifetime: [0.12, 0.16], speed: 0, size: [0.22, 0.3], rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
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
