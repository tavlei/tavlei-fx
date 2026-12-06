// explosion/mine, toon: a buried mine goes off under the target (damage intensity). Anticipation: the ground bulges (a
// dark dirt mound swells and squashes) while a few pebbles hop. Impact: a short, low flash star at the ground (two
// frames), a small fire kick at the base that dies fast, and a tall narrow column of dirt jets straight up: dark outer
// lobes, mid dirt lobes inside and pale dust lobes at the core, with tapered dirt spikes at the crown and stones thrown
// high. Hold: the column tops out and stalls; stones and clods fall back and bounce. Linger and dissipation: a low dust
// skirt rolls out along the ground and a hanging dust cloud at the column's middle outlives everything. Fire keeps the
// column scorched dark brown with ember sparks and a hotter base flash; earth is all earth ramp (no orange).
// Light-background read: alpha-blended flat bands, outer bands the darkest; the only additive layer is a low glow on
// the flash. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; dirt: readonly [string, string, string]; dust: readonly [string, string, string]; spark: readonly [string, string, string] };
/** taxonomy/element.yaml ramps, dark to light; dirt (dark, mid, light), dust (light, dark) and spark bands per element. */
const RAMPS: Record<string, Look> = {
  fire: {
    p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
    dirt: ['#5a3c32', '#86604e', '#b48c72'], dust: ['#9a8478', '#76625a', '#5e4c46'], spark: ['#fff2c8', '#ffb23a', '#ee5a14'],
  },
  earth: {
    p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
    dirt: ['#4e361c', '#8a6432', '#b0803c'], dust: ['#c4a876', '#9a7c50', '#7a5e3a'], spark: ['#b0803c', '#8a6432', '#6b4a26'],
  },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, dirt, dust, spark }: Look): Record<string, Gradient> => ({
  mound: bandsAt([[0, dirt[0], 1], [0.5, dirt[1], 1]]),
  pebbles: bandsAt([[0, dirt[1], 1]]),
  skirt: bandsAt([[0, dust[0], 1], [0.5, dust[1], 1], [0.85, dust[1], 0.6]]),
  haze: bandsAt([[0, dust[0], 0.95], [0.55, dust[1], 0.9], [0.88, dust[1], 0.5]]),
  glow: [{ t: 0, color: p[3], a: 0.25 }, { t: 1, color: p[2], a: 0 }],
  base_fire_back: bandsAt([[0, p[2], 1], [0.35, p[1], 1]]),
  base_fire: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1], [0.82, p[1], 1]]),
  column_back: bandsAt([[0, dirt[0], 1], [0.85, dirt[0], 0.7]]),
  column: bandsAt([[0, dirt[2], 1], [0.65, dirt[1], 1], [0.85, dirt[1], 0.7]]),
  column_core: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.38, p[2], 1], [0.68, dirt[2], 1]]),
  spikes: bandsAt([[0, dirt[2], 1], [0.4, dirt[1], 1], [0.75, dirt[0], 1]]),
  stones: bandsAt([[0, dirt[1], 1], [0.85, dirt[0], 1]]),
  chunks: bandsAt([[0, dirt[0], 1]]),
  sparks: bandsAt([[0, spark[0], 1], [0.3, spark[1], 1], [0.65, spark[2], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const T = 0.12; // impact time

/** Flat fan: `n` copies of an emitter, each thrown along its own horizontal direction (FXIR shapes spread in the
 * camera plane; a skirt flat on the ground needs a velocity per direction). Copies keep the base id's gradient. */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });
const baseId = (id: string) => id.replace(/_\d+$/, '');

/** Column: lobes thrown straight up at stepped speeds stand stacked from the ground to `JET`^2 / 2G and stall there. */
const JET = 6.2;
const G = 9;
const LEVELS = [1.2, 2.0, 2.8, 3.6, 4.3, 5.0, 5.6, JET];
/** Copies of an emitter, one per upward speed; each lives until a little after its apex (`tail` s). */
const stack = (e: Emitter, vs: number[], base: number, k: number): Emitter[] =>
  vs.map((v, i) => ({ ...e, id: `${e.id}_${i}`, velocity: [0, v, 0] as [number, number, number], lifetime: [base + k * (v / G), base + k * (v / G) + 0.08] as [number, number] }));
/** Column lobes that come down settle on the ground (no bounce), so the column slumps into a heap instead of sinking. */
const settle = { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 } as const;

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter, so the order below is: haze and skirt behind, the column from the dark outer lobes in, flash on top.
const emitters: Emitter[] = [
  {
    // Hanging dust: lobes born inside the column (hidden), swelling out of its middle as it falls; the last to go.
    id: 'haze', phase: 'impact', anchor: 'target', ...once, maxParticles: 8,
    lifetime: [1.05, 1.25], speed: [0.2, 0.4], size: [0.6, 0.8], bursts: [{ time: 0.1, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.6, 0], gravity: 1.6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.2, 0], [0.38, 0.85], [0.75, 1.05], [1, 0.35]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Dust skirt: low lobed puffs rolling out flat along the ground in every direction.
  ...fan({
    id: 'skirt', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [0.75, 0.9], speed: [0, 0.2], size: [0.3, 0.4], bursts: [{ time: 0.02, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, 8, 1.6, 0.5),
  {
    // Anticipation: the ground bulges, a dark mound that swells, squashes and is swallowed by the column.
    id: 'mound', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: T + 0.04, size: 0.7, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.5, 0.7], [0.75, 0.6], [0.9, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Column, outer band: big dark dirt lobes thrown straight up in one burst at stepped speeds, so they stand stacked
  // from the ground to the top at once, stall and fall back (the column slumps from the top down).
  ...stack({
    id: 'column_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 3,
    lifetime: 0, size: [0.62, 0.7], bursts: [{ time: 0, count: 3 }], rotation: [0, 360], speed: [0, 0.4],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: G, collision: settle, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.08, 1.1], [0.55, 1.2], [0.82, 1.0], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, LEVELS, 0.72, 0.5),
  // Column, mid band: smaller dirt lobes inside the outer ones.
  ...stack({
    id: 'column', phase: 'impact', anchor: 'target', ...once, maxParticles: 3,
    lifetime: 0, size: [0.54, 0.62], bursts: [{ time: 0, count: 3 }], rotation: [0, 360], speed: [0, 0.45],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', gravity: G, collision: settle, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.08, 1.1], [0.55, 1.2], [0.82, 1.0], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, LEVELS, 0.7, 0.5),
  // Column core: pale, flash-lit lobes up the lower middle; the first band to cool and die.
  ...stack({
    id: 'column_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: 0, size: [0.34, 0.4], bursts: [{ time: 0, count: 2 }], rotation: [0, 360], speed: [0, 0.25],
    shape: { type: 'point' }, space: 'world', gravity: G, collision: settle, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.6, 0.95], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, LEVELS.slice(0, 5), 0.55, 0.3),
  {
    // Little fire, outer band: dark-red lobes behind the hot ones, a little bigger.
    id: 'base_fire_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [0.48, 0.56], speed: [0.5, 0.8], size: [0.68, 0.8], bursts: [{ time: 0.02, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.1, 1.2], [0.6, 1.0], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Little fire: a few hot lobes kicked at the base, gone in a few frames.
    id: 'base_fire', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [0.44, 0.52], speed: [0.5, 0.8], size: [0.54, 0.66], bursts: [{ time: 0.02, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.1, 1.2], [0.6, 1.0], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Crown spikes: tapered dirt streaks shot up past the column top, stretched by speed, falling back.
    id: 'spikes', phase: 'impact', anchor: 'target', ...once, maxParticles: 10,
    lifetime: [0.6, 0.75], speed: [0.8, 1.6], size: [0.14, 0.19], bursts: [{ time: 0.01, count: 8 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, JET + 0.8, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.6 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Stones: chunky shards thrown high and out, tumbling, falling back and bouncing.
    id: 'stones', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [1.0, 1.2], speed: [1.2, 2.2], size: [0.13, 0.2], bursts: [{ time: 0.01, count: 10 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, JET - 0.6, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Dirt chunks: a few big dark clods thrown up and out of the column, arcing and falling back to the ground.
    id: 'chunks', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [0.95, 1.1], speed: [2.2, 3.0], size: [0.22, 0.3], bursts: [{ time: 0.07, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, JET - 1.2, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.1, 1], [0.85, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks (fire: embers; earth: grit): a short spray low at the base.
    id: 'sparks', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.3, 0.45], speed: [2.5, 3.8], size: [0.05, 0.07], bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 2.2, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Anticipation pebbles: a few small stones hop off the bulge.
    id: 'pebbles', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 5,
    lifetime: [0.25, 0.32], speed: [0.6, 1.0], size: [0.07, 0.1], bursts: [{ time: 0.02, count: 4 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.6, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Low glow on the flash: additive, small.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.2, size: 1.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Flash: a short six-ray star at the ground over a darker backing star; two frames.
    id: 'flash_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.09, size: 1.5, bursts: [{ time: 0, count: 1 }], rotation: 0,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.09, size: 1.25, bursts: [{ time: 0, count: 1 }], rotation: 0,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'explosion/mine',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.6 },
    { name: 'linger', start: 0.6, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 26, seconds: 0.18 }] },
});
