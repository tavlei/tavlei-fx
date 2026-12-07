// projectile/boomerang, toon (physical, wind; damage): one curved blade thrown on a rising arc that hits and flies back.
// Anticipation: a banded crescent snaps in at the hand. Travel: a single fat crescent blade (outline, saturated body,
// hot heart), facing the camera and redrawn at a new spin angle every step (one blade at a time, never a fan of them), with a tapered two-band ribbon trail drawing the arc of its path and a few dust motes (physical)
// or swirl ticks (wind) shed behind. Impact: an outlined crescent cut and a star tick, sparks or swirl ticks thrown back.
// Return: the blade bounces off and flies back up toward the caster on a curve, still spinning (each spin step its own
// blade, set down on the path by an unseen carrier), with its own ribbon, shrinking away.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry, type Vec3 } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const off = (g: Gradient): Gradient => g.map((k) => ({ ...k, a: 0 }));

/** Puffs: the ramp's hue pulled toward grey, opaque, on an ink outline shell. */
const PUFF: Record<string, readonly [string, string]> = {
  physical: ['#9a8572', '#685a4e'],
  wind: ['#9cbcbc', '#6a8c8e'],
};

const look = (p: Palette, q: readonly [string, string], wind: boolean): Record<string, Gradient> => {
  const [ink, mid, sat, warm, hot] = p;
  const layer = { outline: ink, body: sat, edge: wind ? warm : hot };
  return {
    spinup_outline: bandsAt([[0, ink, 1]]),
    spinup: bandsAt([[0, warm, 1], [0.5, sat, 1]]),
    trail_outline: bandsAt([[0, ink, 1]]),
    trail: bandsAt([[0, warm, 1]]),
    outline: bandsAt([[0, layer.outline, 1]]),
    body: bandsAt([[0, layer.body, 1]]),
    edge: bandsAt([[0, layer.edge, 1]]),
    motes: wind ? off(bandsAt([[0, mid, 1]])) : bandsAt([[0, sat, 0.85], [0.4, mid, 0.75], [0.75, mid, 0.45]]),
    swirls: wind ? bandsAt([[0, sat, 1], [0.45, mid, 1]]) : off(bandsAt([[0, sat, 1]])),
    cut_outline: bandsAt([[0, ink, 1]]),
    cut: bandsAt([[0, hot, 1], [0.35, warm, 1], [0.7, sat, 1]]),
    tick_outline: bandsAt([[0, ink, 1]]),
    tick: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    sparks: wind ? off(bandsAt([[0, hot, 1]])) : bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, sat, 1]]),
    gust: wind ? bandsAt([[0, warm, 1], [0.35, sat, 1], [0.7, mid, 1]]) : off(bandsAt([[0, warm, 1]])),
    ret_trail_outline: bandsAt([[0, ink, 1]]),
    ret_trail: bandsAt([[0, warm, 1]]),
    puffs_outline: bandsAt([[0, ink, 1]]),
    puffs: bandsAt([[0, q[0], 1], [0.5, q[1], 1]]),
    stars_outline: bandsAt([[0, ink, 1]]),
    stars: bandsAt([[0, hot, 1], [0.35, warm, 1], [0.7, sat, 1]]),
    hidden: bandsAt([[0, mid, 0]]),
    ret_outline: bandsAt([[0, layer.outline, 1]]),
    ret_body: bandsAt([[0, layer.body, 1]]),
    ret_edge: bandsAt([[0, layer.edge, 1]]),
  };
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, PUFF[k]!, k === 'wind')]));
const BASE = ELEMENTS.physical!;
/** Emitter id -> gradient key: travel blade steps share their layer's gradient; return windows are per emitter. */
const keyOf = (id: string) => (id.startsWith('ret_carrier') || id.startsWith('carrier') ? 'hidden' : id.replace(/(_\d+)+$/, ''));
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

const T_TRAVEL = 0.1;
const TRAVEL = 0.4;
const T_IMPACT = T_TRAVEL + TRAVEL;
const T_LINGER = 0.68;
const DURATION = 1.1;

/** The blade: one camera-facing crescent sprite (outline, saturated body, hot heart: three nested copies), turned to a
 * new in-plane angle every step, so it keeps one steady boomerang silhouette and only its angle changes (a tilted 3D
 * crescent mesh foreshortened into a different leaf shape at every spin angle). */
const LAYERS = [
  { id: 'outline', size: 0.7 },
  { id: 'body', size: 0.58 },
  { id: 'edge', size: 0.4 },
] as const;
const bladeRender = { mode: 'billboard' as const, texture: 'crescent' as const, blend: 'alpha' as const, intensity: 1, order: 1 };
/** Spin: a new angle every DT (one blade alive at a time), SPIN degrees per step (not a divisor of 360: no strobing). */
const DT = 1 / 30;
const SPIN = 77;
const STEPS = Math.round(TRAVEL / DT) + 1;
/** The travel blade is set down by unseen carriers too (a per-step burst on the moving projectile anchor did not show
 * reliably on the rig): carrier k flies from the hand to where the projectile is at spin step k and fires that step's
 * blade there. A carried piece shows up about LEAD after its carrier's burst (as in slash/iaido). */
const CARRY = 0.035;
const LEAD = 0.08;
const at = (t: number) =>
  t < T_TRAVEL ? { phase: 'anticipation' as const, time: t } : { phase: 'travel' as const, time: t - T_TRAVEL };
/** Projectile offset from the hand at effect time `t` (spec/src/semantics/motion.ts: straight from -> to plus the arc). */
const FROM_TO = 2;
const ARC_H = 0.55;
const pathAt = (t: number): Vec3 => {
  const s = Math.min(1, Math.max(0, (t - T_TRAVEL) / TRAVEL));
  return [FROM_TO * s, ARC_H * 4 * s * (1 - s), 0];
};
const travelBlade: Emitter[] = Array.from({ length: STEPS }, (_, i): Emitter[] => {
  const t = T_TRAVEL + i * DT;
  const c = at(t - LEAD);
  return [
    {
      id: `carrier_${i}`, phase: c.phase, anchor: 'source', aim: true, ...once(Math.max(0, c.time)), lifetime: CARRY, size: 0.01,
      shape: { type: 'point' }, space: 'world', velocity: carry(pathAt(t), CARRY), colorOverLifetime: [],
      subEmitters: LAYERS.map((l) => ({ trigger: 'death' as const, emitter: `${l.id}_${i}` })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    ...LAYERS.map((l): Emitter => ({
      id: `${l.id}_${i}`, sub: true, anchor: 'source', aim: true, ...once(0), lifetime: DT + 0.001, size: l.size,
      rotation: (i * SPIN) % 360, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], render: bladeRender,
    })),
  ];
}).flat();

/** Return flight: from the target, back and up toward the caster, under gravity. The blade cannot spin while it
 * moves (a particle keeps its rotation3d), so each spin step is its own blade, set down on the path by an unseen
 * carrier that flies the same curve and fires it on death (spec/src/bands.ts), and shown for one step. */
const RET_T = 0.03;
const RET_LIFE = 0.36;
const RET_V: [number, number, number] = [-3.6, 3.4, 0];
const RET_G = 9;
const RET_SOL: [number, number][] = [[0, 1], [0.55, 0.9], [1, 0.1]];
const RN = Math.round((RET_LIFE - 0.04) / DT);
const returnBlade: Emitter[] = Array.from({ length: RN }, (_, i): Emitter[] => {
  const k = 1 - 0.85 * (i / (RN - 1)) ** 2;
  return [
    {
      id: `ret_carrier_${i}`, phase: 'impact', anchor: 'target', aim: true, ...once(RET_T), lifetime: 0.035 + i * DT, size: 0.01,
      shape: { type: 'point' }, space: 'world', velocity: RET_V, gravity: RET_G, colorOverLifetime: [],
      subEmitters: LAYERS.map((l) => ({ trigger: 'death' as const, emitter: `ret_${l.id}_${i}` })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    ...LAYERS.map((l): Emitter => ({
      id: `ret_${l.id}_${i}`, sub: true, anchor: 'target', aim: true, ...once(0), lifetime: DT + 0.001, size: k * l.size,
      rotation: (200 + i * SPIN) % 360, shape: { type: 'point' }, space: 'world', colorOverLifetime: [], render: bladeRender,
    })),
  ];
}).flat();

const ribbon = (lifetime: number) => ({ lifetime, width: [[0, 1], [0.45, 0.6], [1, 0.05]] as [number, number][],
  colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 });
const travelTrail = { phase: 'travel' as const, anchor: 'projectile' as const, loop: false, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: TRAVEL - 0.02, speed: 0,
  shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const returnTrail = { phase: 'impact' as const, anchor: 'target' as const, aim: true, ...once(RET_T), lifetime: RET_LIFE,
  shape: { type: 'point' as const }, space: 'world' as const, velocity: RET_V, gravity: RET_G, colorOverLifetime: [],
  sizeOverLifetime: RET_SOL };

/** A single piece at the target, at `t` in the impact phase. */
const hit = (id: string, t: number, life: number, size: number, texture: 'crescent' | 'star', rotation: number, sol: [number, number][]): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, ...once(t), lifetime: life, size, rotation,
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: sol,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1 },
});
const POP: [number, number][] = [[0, 0.6], [0.25, 1.15], [0.6, 0.8], [1, 0]];
/** A deterministic billboard at the target with its outline shell (a same-path copy `shell` larger). */
const pair = (key: string, k: number, phase: 'impact' | 'linger', t: number, life: number, size: number, shell: number,
  texture: 'puff' | 'star', velocity: [number, number, number], rotation: number, sol: [number, number][]): Emitter[] =>
  ([[`${key}_outline_${k}`, size + shell], [`${key}_${k}`, size]] as const).map(([id, sz]) => ({
    id, phase, anchor: 'target', aim: true, ...once(t), lifetime: life, size: sz, rotation,
    shape: { type: 'point' }, space: 'world', velocity, colorOverLifetime: [], sizeOverLifetime: sol,
    render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1 },
  }));

// Draw order: puffs, ribbons, motes / swirls, hit pieces, sparks; the blade meshes (order 1) over all of them.
const emitters: Emitter[] = [
  // Linger: three opaque outlined puffs where it hit, ending by shrinking to nothing (alpha held at 1).
  ...([[-0.3, 0.5, 0.3, 20], [0.25, 0.35, 0.24, 140], [-0.05, 0.7, 0.2, 260]] as const).flatMap(([vx, vy, sz, rot], k) =>
    pair('puffs', k, 'linger', 0.02 * k, 0.4 - 0.04 * k, sz, 0.07, 'puff', [vx, vy, 0], rot, [[0, 0.4], [0.25, 1], [0.6, 0.75], [1, 0]])),
  // Thin pale ribbons: they draw the path and never read as a second blade.
  { id: 'trail_outline', ...travelTrail, size: 0.17, trail: ribbon(0.5), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'trail', ...travelTrail, size: 0.1, trail: ribbon(0.46), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'ret_trail_outline', ...returnTrail, size: 0.15, trail: ribbon(0.45), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  { id: 'ret_trail', ...returnTrail, size: 0.09, trail: ribbon(0.42), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } },
  {
    // Physical: dust motes shed off the blade, hanging and shrinking behind it.
    id: 'motes', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 9,
    lifetime: [0.18, 0.26], speed: [0.2, 0.5], size: [0.1, 0.15], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.18 }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind: small curved swirl ticks shed off the blade, curling and shrinking behind it.
    id: 'swirls', phase: 'travel', anchor: 'projectile', loop: true, rate: 20, bursts: [], maxParticles: 8,
    lifetime: [0.16, 0.22], speed: [0.3, 0.6], size: [0.2, 0.28], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.22 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  // Impact: a crescent cut across the target and a star tick over it, both outlined, popping and gone in ~3 frames.
  hit('cut_outline', 0, 0.14, 1.2, 'crescent', 30, POP),
  hit('cut', 0, 0.14, 1.05, 'crescent', 30, POP),
  hit('tick_outline', 0, 0.11, 0.8, 'star', 0, POP),
  hit('tick', 0, 0.11, 0.64, 'star', 0, POP),
  // Star sparks thrown back off the hit along the bounce, shrinking out over ~3 frames.
  ...([[-2.4, 1.6, 0.18, 15], [-1.4, 2.4, 0.15, 50], [-2.8, 0.5, 0.14, 80], [0.6, 1.8, 0.13, 35]] as const)
    .flatMap(([vx, vy, sz, rot], k) => pair('stars', k, 'impact', 0.01 * k, 0.26, sz, 0.06, 'star', [vx, vy, 0], rot,
      [[0, 0.6], [0.2, 1.15], [0.6, 0.8], [1, 0]])),
  {
    // Physical: short sparks thrown back off the hit, falling.
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.2, 0.3], speed: [2, 3.4], size: [0.06, 0.08], bursts: [{ time: 0, count: 12 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.2, 1.3, 0], gravity: 8,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Wind: a burst of curved gust ticks thrown out of the hit.
    id: 'gust', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.2, 0.28], speed: [1, 1.8], size: [0.26, 0.34], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [-0.6, 0.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    // Spin-up at the hand: a banded crescent snaps in, turning, as the blade forms.
    id: 'spinup_outline', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: T_TRAVEL, size: 0.82, rotation: 40, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.4], [0.5, 0.9], [1, 0.8]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'spinup', phase: 'anticipation', anchor: 'source', aim: true, ...once(),
    lifetime: T_TRAVEL, size: 0.68, rotation: 40, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.4], [0.5, 0.9], [1, 0.8]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  },
  ...travelBlade,
  ...returnBlade,
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));

export default defineEffect({
  id: 'projectile/boomerang',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_TRAVEL },
    { name: 'travel', start: T_TRAVEL, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: DURATION },
  ],
  motion: { kind: 'arc', height: ARC_H },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
