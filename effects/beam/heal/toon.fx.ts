// beam/heal, toon (nature, water; defensive): a healer feeds a soft ribbon of life into an ally. Anticipation: a banded
// orb gathers in the healer's hand while a ring closes in on it. Release: a thin tendril reaches out to the ally.
// Impact: a lobed bloom pops on the ally, a ring kicks out and plus-sparkles rise. Hold: a puffy banded ribbon flows from
// healer to ally (darker scalloped edge, mid body, pale core); fat banded motes ride down it, small light motes and the
// element's flavour (leaves, droplets) drift along it; at the ally the hit repeats every 0.4 s (a lobed bloom pops, a ring
// kicks out, sparkles rise), and each fat mote lands on a beat. Linger: the ribbon thins to a thread; dissipation: a last,
// bigger bloom on the ally, the healer's orb shrinks away in steps, leaves drift down / drops fall last.
// Alpha-blended flat bands with a dark edge throughout, so it reads on dark and light backgrounds; no additive layers.
// Defensive: medium size, the mid bands of the ramp. One look, recoloured per element. Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

/** Flow speed (m/s) and the life that carries a particle exactly from source to target (rig distance 2 m). The ribbon
 * flows as fast as the release tendril, so it is one unbroken line from the moment the tendril leaves the hand. */
const SPEED = 10;
const REACH = 2 / SPEED;
/** Puffs, motes and flavour drift along it slower, so the flow reads frame to frame. */
const DRIFT = 4;
const DRIFT_T = 2 / DRIFT;
/** Fat motes ride slower than the flow; each lands on the ally on a hit beat. */
const KNOT_SPEED = 2.5;
const KNOT_LIFE = 2 / KNOT_SPEED;
const KNOTS = [0, 0.4, 0.8];
const BEAT = 0.4;
const SHOT = SPEED;
const SHOT_T = REACH;

const ANT = 0.3;
const T_REL = ANT;
const T_IMP = T_REL + SHOT_T;
const T_HOLD = T_IMP + 0.18;
const HOLD = 1.7;
const T_LING = T_HOLD + HOLD;
const T_DIS = T_LING + 0.15;
const END = T_DIS + 0.75;
const HITS = [0, 0.4, 0.8, 1.2, 1.6];

const gradients = (p: Palette, el: string): Record<string, Gradient> => ({
  charge_back: flat(p[1]),
  charge: bandsAt([[0, p[2], 1], [0.55, p[3], 1]]),
  charge_hi: flat(p[4]),
  pull_ring: bandsAt([[0, p[2], 1], [0.6, p[3], 1]]),
  shot_back: flat(p[1]),
  shot: flat(p[3]),
  bloom_back: flat(p[1]),
  bloom: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
  bloom_ring: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
  plus_back: flat(p[1]),
  plus: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.9]]),
  edge: flat(p[1]),
  edge_puffs: flat(p[1]),
  body: flat(p[2]),
  body_puffs: flat(p[2]),
  core: flat(p[4]),
  knot_back: flat(p[1]),
  knot: flat(p[3]),
  knot_hi: flat(p[4]),
  motes: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  hit_back: flat(p[1]),
  hit: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
  hit_ring: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
  hit_plus_back: flat(p[1]),
  hit_plus: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.9]]),
  hand_back: flat(p[1]),
  hand: flat(p[2]),
  hand_hi: flat(p[4]),
  ally_back: flat(p[1]),
  ally: flat(p[3]),
  ally_hi: flat(p[4]),
  fl_leaves: only(el, ['nature'], bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  fl_drops: only(el, ['water'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.8, p[2], 1]])),
  fall_leaves: only(el, ['nature'], bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[2], 0.6]])),
  fall_drops: only(el, ['water'], bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 1]])),
  edge_out: flat(p[1]),
  body_out: flat(p[2]),
  last_back: flat(p[1]),
  last: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  last_ring: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  last_plus_back: flat(p[1]),
  last_plus: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
});

const pt = { type: 'point' as const };
const LEAF = { file: 'textures/toon/leaf.png' } as const;

/** A flow along the beam: born at the source, aimed, running to the target in local space. */
const stream = (id: string, size: Emitter['size'], rate: number, order: number, o: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'hold', anchor: 'source', aim: true, loop: true, maxParticles: 120,
  lifetime: REACH, speed: 0, size, rate, bursts: [{ time: 0, count: 1 }],
  shape: pt, space: 'local', velocity: [SPEED, 0, 0], colorOverLifetime: [],
  render: { mode: 'stretched', stretch: 0.012, texture: 'disc', blend: 'alpha', intensity: 1, order },
  ...o,
});
/** Puffy scallops riding the flow: lobed puffs that give the ribbon its soft, lumpy edge. */
const scallops = (id: string, size: Emitter['size'], order: number): Emitter => stream(id, size, 26, order, {
  maxParticles: 24, lifetime: DRIFT_T, velocity: [DRIFT, 0, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.5], [0.12, 1.1], [0.25, 1], [0.9, 1], [1, 0.7]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

/** A fat mote: pops out of the healer's orb, rides the ribbon, squeezes into the ally. */
const KNOT_POP: [number, number][] = [[0, 0.5], [0.1, 1.2], [0.2, 1], [0.85, 1], [1, 0.6]];
const knot = (id: string, size: number, order: number): Emitter => stream(id, size, 0, order, {
  loop: false, maxParticles: 3, lifetime: KNOT_LIFE, velocity: [KNOT_SPEED, 0, 0], sizeOverLifetime: KNOT_POP,
  bursts: KNOTS.map((time) => ({ time, count: 1 })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** A one-off pop at an end (bursts at the given times). */
const pop = (id: string, phase: Emitter['phase'], anchor: 'source' | 'target', times: number[], size: number, life: number,
  texture: 'disc' | 'star' | 'puff' | 'ring_hard', order: number, curve: [number, number][], o: Partial<Emitter> = {}): Emitter => ({
  id, phase, anchor, loop: false, maxParticles: times.length + 1, lifetime: life, speed: 0, size, rate: 0, rotation: [0, 360],
  bursts: times.map((time) => ({ time, count: 1 })), shape: pt, space: 'local', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order },
  ...o,
});
const POP: [number, number][] = [[0, 0.3], [0.2, 1.2], [0.4, 1], [0.75, 0.9], [1, 0.5]];
const RING: [number, number][] = [[0, 0.25], [0.35, 0.9], [1, 1.05]];
const CHARGE: [number, number][] = [[0, 0.15], [0.7, 1], [0.85, 1.12], [1, 0.9]];
const HOLDS: [number, number][] = [[0, 0.9], [1, 0.9]];

/** Rising plus-sparkles (four-point stars), outline under body. */
const sparkles = (id: string, phase: Emitter['phase'], times: number[], count: number, size: [number, number], order: number): Emitter => ({
  id, phase, anchor: 'target', loop: false, maxParticles: count * times.length + 2, space: 'world',
  lifetime: [0.6, 0.75], speed: [0.1, 0.25], size, rate: 0, rotation: [-15, 15],
  bursts: times.map((time) => ({ time, count })), shape: { type: 'sphere', radius: 0.35 }, velocity: [0, 1.4, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.3, 1], [0.8, 0.9], [1, 0.3]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
});

/** A node held on an end from the release through the dissipation, one particle per span. */
const node = (id: string, anchor: 'source' | 'target', size: number, order: number, spans: [string, Emitter['phase'], number, [number, number][]][]): Emitter[] =>
  spans.map(([sfx, phase, life, curve]) => ({
    id: `${id}_${sfx}`, phase, anchor, loop: false, maxParticles: 2,
    lifetime: life, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: pt, space: 'local', colorOverLifetime: [], sizeOverLifetime: curve,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
  }));
const HAND_SPANS: [string, Emitter['phase'], number, [number, number][]][] = [
  ['rel', 'release', SHOT_T + 0.02, [[0, 1.05], [0.5, 0.9], [1, 0.9]]],
  ['imp', 'impact', T_HOLD - T_IMP + 0.02, HOLDS],
  ['hold', 'hold', HOLD + 0.02, HOLDS],
  ['lin', 'linger', T_DIS - T_LING + 0.02, HOLDS],
  ['dis', 'dissipation', 0.45, [[0, 0.9], [0.4, 0.9], [0.6, 0.6], [0.8, 0.3], [1, 0]]],
];
const ALLY_SPANS: [string, Emitter['phase'], number, [number, number][]][] = [
  ['hold', 'hold', HOLD + 0.02, HOLDS],
  ['lin', 'linger', T_DIS - T_LING + 0.02, HOLDS],
  ['dis', 'dissipation', 0.3, [[0, 0.9], [0.5, 0.9], [0.75, 0.5], [1, 0]]],
];

/** The pale core is thin: it stretches longer so it stays one unbroken line. */
const CORE: Partial<Emitter> = { render: { mode: 'stretched', stretch: 0.025, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 } };
/** The ribbon during the release and impact: thinner than the hold, the same flow, so it never breaks. */
const ribbonStart = (id: string, size: number, order: number): Emitter[] => [
  stream(`${id}_rel`, size, 90, order, { phase: 'release', ...(id === 'core' ? CORE : {}) }),
  stream(`${id}_imp`, size * 1.15, 90, order, { phase: 'impact', ...(id === 'core' ? CORE : {}) }),
];

const emitters: Emitter[] = [
  // ---- Anticipation: an orb gathers in the healer's hand while a ring closes in on it.
  pop('charge_back', 'anticipation', 'source', [0], 0.46, ANT, 'disc', 3, CHARGE),
  pop('charge', 'anticipation', 'source', [0], 0.36, ANT, 'disc', 4, CHARGE),
  pop('charge_hi', 'anticipation', 'source', [0.1], 0.15, ANT - 0.1, 'disc', 5, [[0, 0.3], [0.6, 1], [1, 0.9]]),
  pop('pull_ring', 'anticipation', 'source', [0], 1.0, ANT, 'ring_hard', 2, [[0, 1.1], [0.6, 0.6], [1, 0.32]], { rotation: 0 }),
  // ---- Release: the ribbon reaches across to the ally behind a fat tip (it keeps flowing through the impact).
  ...ribbonStart('edge', 0.24, 0),
  ...ribbonStart('body', 0.15, 1),
  ...ribbonStart('core', 0.06, 2),
  {
    id: 'shot_back', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: SHOT_T, speed: 0, size: 0.4, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: pt, space: 'local', velocity: [SHOT, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.045, texture: 'disc', blend: 'alpha', intensity: 1, order: 0 },
  },
  {
    id: 'shot', phase: 'release', anchor: 'source', aim: true, loop: false, maxParticles: 1,
    lifetime: SHOT_T, speed: 0, size: 0.24, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: pt, space: 'local', velocity: [SHOT, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.038, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  // ---- Impact: a lobed bloom pops on the ally, a ring kicks out, plus-sparkles rise.
  pop('bloom_back', 'impact', 'target', [0], 0.95, 0.3, 'puff', 3, POP),
  pop('bloom', 'impact', 'target', [0], 0.75, 0.3, 'puff', 4, POP),
  pop('bloom_ring', 'impact', 'target', [0], 1.25, 0.32, 'ring_hard', 2, RING, { rotation: 0 }),
  sparkles('plus_back', 'impact', [0.02], 5, [0.24, 0.28], 5),
  sparkles('plus', 'impact', [0.02], 5, [0.17, 0.2], 6),
  // ---- Hold: the ribbon, edge under body under core, flowing healer -> ally, with puffy scallops on its edge.
  stream('edge', 0.32, 90, 0),
  scallops('edge_puffs', [0.36, 0.42], 0),
  stream('body', 0.22, 90, 1),
  scallops('body_puffs', [0.24, 0.28], 1),
  stream('core', 0.08, 90, 2, CORE),
  // Fat banded motes riding the ribbon, one landing on each later beat.
  knot('knot_back', 0.52, 3),
  knot('knot', 0.4, 4),
  knot('knot_hi', 0.18, 5),
  // Small light motes running along it.
  stream('motes', [0.06, 0.09], 10, 4, {
    lifetime: DRIFT_T * 0.8, velocity: [DRIFT * 1.25, 0, 0], maxParticles: 14, shape: { type: 'sphere', radius: 0.14 },
    noise: { strength: 0.15, frequency: 2.5, scrollSpeed: 3, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.25, 1], [0.9, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // Flavour riding the ribbon: nature leaves tumble along it, water droplets streak along it.
  stream('fl_leaves', [0.17, 0.21], 6, 4, {
    lifetime: DRIFT_T * 1.4, velocity: [DRIFT / 1.4, 0, 0], maxParticles: 12, shape: { type: 'sphere', radius: 0.2 },
    rotation: [0, 360], noise: { strength: 0.18, frequency: 2, scrollSpeed: 2, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.25, 1], [0.9, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1, order: 4 },
  }),
  stream('fl_drops', [0.08, 0.1], 8, 4, {
    lifetime: DRIFT_T * 1.2, velocity: [DRIFT / 1.2, 0, 0], maxParticles: 14, shape: { type: 'sphere', radius: 0.2 },
    noise: { strength: 0.12, frequency: 2, scrollSpeed: 2, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.25, 1], [0.9, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  // The ally: a held node, and the hit repeating on every beat (bloom pop, ring, sparkles).
  ...node('ally_back', 'target', 0.46, 3, ALLY_SPANS),
  ...node('ally', 'target', 0.34, 4, ALLY_SPANS),
  ...node('ally_hi', 'target', 0.15, 5, ALLY_SPANS),
  pop('hit_back', 'hold', 'target', HITS, 0.78, BEAT * 0.8, 'puff', 3, POP),
  pop('hit', 'hold', 'target', HITS, 0.6, BEAT * 0.8, 'puff', 4, POP),
  pop('hit_ring', 'hold', 'target', HITS, 1.0, BEAT * 0.75, 'ring_hard', 2, RING, { rotation: 0 }),
  sparkles('hit_plus_back', 'hold', HITS, 2, [0.2, 0.24], 5),
  sparkles('hit_plus', 'hold', HITS, 2, [0.14, 0.17], 6),
  // Leaves drift down off the ally; drops fall and splash.
  {
    id: 'fall_leaves', phase: 'hold', anchor: 'target', loop: true, maxParticles: 10, space: 'world',
    lifetime: [0.8, 1.0], speed: [0.3, 0.6], size: [0.15, 0.19], rate: 5, bursts: [], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0.3, -0.5, 0],
    noise: { strength: 0.3, frequency: 1.5, scrollSpeed: 2, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1, order: 4 },
  },
  {
    id: 'fall_drops', phase: 'hold', anchor: 'target', loop: true, maxParticles: 14, space: 'world',
    lifetime: [0.4, 0.55], speed: [0.5, 1], size: [0.07, 0.09], rate: 10, bursts: [],
    shape: { type: 'sphere', radius: 0.12 }, velocity: [0.4, 0.4, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.15, dampen: 0.6, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
  // The healer's orb, held from the release to the end.
  ...node('hand_back', 'source', 0.42, 3, HAND_SPANS),
  ...node('hand', 'source', 0.31, 4, HAND_SPANS),
  ...node('hand_hi', 'source', 0.13, 5, HAND_SPANS),
  // ---- Linger: the ribbon thins to a thread (emits only this short phase; it runs out over the dissipation).
  stream('edge_out', 0.16, 90, 0, { phase: 'linger' }),
  stream('body_out', 0.09, 90, 1, { phase: 'linger' }),
  // ---- Dissipation: the last of the ribbon lands in a bigger bloom; sparkles rise last.
  pop('last_back', 'dissipation', 'target', [REACH * 0.5], 1.05, 0.4, 'puff', 3, POP),
  pop('last', 'dissipation', 'target', [REACH * 0.5], 0.82, 0.4, 'puff', 4, POP),
  pop('last_ring', 'dissipation', 'target', [REACH * 0.5], 1.4, 0.36, 'ring_hard', 2, RING, { rotation: 0 }),
  sparkles('last_plus_back', 'dissipation', [REACH * 0.5 + 0.02], 4, [0.22, 0.26], 5),
  sparkles('last_plus', 'dissipation', [REACH * 0.5 + 0.02], 4, [0.15, 0.18], 6),
];

/** Node spans share their layer's gradient. */
const key = (id: string) => id.replace(/_(rel|imp|hold|lin|dis)$/, '');
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const g = gradients(p, k);
  return [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[key(e.id)]!])) }];
}));
const BASE = ELEMENTS.nature!.gradients;

export default defineEffect({
  id: 'beam/heal',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'release', start: T_REL, end: T_IMP },
    { name: 'impact', start: T_IMP, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_LING },
    { name: 'linger', start: T_LING, end: T_DIS },
    { name: 'dissipation', start: T_DIS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
