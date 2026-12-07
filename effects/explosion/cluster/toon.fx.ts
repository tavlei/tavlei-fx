// explosion/cluster, toon: a cluster charge throws a scatter of small bomblets that pop one after another across an
// area (damage intensity). Anticipation: a small kick star and a puff of smoke at the centre as six dark bomblets
// (each with a hot dot) arc out over the ground. Impact: each bomblet pops where it lands, in turn, about 0.08 s apart:
// a six-ray flash star over a dark backing star, a small fat shock ring, and a little lobed fireball in three flat
// bands (dark-red outer lobes, orange middle, a cream core that dies first) that pops past full size; hot sparks and
// dark chunks flick out and fall. Hold and linger: under every pop a lobed scorch blot stays on the ground; each pop
// leaves a few lobed smoke puffs (a darker outline shell behind a lighter body) that swell, drift up and outlive
// everything, collapsing (size to 0) at the end; the scorches fade in steps and shrink. Physical swaps the fire ramp for
// the physical one (dust and metal) and the smoke for brown dust.
// Each bomblet is a ballistic particle thrown from the target to its spot; its pop layers are death sub emitters, so
// each pop sits where its bomblet landed. Elevated rig view, so the scatter reads as an area.
// Light-background read: alpha-blended flat bands, outer bands the darkest. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element. */
const RAMPS: Record<string, { p: Palette; smoke: readonly [string, string] }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#86747c', '#64545c'] },
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#9a8470', '#6e5c4c'] },
};
const GROUND = '#3a3a40';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Mixes two colours, `k` of the way from `a` to `b` (sRGB). */
function mix(a: string, b: string, k: number): string {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Bomblets: landing spots (m, around the target) and flight times (s from the start); each pops on landing. */
const BOMBLETS = [
  { x: -1.35, z: 0.35, t: 0.3 },
  { x: 0.95, z: -0.6, t: 0.38 },
  { x: -0.25, z: 0.8, t: 0.46 },
  { x: 1.5, z: 0.45, t: 0.54 },
  { x: -0.8, z: -0.75, t: 0.62 },
  { x: 0.3, z: 0.1, t: 0.7 },
];
const N = BOMBLETS.length;
const G = 16;

const look = ({ p, smoke }: { p: Palette; smoke: readonly [string, string] }): Record<string, Gradient> => {
  const outline = mix(smoke[1], p[0], 0.45);
  const scar = mix(p[0], GROUND, 0.35);
  return {
    kick_puff: bandsAt([[0, smoke[0], 1], [0.5, smoke[1], 1]]),
    kick_back: bandsAt([[0, p[1], 1]]),
    kick: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    bomb_back: bandsAt([[0, p[0], 1]]),
    bomb: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
    scorch: bandsAt([[0, scar, 0.9], [0.55, scar, 0.65], [0.8, scar, 0.35]]),
    smoke_back: bandsAt([[0, p[1], 1], [0.2, outline, 1]]),
    smoke: bandsAt([[0, p[2], 1], [0.2, smoke[0], 1], [0.6, smoke[1], 1]]),
    ring_outline: bandsAt([[0, p[0], 1], [0.4, p[0], 0.6]]),
    ring: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    fireball: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
    fire_mid: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
    fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    chunks: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
    flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const baseId = (id: string) => id.replace(/_\d+$/, '');

const POP = ['scorch', 'smoke_back', 'smoke', 'ring_outline', 'ring', 'fireball', 'fire_mid', 'fire_core', 'chunks', 'sparks', 'flash_back', 'flash']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));
/** Smoke lobes: hidden inside the fireball at first, swell, hold, then collapse to nothing (opaque throughout). */
const SMOKE_SIZE: [number, number][] = [[0, 0], [0.08, 0], [0.22, 0.9], [0.6, 1.05], [0.85, 0.6], [1, 0]];
const FIRE_SIZE: [number, number][] = [[0, 0.3], [0.15, 1.2], [0.45, 1], [1, 0.1]];
const smokeMotion = {
  sub: true, anchor: 'target', ...once, maxParticles: 4 * N, bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.45, 0], speed: [0.15, 0.3], colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
} as const;
const flashSize: [number, number][] = [[0, 0.5], [0.3, 1.15], [1, 0.3]];

// Draw order: the scorch on the ground below everything (order -1); then bomblets, smoke (outline shell first), the
// shock ring, the fireball from the outer band in, chunks and sparks, and the flash star on top.
const emitters: Emitter[] = [
  {
    // Scorch: a lobed dark blot on the ground under each pop; pops in, holds, fades in steps and shrinks.
    id: 'scorch', sub: true, anchor: 'target', ...once, maxParticles: N, lifetime: [1.4, 1.5], size: [0.95, 1.1],
    bursts: [{ time: 0, count: 1 }], rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.06, 1.1], [0.14, 1], [0.8, 1], [1, 0]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Kick: the cluster opens at the centre with a small star and a puff, throwing the bomblets out.
    id: 'kick_puff', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 4, lifetime: [0.45, 0.55],
    speed: [0.3, 0.5], size: [0.42, 0.5], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.65, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'kick_back', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.12, size: 0.95,
    bursts: [{ time: 0, count: 1 }], rotation: 20, shape: { type: 'point' }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: [], sizeOverLifetime: flashSize,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'kick', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.12, size: 0.78,
    bursts: [{ time: 0, count: 1 }], rotation: 20, shape: { type: 'point' }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: [], sizeOverLifetime: flashSize,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  // Bomblets: a dark round body with a hot dot, arcing from the centre to its spot; the dot's death fires the pop.
  ...BOMBLETS.flatMap(({ x, z, t }, i) => {
    const flight = {
      phase: 'anticipation' as const, anchor: 'target' as const, ...once, maxParticles: 1, lifetime: t,
      bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' as const }, space: 'world' as const, gravity: G,
      velocity: [x / t, (G * t) / 2, z / t] as [number, number, number], colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.4], [0.15, 1], [1, 1]] as [number, number][],
    };
    return [
      { id: `bomb_back_${i}`, ...flight, size: 0.24, render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 } },
      { id: `bomb_${i}`, ...flight, size: 0.11, subEmitters: POP, render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 } },
    ];
  }),
  // Smoke: a few lobed puffs per pop, a darker outline shell behind a lighter body; the last layer to go.
  { id: 'smoke_back', ...smokeMotion, lifetime: [1.15, 1.3], size: [0.74, 0.84], sizeOverLifetime: SMOKE_SIZE },
  { id: 'smoke', ...smokeMotion, lifetime: [1.15, 1.3], size: [0.6, 0.68], sizeOverLifetime: SMOKE_SIZE },
  {
    // Shock: a small fat ring (dark band behind), snapping out over a few frames.
    id: 'ring_outline', sub: true, anchor: 'target', ...once, maxParticles: N, lifetime: 0.22, size: 1.2,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', sub: true, anchor: 'target', ...once, maxParticles: N, lifetime: 0.22, size: 1.12,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Fireball: dark-red outer lobes popping past full size and shrinking, sitting on the ground.
    id: 'fireball', sub: true, anchor: 'target', ...once, maxParticles: 5 * N, lifetime: [0.4, 0.48],
    speed: [0.3, 0.5], size: [0.55, 0.66], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: FIRE_SIZE, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'fire_mid', sub: true, anchor: 'target', ...once, maxParticles: 4 * N, lifetime: [0.3, 0.36],
    speed: [0.3, 0.5], size: [0.46, 0.54], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: FIRE_SIZE, render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Hot core: cream lobes, the brightest value, the first fire band to die.
    id: 'fire_core', sub: true, anchor: 'target', ...once, maxParticles: 3 * N, lifetime: [0.18, 0.22],
    speed: [0.1, 0.25], size: [0.38, 0.44], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Chunks: a few dark casing bits tumbling out and bouncing.
    id: 'chunks', sub: true, anchor: 'target', ...once, maxParticles: 3 * N, lifetime: [0.6, 0.75],
    speed: [1.2, 1.7], size: [0.1, 0.13], bursts: [{ time: 0, count: 3 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.8, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Sparks: short tapered hot streaks flicked up and out, falling.
    id: 'sparks', sub: true, anchor: 'target', ...once, maxParticles: 5 * N, lifetime: [0.35, 0.45],
    speed: [2.0, 2.8], size: [0.09, 0.11], bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.6, 0], gravity: 8, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a six-ray star over a darker backing star, white for a frame or two.
    id: 'flash_back', sub: true, anchor: 'target', ...once, maxParticles: N, lifetime: 0.12, size: 1.3,
    bursts: [{ time: 0, count: 1 }], rotation: [0, 60], shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0],
    colorOverLifetime: [], sizeOverLifetime: flashSize,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'flash', sub: true, anchor: 'target', ...once, maxParticles: N, lifetime: 0.12, size: 1.08,
    bursts: [{ time: 0, count: 1 }], rotation: [0, 60], shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0],
    colorOverLifetime: [], sizeOverLifetime: flashSize,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'explosion/cluster',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.3 },
    { name: 'impact', start: 0.3, end: 0.8 },
    { name: 'hold', start: 0.8, end: 1.1 },
    { name: 'linger', start: 1.1, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  rigView: 'elevated',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 24, seconds: 0.5 }] },
});
