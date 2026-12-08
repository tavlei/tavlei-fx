// chain/heal, toon (nature, water; defensive): one hop of a healing chain, played once per link (from = the last ally,
// to = the next one). Anticipation: a banded orb swells on the last ally past full size while a ring closes in on it.
// Travel: the orb hops across on an arc, a fat banded head (dark rim, mid body, pale heart) that leaves a soft ribbon of
// lobed puffs hanging on its path (dark scalloped edge under a mid body, a thin pale thread through it) and sheds the
// element's flavour (leaves tumbling off, droplets dripping). Impact: a small lobed bloom pops past full size on the next
// ally, a ring kicks out one band darker (mid tone), plus-sparkles and a few leaves / drops burst out. Linger: the ribbon drains
// from the source end (each puff shrinks away in steps, oldest first), the ally's node shrinks in steps, sparkles rise
// and go last. Alpha-blended flat bands with the darkest used stop as the outline, so it reads on dark and light; no
// additive layer. Defensive: medium size, the mid bands of the ramp. Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'nature' | 'water';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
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
const flat = (c: string): Gradient => bandsAt([[0, c, 1]]);
/** A flavour layer: drawn only for the listed element, zero alpha for the other. */
const only = (el: El, want: El, g: Gradient): Gradient => (el === want ? g : g.map((k) => ({ ...k, a: 0 })));

const T_TRAVEL = 0.16;
const TRAVEL = 0.3;
const T_IMPACT = T_TRAVEL + TRAVEL;
const T_LINGER = T_IMPACT + 0.2;
const DURATION = 1.2;
const ARC = 0.7;

const gradients = (p: Palette, el: El): Record<string, Gradient> => ({
  swell_back: flat(p[1]),
  swell: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  swell_hi: flat(p[4]),
  pull_ring: bandsAt([[0, p[2], 1], [0.6, p[3], 1]]),
  src_back: flat(p[1]),
  src: flat(p[2]),
  rib_edge: flat(p[1]),
  rib_body: flat(p[2]),
  thread: flat(p[3]),
  head_back: flat(p[1]),
  head: flat(p[3]),
  head_hi: flat(p[4]),
  shed_leaves: only(el, 'nature', bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  shed_drops: only(el, 'water', bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
  bloom_back: flat(p[1]),
  bloom: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  bloom_ring: flat(p[2]),
  ally_back: flat(p[1]),
  ally: flat(p[2]),
  ally_hi: flat(p[3]),
  plus_back: flat(p[1]),
  plus: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  burst_leaves: only(el, 'nature', bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
  burst_drops: only(el, 'water', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
});

const pt = { type: 'point' as const };
const LEAF = { file: 'textures/toon/leaf.png' } as const;
type Tex = 'disc' | 'puff' | 'ring_hard' | 'star' | typeof LEAF;
const sprite = (texture: Tex, order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** A single piece on an end (bursts at the given times). */
const pop = (id: string, phase: Emitter['phase'], anchor: 'source' | 'target', time: number, size: number, life: number,
  texture: Tex, order: number, curve: [number, number][], o: Partial<Emitter> = {}): Emitter => ({
  id, phase, anchor, loop: false, maxParticles: 1, lifetime: life, speed: 0, size, rate: 0, rotation: 25,
  bursts: [{ time, count: 1 }], shape: pt, space: 'local', colorOverLifetime: [], sizeOverLifetime: curve,
  render: sprite(texture, order), ...o,
});

/** Riding the head through the whole travel (one particle). */
const head = (id: string, size: number, texture: Tex, order: number, o: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 1, lifetime: TRAVEL + 0.01, speed: 0, size,
  rate: 0, rotation: 25, bursts: [{ time: 0, count: 1 }], shape: pt, space: 'local', colorOverLifetime: [],
  // Pops out of the hop with a squash, holds, swells a touch as it lands.
  sizeOverLifetime: [[0, 0.55], [0.1, 1.25], [0.2, 0.95], [0.3, 1], [0.85, 1], [1, 1.12]],
  render: sprite(texture, order), ...o,
});

/** The ribbon: lobed puffs left hanging on the arc. Point spawn, fixed life and drift, so edge and body puffs sit on
 * the same spots; they shrink away in steps, oldest (source end) first. */
const RIB_SOL: [number, number][] = [[0, 0.5], [0.08, 1.15], [0.18, 1], [0.55, 1], [0.6, 0.75], [0.72, 0.55], [0.84, 0.3], [1, 0]];
const ribbon = (id: string, size: number, order: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 34, lifetime: 0.5, speed: 0, size, rate: 95,
  bursts: [], rotation: 40, shape: pt, space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [],
  sizeOverLifetime: RIB_SOL, render: sprite('puff', order),
});

/** Rising plus-sparkles (four-point stars) thrown off the bloom on fixed paths, each an outline star under a body star
 * on the same path, drawn under the bloom so they fly out from behind it; they shrink away in steps, one by one. */
const SPARKS: [vx: number, vy: number, t: number, life: number, size: number][] = [
  [-1.3, 1.5, 0.05, 0.52, 0.2], [1.1, 1.8, 0.06, 0.56, 0.17], [-0.35, 2.3, 0.07, 0.58, 0.22], [0.5, 1.2, 0.09, 0.48, 0.15], [1.6, 0.9, 0.08, 0.44, 0.14],
];
const sparkles = (id: string, shell: number, order: number): Emitter[] => SPARKS.map(([vx, vy, t, life, size], k) => ({
  id: `${id}_${k}`, phase: 'impact', anchor: 'target', loop: false, maxParticles: 1, space: 'world',
  lifetime: life, speed: 0, size: size + shell, rate: 0, rotation: 0,
  bursts: [{ time: t, count: 1 }], shape: pt, velocity: [vx * 0.85, vy * 0.85, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.2], [0.12, 1.3], [0.25, 1], [0.6, 1], [0.7, 0.7], [0.85, 0.4], [1, 0]],
  render: sprite('star', order),
}));

const POP: [number, number][] = [[0, 0.3], [0.18, 1.25], [0.32, 0.95], [0.45, 1], [0.7, 0.85], [0.85, 0.5], [1, 0]];
const RING: [number, number][] = [[0, 0.25], [0.35, 0.9], [1, 1.1]];
const SWELL: [number, number][] = [[0, 0.45], [0.65, 1], [0.8, 1.2], [1, 1]];

const emitters: Emitter[] = [
  // ---- The ribbon (under everything): a scalloped dark edge, a mid body, a thin pale thread on the head's path.
  ribbon('rib_edge', 0.34, 0),
  ribbon('rib_body', 0.24, 1),
  {
    id: 'thread', phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 1, lifetime: TRAVEL + 0.01, speed: 0,
    size: 0.055, rate: 0, bursts: [{ time: 0, count: 1 }], shape: pt, space: 'local', colorOverLifetime: [],
    trail: { lifetime: 0.45, width: [[0, 1], [0.6, 0.7], [1, 0.1]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    render: sprite('disc', 1),
  },
  // ---- Anticipation: the orb swells on the last ally past full size; a ring closes in on it.
  pop('pull_ring', 'anticipation', 'source', 0, 1.0, T_TRAVEL, 'ring_hard', 2, [[0, 1.1], [0.6, 0.6], [1, 0.3]], { rotation: 0 }),
  pop('swell_back', 'anticipation', 'source', 0, 0.5, T_TRAVEL, 'puff', 3, SWELL),
  pop('swell', 'anticipation', 'source', 0, 0.38, T_TRAVEL, 'puff', 4, SWELL),
  pop('swell_hi', 'anticipation', 'source', 0.04, 0.15, T_TRAVEL - 0.04, 'disc', 5, [[0, 0.3], [0.6, 1], [1, 0.9]]),
  // What stays on the last ally after the hop leaves: a smaller node that shrinks away in steps.
  pop('src_back', 'travel', 'source', 0, 0.36, 0.34, 'puff', 3, [[0, 1], [0.3, 0.9], [0.45, 0.7], [0.65, 0.45], [0.82, 0.2], [1, 0]]),
  pop('src', 'travel', 'source', 0, 0.25, 0.34, 'puff', 4, [[0, 1], [0.3, 0.9], [0.45, 0.7], [0.65, 0.45], [0.82, 0.2], [1, 0]]),
  // ---- Travel: the head, dark rim / mid body / pale heart.
  head('head_back', 0.46, 'puff', 3),
  head('head', 0.34, 'puff', 4),
  head('head_hi', 0.15, 'disc', 5),
  // Flavour shed off the head: leaves tumble down, droplets drip.
  {
    id: 'shed_leaves', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 10, space: 'world',
    lifetime: [0.45, 0.55], speed: [0.2, 0.5], size: [0.15, 0.19], rate: 22, bursts: [], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, -0.5, 0],
    noise: { strength: 0.25, frequency: 1.5, scrollSpeed: 2, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [0.65, 1], [0.75, 0.7], [0.88, 0.4], [1, 0]],
    render: sprite(LEAF, 4),
  },
  {
    id: 'shed_drops', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 12, space: 'world',
    lifetime: [0.3, 0.4], speed: [0.2, 0.5], size: [0.07, 0.09], rate: 30, bursts: [],
    shape: { type: 'sphere', radius: 0.12 }, gravity: 6, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.65, 1], [0.8, 0.6], [1, 0]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
  // ---- Impact: a lobed bloom pops on the next ally, a ring kicks out, sparkles and flavour burst.
  pop('bloom_ring', 'impact', 'target', 0, 1.15, 0.24, 'ring_hard', 2, RING, { rotation: 0 }),
  pop('bloom_back', 'impact', 'target', 0, 0.95, 0.36, 'puff', 3, POP),
  pop('bloom', 'impact', 'target', 0, 0.74, 0.34, 'puff', 4, POP),
  // The ally's node, under the bloom, held into the linger and shrinking away in steps.
  pop('ally_back', 'impact', 'target', 0.12, 0.44, 0.55, 'puff', 3, [[0, 0.6], [0.12, 1.1], [0.25, 1], [0.5, 1], [0.6, 0.75], [0.72, 0.5], [0.85, 0.25], [1, 0]], { rotation: 70 }),
  pop('ally', 'impact', 'target', 0.12, 0.32, 0.55, 'puff', 4, [[0, 0.6], [0.12, 1.1], [0.25, 1], [0.5, 1], [0.6, 0.75], [0.72, 0.5], [0.85, 0.25], [1, 0]], { rotation: 70 }),
  pop('ally_hi', 'impact', 'target', 0.12, 0.12, 0.48, 'disc', 5, [[0, 0.6], [0.12, 1.1], [0.25, 1], [0.5, 1], [0.65, 0.6], [0.8, 0.3], [1, 0]]),
  ...sparkles('plus_back', 0.08, 1),
  ...sparkles('plus', 0, 2),
  {
    id: 'burst_leaves', phase: 'impact', anchor: 'target', loop: false, maxParticles: 6, space: 'world',
    lifetime: [0.55, 0.65], speed: [1.0, 1.4], size: [0.15, 0.19], rate: 0, bursts: [{ time: 0.02, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 0.8, 0], gravity: 2.5,
    noise: { strength: 0.25, frequency: 1.5, scrollSpeed: 2, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.25, 1], [0.6, 1], [0.72, 0.7], [0.86, 0.4], [1, 0]],
    render: sprite(LEAF, 4),
  },
  {
    id: 'burst_drops', phase: 'impact', anchor: 'target', loop: false, maxParticles: 9, space: 'world',
    lifetime: [0.38, 0.48], speed: [1.6, 2.4], size: [0.07, 0.09], rate: 0, bursts: [{ time: 0.02, count: 8 }],
    shape: { type: 'cone', angle: 45, radius: 0.1 }, gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.12, 1.1], [0.65, 1], [0.8, 0.6], [1, 0]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  },
];

const ELEMENTS = Object.fromEntries((Object.keys(RAMPS) as El[]).map((k) => {
  const g = gradients(RAMPS[k], k);
  return [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id.replace(/_\d+$/, '')]!])) }];
}));
const BASE = ELEMENTS.nature!.gradients;

export default defineEffect({
  id: 'chain/heal',
  style: 'toon',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_TRAVEL },
    { name: 'travel', start: T_TRAVEL, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: DURATION },
  ],
  motion: { kind: 'arc', height: ARC },
  defaultElement: 'nature',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
