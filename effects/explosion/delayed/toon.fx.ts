// explosion/delayed, toon: a charge sits on the ground, blinks faster and faster, then blows (damage intensity).
// Telegraph: a dark lobed charge (a cluster of puffs inside a darker outline shell) pops in; its light blinks in
// successive short pops at shrinking intervals, each blink a bigger lobed light (dark outline lobes, bright body, cream
// core; no rings) and a couple of crackle sparks; the charge swells just before it goes. Impact: a six-ray flash star
// over a dark backing star, a fat shock ring, a round fireball in three flat bands inside a darkest outline shell (mid
// band, a cream core that dies first) popping past full size, sharp arcs/licks flung out and dark chunks tumbling and
// bouncing. Hold, linger and dissipation: lobed smoke puffs (a darker outline shell behind a lighter body) swell out of
// the fireball, rise and outlive everything, collapsing (size to 0) at the end. Lightning swaps the fire ramp for the lightning one:
// the blinks go blue-white, the licks become crackling arcs and the smoke a cool slate.
// The charge layers are death sub emitters of a short unseen hop (FXIR has no emitter offset), so the charge stands a
// little above the ground; their burst times count from the hop's death. The blast fires from a second hop at the
// impact phase start. Light-background read: alpha-blended flat bands, outer bands the darkest; the only additive layer
// is a faint glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; smoke: readonly [string, string]; casing: string };
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) and the charge casing per element. */
const RAMPS: Record<string, Look> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#86747c', '#64545c'], casing: '#2c2426' },
  lightning: { p: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'], smoke: ['#7c7a96', '#56546e'], casing: '#221e3a' },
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
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Blast time (s): the telegraph runs from 0 to here. */
const BLAST = 0.8;
/** The unseen hops: lift the charge and the blast to H above the ground. */
const H = 0.42;
const HOP = 0.05;
const HOP_V = carry([0, H, 0], HOP);
/** Seconds from the hop's death (≈ HOP) to the blast. */
const LEFT = BLAST - HOP;
/** Blinks: times from the hop's death, at shrinking intervals; sizes grow toward the blast. */
const BLINKS = [
  { t: 0.02, s: 1.35 * 0.42 },
  { t: 0.24, s: 1.35 * 0.48 },
  { t: 0.42, s: 1.35 * 0.54 },
  { t: 0.55, s: 1.35 * 0.6 },
  { t: 0.63, s: 1.35 * 0.66 },
  { t: 0.69, s: 1.35 * 0.72 },
  { t: 0.73, s: 1.35 * 0.78 },
];
const BLINK_LIFE = 0.1;

const look = ({ p, smoke, casing }: Look): Record<string, Gradient> => {
  const outline = mix(smoke[1], p[0], 0.45);
  return {
    hop: bandsAt([[0, p[0], 0]]),
    case_back: bandsAt([[0, p[0], 1], [0.9, p[1], 1]]),
    case: bandsAt([[0, casing, 1], [0.9, mix(casing, p[1], 0.5), 1]]),
    blink_back: bandsAt([[0, p[0], 1]]),
    blink: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
    blink_core: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    crackle: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    smoke_back: bandsAt([[0, p[1], 1], [0.15, outline, 1]]),
    smoke: bandsAt([[0, p[2], 1], [0.15, smoke[0], 1], [0.6, smoke[1], 1]]),
    ring_outline: bandsAt([[0, p[0], 1], [0.35, p[0], 0.6], [0.65, p[0], 0.3]]),
    ring: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.65, p[1], 0.75]]),
    glow: [{ t: 0, color: p[3], a: 0.04 }, { t: 1, color: p[2], a: 0 }],
    fire_outline: bandsAt([[0, p[0], 1]]),
    fireball: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
    fire_mid: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
    fire_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    chunks: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
    arcs: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
    flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const baseId = (id: string) => id.replace(/_\d+$/, '');
const disc = { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } as const;
const puff = { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 } as const;

/** A blink: pops in past full size and shrinks out (never cut off). */
const BLINK_SIZE: [number, number][] = [[0, 0.55], [0.25, 1.25], [0.5, 1], [1, 0]];
const blinkAt = (k: number) => [{ time: BLINKS[k]!.t, count: 3 }];
/** One copy of a blink layer per blink, each at its own time and size. */
const blinks = (id: string, scale: number, extra: Partial<Emitter> = {}): Emitter[] =>
  BLINKS.map(({ s }, k) => ({
    id: `${id}_${k}`, sub: true, anchor: 'target', ...once, maxParticles: 3, lifetime: BLINK_LIFE, size: s * scale * 0.8,
    bursts: blinkAt(k), rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 + s * 0.04 }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: BLINK_SIZE, render: puff, ...extra,
  }) as Emitter);

const smokeMotion = {
  sub: true, anchor: 'target', ...once, maxParticles: 8, bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.4, 0], speed: [0.3, 0.5], colorOverLifetime: [],
  render: puff,
} as const;
const SMOKE_SIZE: [number, number][] = [[0, 0], [0.1, 0], [0.28, 0.9], [0.65, 1.05], [0.88, 0.55], [1, 0]];
const FIRE_SIZE: [number, number][] = [[0, 0.3], [0.12, 1.15], [0.45, 1], [1, 0.1]];
const RING_SIZE: [number, number][] = [[0, 0.25], [0.25, 0.8], [1, 1.1]];
const FLASH_SIZE: [number, number][] = [[0, 0.6], [0.25, 1.15], [1, 0.3]];

const BLINK_IDS = ['blink_back', 'blink', 'blink_core', 'crackle'];
const CHARGE = ['case_back', 'case', ...BLINK_IDS.flatMap((id) => BLINKS.map((_, k) => `${id}_${k}`))];
const BLAST_IDS = ['smoke_back', 'smoke', 'ring_outline', 'ring', 'glow', 'fire_outline', 'fireball', 'fire_mid', 'fire_core', 'chunks', 'arcs', 'flash_back', 'flash'];
const subs = (ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const hop = (id: string, phase: 'telegraph' | 'impact', fire: string[]): Emitter => ({
  id, phase, anchor: 'target', ...once, maxParticles: 1, lifetime: HOP, size: 0.01, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: HOP_V, colorOverLifetime: [], subEmitters: subs(fire), render: disc,
});

// Draw order: the charge (casing, then each blink from its ring and dark backing in), then the blast: smoke (outline
// shell first) behind, the shock ring, the fireball from the outer band in, chunks and arcs, the flash star on top.
const emitters: Emitter[] = [
  hop('hop_0', 'telegraph', CHARGE),
  hop('hop_1', 'impact', BLAST_IDS),
  {
    // Charge casing: a dark lobed body (three puffs) inside a darker outline shell; swells just before the blast.
    id: 'case_back', sub: true, anchor: 'target', ...once, maxParticles: 3, lifetime: LEFT, size: 0.7,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', colorOverLifetime: [],
    rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.06, 1.15], [0.12, 1], [0.86, 1], [0.94, 1.25], [1, 0.6]], render: puff,
  },
  {
    id: 'case', sub: true, anchor: 'target', ...once, maxParticles: 3, lifetime: LEFT, size: 0.58,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.07 }, space: 'world', colorOverLifetime: [],
    rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.06, 1.15], [0.12, 1], [0.86, 1], [0.94, 1.25], [1, 0.6]], render: puff,
  },
  // Blinks: lobed light clusters (dark outline lobes, body, cream core) and crackle sparks.
  ...blinks('blink_back', 1.45),
  ...blinks('blink', 1.15),
  ...blinks('blink_core', 0.66),
  ...BLINKS.map(({ t }, k): Emitter => ({
    id: `crackle_${k}`, sub: true, anchor: 'target', ...once, maxParticles: 3, lifetime: [0.1, 0.14],
    speed: [1.6, 2.2], size: [0.14, 0.17], bursts: [{ time: t, count: k < 3 ? 1 : 2 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1 },
  })),
  // Blast. Smoke: lobed puffs hidden in the fireball at first, then swelling out of it and rising; the last to go.
  { id: 'smoke_back', ...smokeMotion, lifetime: [1.25, 1.4], size: [0.92, 1.05], sizeOverLifetime: SMOKE_SIZE },
  { id: 'smoke', ...smokeMotion, lifetime: [1.25, 1.4], size: [0.76, 0.86], sizeOverLifetime: SMOKE_SIZE },
  {
    // Shock ring, outline band behind: fat, snaps out over a few frames.
    id: 'ring_outline', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.24, size: 2.44,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: RING_SIZE, render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.24, size: 2.36,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: RING_SIZE, render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow over the blast: additive, smaller than the fireball.
    id: 'glow', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.3, size: 1.8,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Fireball outline shell: darkest lobes, a little bigger than the fireball, same motion.
    id: 'fire_outline', sub: true, anchor: 'target', ...once, maxParticles: 10, lifetime: [0.5, 0.6],
    speed: [0.45, 0.7], size: [1.0, 1.15], bursts: [{ time: 0, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: FIRE_SIZE, render: puff,
  },
  {
    // Fireball: dark outer lobes thrown out round, popping past full size, cooling and shrinking.
    id: 'fireball', sub: true, anchor: 'target', ...once, maxParticles: 10, lifetime: [0.48, 0.58],
    speed: [0.45, 0.7], size: [0.85, 1.0], bursts: [{ time: 0, count: 8 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: FIRE_SIZE, render: puff,
  },
  {
    id: 'fire_mid', sub: true, anchor: 'target', ...once, maxParticles: 7, lifetime: [0.32, 0.4],
    speed: [0.5, 0.8], size: [0.7, 0.82], bursts: [{ time: 0, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: FIRE_SIZE, render: puff,
  },
  {
    // Hot core: cream lobes, the brightest value, the first fire band to die.
    id: 'fire_core', sub: true, anchor: 'target', ...once, maxParticles: 5, lifetime: [0.2, 0.25],
    speed: [0.2, 0.4], size: [0.58, 0.68], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [1, 0.1]], render: puff,
  },
  {
    // Chunks: dark casing pieces tumbling out and bouncing.
    id: 'chunks', sub: true, anchor: 'target', ...once, maxParticles: 8, lifetime: [0.85, 1.0],
    speed: [1.6, 2.3], size: [0.24, 0.3], bursts: [{ time: 0, count: 6 }],
    rotation3d: [[0, 180], [0, 180], [0, 180]],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.6, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'star', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    // Arcs / licks: sharp tapered streaks flung out fast from the blast, short-lived.
    id: 'arcs', sub: true, anchor: 'target', ...once, maxParticles: 14, lifetime: [0.3, 0.4],
    speed: [3.2, 4.2], size: [0.2, 0.24], bursts: [{ time: 0, count: 6 }, { time: 0.08, count: 3 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.5, 0], gravity: 3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: a six-ray star over a darker backing star, white for a frame or two.
    id: 'flash_back', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.13, size: 2.1,
    bursts: [{ time: 0, count: 1 }], rotation: 15, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: FLASH_SIZE, render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.13, size: 1.8,
    bursts: [{ time: 0, count: 1 }], rotation: 15, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: FLASH_SIZE, render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'explosion/delayed',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.4,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: BLAST },
    { name: 'impact', start: BLAST, end: 1.05 },
    { name: 'hold', start: 1.05, end: 1.3 },
    { name: 'linger', start: 1.3, end: 1.8 },
    { name: 'dissipation', start: 1.8, end: 2.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 22, seconds: 0.18 }] },
});
