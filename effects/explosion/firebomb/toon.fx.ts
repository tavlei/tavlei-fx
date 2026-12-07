// explosion/firebomb, toon: a fire bottle smashes on the ground (damage intensity). Anticipation: a small wick flame
// licks up and a glint winks. Impact: a six-ray flash over a darker backing star, glass shards (pale tapered slivers)
// tumbling out and skipping, a low lobed fireball in flat bands (dark-red outer lobes, a cream core that dies first)
// and fuel drops splashed out in arcs. Hold and linger: where each drop lands, the fuel catches: a flat lobed burning
// splat on the ground and upright flame licks (tapered point up; dark outline, orange body, cream core) licking up from
// it, two leaning licks per patch one after another, while smoke puffs (darker outline shell) rise from the patches.
// Dissipation: the last licks shrink away and the smoke tail outlives everything, shrinking out.
// Light-background read: alpha-blended flat bands, outer bands the darkest; the only additive layer is a low glow.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element. */
const RAMPS: Record<string, { p: Palette; smoke: readonly [string, string] }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#6e5c58', '#4a3c3a'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Mixes two colours, `k` of the way from `a` to `b` (sRGB). */
function mix(a: string, b: string, k: number): string {
  const c = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}

const look = ({ p, smoke }: (typeof RAMPS)[string]): Record<string, Gradient> => ({
  wick: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  glint: bandsAt([[0, p[4], 1]]),
  smoke_back: bandsAt([[0, p[0], 1], [0.12, mix(smoke[1], p[0], 0.6), 1]]),
  smoke: bandsAt([[0, p[1], 1], [0.12, smoke[0], 1], [0.55, smoke[1], 1]]),
  pool: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]),
  flames_back: bandsAt([[0, p[1], 1], [0.65, p[0], 1]]),
  glow: [{ t: 0, color: p[3], a: 0.25 }, { t: 1, color: p[2], a: 0 }],
  shards: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
  fuel: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  fireball: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
  flames: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]),
  fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  flames_core: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const baseId = (id: string) => id.replace(/_\d+$/, '');
const T = 0.1; // impact time

/** Flame tongues of one burning patch: a new lick every ~0.1 s, thinning out as the patch burns down. */
const PATCH: { time: number; count: number }[] = [
  { time: 0, count: 1 }, { time: 0.08, count: 1 }, { time: 0.17, count: 1 }, { time: 0.27, count: 1 },
  { time: 0.38, count: 1 }, { time: 0.5, count: 1 }, { time: 0.63, count: 1 }, { time: 0.78, count: 1 },
];
const DROPS = 10;
/** Lick life (s) and rise speed: shared by the three bands so they stay nested. */
const LICK = 0.34;
/** A flame lick: the streak mask turned upright (round head at the ground, the tapered point up), rising a little,
 * popping tall and shrinking out. Three nested bands share every number but size: dark outline, body, cream core. */
const tongue = (id: string, size: number, order: number, lean = 0, delay = 0): Emitter => ({
  id, sub: true, anchor: 'target', ...once, maxParticles: 12,
  lifetime: LICK, size, bursts: PATCH.map((b) => ({ ...b, time: b.time + delay })), rotation: 270 + lean,
  shape: { type: 'point' }, space: 'world', velocity: [0, 0.55, 0], gravity: 0.55 / LICK, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.35], [0.2, 1.1], [0.55, 0.9], [1, 0]],
  render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
});
/** Smoke over each patch: fixed numbers (no ranges) so the outline shell and the body stay concentric. */
const smokePuff = (id: string, size: number, order: number): Emitter => ({
  id, sub: true, anchor: 'target', ...once, maxParticles: 30,
  lifetime: 1.05, size, bursts: [{ time: 0.3, count: 1 }, { time: 0.65, count: 1 }],
  rotation: 30, shape: { type: 'point' }, space: 'world', velocity: [0, 0.95, 0],
  colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.2], [0.2, 0.9], [0.7, 1.1], [1, 0]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  // Smoke tail: lobed puffs rising from each burning patch over a darker outline shell; the last layer to go.
  smokePuff('smoke_back', 0.56, -3),
  smokePuff('smoke', 0.47, -2),
  {
    // Burning pool: a flat lobed splat lying on the ground where each drop lands, under its flames; shrinks out.
    id: 'pool', sub: true, anchor: 'target', ...once, maxParticles: DROPS, lifetime: 1.1, size: 0.75,
    bursts: [{ time: 0, count: 1 }], rotation3d: [[90, 90], [0, 0], [0, 360]], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.75, 1], [1, 0]],
    render: {
      mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'puff', blend: 'alpha', intensity: 1, cull: 'none', order: -1,
    },
  },
  {
    // Anticipation: a wick flame licking up, then the bottle meets the ground.
    id: 'wick', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: T + 0.03, size: 0.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.2]],
    render: { mode: 'stretched', stretch: 0.25, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'glint', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: T + 0.03, size: 0.3, bursts: [{ time: 0, count: 1 }], rotation: 10,
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.5, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow over the burst: additive, smaller than the fireball.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.35, size: 1.6, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Fuel splash: drops flung out in low arcs; each one catches where it lands (death fires its burning patch).
    id: 'fuel', phase: 'impact', anchor: 'target', ...once, maxParticles: DROPS,
    lifetime: 1.2, speed: [1.8, 2.6], size: [0.1, 0.13], bursts: [{ time: 0, count: DROPS }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 1.5, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.8]],
    subEmitters: ['smoke_back', 'smoke', 'pool', 'flames_back', 'flames', 'flames_core', 'flames_back_1', 'flames_1', 'flames_core_1']
      .map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Fireball, outer band: low lobed puffs thrown wide, popping past full size, cooling to dark red and shrinking.
    id: 'fireball', phase: 'impact', anchor: 'target', ...once, maxParticles: 9,
    lifetime: [0.45, 0.55], speed: [0.7, 1.1], size: [0.6, 0.72], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.9, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 0.3, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.45, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Ground fire: upright flame licks from each patch, a dark outline band behind the body.
  tongue('flames_back', 0.95, 0, -9),
  tongue('flames', 0.8, 1, -9),
  // A second, smaller lick leaning the other way and half a beat later: each patch is a flickering cluster.
  tongue('flames_back_1', 0.68, 0, 14, 0.05),
  tongue('flames_1', 0.56, 1, 14, 0.05),
  {
    // Hot core of the burst: cream lobes, the brightest value, the first fire band to die.
    id: 'fire_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 4,
    lifetime: [0.2, 0.26], speed: [0.2, 0.4], size: [0.48, 0.56], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [1, 0.1]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  tongue('flames_core', 0.48, 2, -9),
  tongue('flames_core_1', 0.32, 2, 14, 0.05),
  {
    // Glass shards: pale tapered slivers tumbling out and skipping off the ground.
    id: 'shards', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.6, 0.8], speed: [1.6, 2.6], size: [0.15, 0.2], bursts: [{ time: 0, count: 10 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 1.6, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'streak', blend: 'alpha', intensity: 1, cull: 'none', order: 1 },
  },
  {
    // Flash: a six-ray star over a darker backing star, white for one or two frames only.
    id: 'flash_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.13, size: 1.5, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.13, size: 1.2, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'explosion/firebomb',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.35 },
    { name: 'hold', start: 0.35, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.4 },
    { name: 'dissipation', start: 1.4, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 22, seconds: 0.14 }] },
});
