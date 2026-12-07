// explosion/shrapnel, toon: a small ground blast whose read is the spray, not the fire (damage intensity).
// Anticipation: a hot pinpoint glint swells on the ground for a few frames. Impact (all from the blast point): a small
// star flash over a dark backing star, a thin snapping shock ring, a small three-band fireball (dark outer lobes, tan
// middle, a cream core that is the brightest value and dies first). The spray: fat tapered hot streaks fired hard in a
// wide upward cone, raining down and skipping off the ground, short bright sparks, and dark tumbling metal chunks.
// Hold and linger: a flat ring of brown dust rolls out along the ground, and a few lobed dust puffs rise from the blast
// and outlive everything, each with a darker outline shell behind so it reads on light backgrounds.
// Light-background read: alpha-blended flat bands only, outer bands the darkest.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light; dust pair (light, dark). */
const RAMPS: Record<string, { p: Palette; dust: readonly [string, string] }> = {
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], dust: ['#a89078', '#7a6654'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, dust }: { p: Palette; dust: readonly [string, string] }): Record<string, Gradient> => ({
  glint: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
  ground_dust: bandsAt([[0, dust[0], 1], [0.55, dust[1], 1]]),
  smoke_shell: bandsAt([[0, p[1], 1], [0.6, '#4a3c32', 1]]),
  smoke: bandsAt([[0, p[2], 1], [0.12, dust[0], 1], [0.55, dust[1], 1]]),
  ring_outline: bandsAt([[0, p[0], 1]]),
  ring: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.5, p[1], 1]]),
  fireball: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
  fire_mid: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
  fire_core: bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[0], 0.8]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
  fragments: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
  sparks: bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.65, p[3], 1]]),
  chunks: bandsAt([[0, '#d8ccbc', 1], [0.3, '#a8988a', 1], [0.65, p[1], 1]]),
  chunks_outline: bandsAt([[0, p[0], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
const once = { loop: false, rate: 0, speed: 0 } as const;

/** Flat fan: `n` copies of an emitter, each thrown along its own horizontal direction (a ring flat on the ground). */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });
const baseId = (id: string) => id.replace(/_\d+$/, '');
const DUST_N = 10;
/** Shard paths: launch velocity (x, y, z) and a fixed 3D turn (deg), so each outline shell stays under its shard. */
const SHARDS: [number, number, number, number, number, number][] = [
  [-1.9, 3.1, 0.3, 20, 40, 10], [1.8, 3.4, -0.2, 60, 10, 35], [-1.0, 3.9, -0.5, 35, 70, 5], [1.1, 3.6, 0.6, 10, 25, 60],
];
const T = 0.08; // impact time

// Draw order: batches draw in the order of their first emitter, so dust and smoke are behind, then the shock, the
// small fireball from the outer band in, the flash, and the spray on top.
const emitters: Emitter[] = [
  {
    // Glint: a hot pinpoint swelling on the ground just before the blast.
    id: 'glint', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: T + 0.03, size: 0.55, bursts: [{ time: 0, count: 1 }], rotation: 0,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.7, 0.8], [1, 1.1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  // Ground dust ring: brown puffs rolling flat out along the ground after the shock.
  ...fan({
    id: 'ground_dust', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: [0.8, 0.95], speed: [0, 0.15], size: [0.42, 0.52], bursts: [{ time: 0.04, count: 1 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.12, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.65, 0.95], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, DUST_N, 1.9, 0.5),
  {
    // Smoke tail outline shell: darker, slightly larger copy behind each dust puff.
    id: 'smoke_shell', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [1.25, 1.35], speed: [0.2, 0.35], size: [0.78, 0.9], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.55, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.1, 0], [0.3, 0.85], [0.7, 1.02], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Smoke tail: lobed dust puffs hidden in the fireball, then rising and hanging; the last layer to go, shrinking out.
    id: 'smoke', phase: 'impact', anchor: 'target', ...once, maxParticles: 6,
    lifetime: [1.25, 1.35], speed: [0.2, 0.35], size: [0.7, 0.8], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.55, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.1, 0], [0.3, 0.85], [0.7, 1.02], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Shock ring, dark outline band behind: snaps out fast.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.5, size: 2.0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.14, 0.8], [0.45, 1.05], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.5, size: 1.88, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.14, 0.8], [0.45, 1.05], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // Shards: big jagged metal pieces flung clear of the smoke on fixed paths, each over its own dark outline shell (a
  // larger copy on the same path), light at first and darkening as they cool; drawn behind the fireball so the core
  // stays the brightest value.
  ...SHARDS.flatMap(([vx, vy, vz, rx, ry, rz], i) => (['chunks_outline', 'chunks'] as const).map((id): Emitter => ({
    id: `${id}_${i}`, phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.0 + (i % 3) * 0.05, size: id === 'chunks' ? 0.4 : 0.56, bursts: [{ time: 0, count: 1 }],
    rotation3d: [rx, ry, rz], shape: { type: 'point' }, space: 'world', velocity: [vx, vy, vz], gravity: 6,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.08, 1.1], [0.2, 1], [0.8, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none', ...(id === 'chunks' ? {} : { order: -1 }) },
  }))),
  {
    // Fireball, outer band: a small lobed ball (little fire), popping past full size and shrinking out.
    id: 'fireball', phase: 'impact', anchor: 'target', ...once, maxParticles: 7,
    lifetime: [0.36, 0.44], speed: [0.4, 0.7], size: [0.6, 0.72], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 0.95], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'fire_mid', phase: 'impact', anchor: 'target', ...once, maxParticles: 5,
    lifetime: [0.26, 0.32], speed: [0.4, 0.6], size: [0.5, 0.6], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.4, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.5, 0.9], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: cream lobes, the brightest value, the first fire band to die.
    id: 'fire_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 3,
    lifetime: [0.16, 0.2], speed: [0.1, 0.25], size: [0.42, 0.5], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a small star over a darker backing star.
    id: 'flash_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 1.5, bursts: [{ time: 0, count: 1 }], rotation: 20,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 1.25, bursts: [{ time: 0, count: 1 }], rotation: 20,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Fragments: the hard spray. Fat tapered hot streaks fired fast in a wide cone, raining down and skipping.
    id: 'fragments', phase: 'impact', anchor: 'target', ...once, maxParticles: 30,
    lifetime: [0.85, 1.0], speed: [2.5, 3.5], size: [0.2, 0.24], bursts: [{ time: 0, count: 26 }],
    shape: { type: 'cone', angle: 68, radius: 0.12 }, space: 'world', gravity: 6,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks: short bright metal sparks, faster and shorter-lived than the fragments.
    id: 'sparks', phase: 'impact', anchor: 'target', ...once, maxParticles: 14,
    lifetime: [0.22, 0.32], speed: [3.6, 5.0], size: [0.11, 0.13], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'cone', angle: 75, radius: 0.1 }, space: 'world', gravity: 4,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'explosion/shrapnel',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.24 },
    { name: 'hold', start: 0.24, end: 0.45 },
    { name: 'linger', start: 0.45, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 24, seconds: 0.14 }] },
});
