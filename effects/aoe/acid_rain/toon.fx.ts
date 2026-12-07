// aoe/acid_rain, toon (poison, damage): a small green cloud rains acid over a circle, seen from above (rigView
// elevated). Anticipation: the edge ring snaps in at the true radius (dark outline under a green band) and the cloud
// pops in overhead, lobe by lobe (a dark back lobe, a mid body, a light top). Impact: the first big drops hit and a
// flat acid pool spreads inside the ring. Hold: drops keep falling all over the area (a tapered streak behind a near
// white head, the brightest value); each one sizzles where it lands: a flat splat, a small ring, bubbles that pop and a
// puff of gas. Linger and dissipation: the rain stops, the cloud shrinks away lobe by lobe, the last gas rises and the
// pool shrinks away and the ring thins out in steps.
// Alpha-blended flat bands with dark outer bands, so it reads on a light background; no additive layers.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Positions: cloud lobes, drops and landings are reached by unseen carriers (spec/src/bands.ts `carry`) that fire shared
// sub emitters on their death; every drop falls along one shared velocity, so its sky point is its ground point minus
// the fall.
import { carried, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml poison ramp, dark to light. */
const p: Palette = ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const R = 1.3; // area radius (m)
const H = 2.3; // cloud height (m)
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.4 },
  { name: 'impact', start: 0.4, end: 0.7 },
  { name: 'hold', start: 0.7, end: 1.6 },
  { name: 'linger', start: 1.6, end: 2.0 },
  { name: 'dissipation', start: 2.0, end: 2.5 },
];
const T_END = 2.5;
/** Phase and phase-relative time for a carrier born at absolute time `t` that lives `life`: an emitter's particles
 * fire their death sub emitters only while its phase runs, so a carrier that would outlive its phase moves to the
 * start of the next one (a shift of at most `life`). */
const when = (t: number, life = 0): { phase: PhaseName; time: number } => {
  const i = PHASES.findIndex((x) => t >= x.start && t < x.end);
  const ph = t + life > PHASES[i]!.end && PHASES[i + 1] ? PHASES[i + 1]! : PHASES[i]!;
  return { phase: ph.name, time: Math.max(0, t - ph.start) };
};

const CL = 0.05; // carrier life
const FALL: Vec3 = [0.25, -7, 0]; // shared drop velocity: almost straight down, a little slant
const T_FALL = 0.3;
const DROP = carried(FALL, T_FALL);

/** Drop landings: [appear time, ground point] on a golden-angle spiral inside the circle. */
const N_DROPS = 22;
const DROPS = Array.from({ length: N_DROPS }, (_, i): [number, Vec3] => {
  const a = i * 2.39996 + 1.1;
  const r = R * 0.85 * Math.sqrt((i + 0.5) / N_DROPS);
  return [0.12 + i * 0.054 + (i % 4) * 0.012, [Math.cos(a) * r, 0, Math.sin(a) * r]];
});

/** Cloud lobes: [x, z, size, pop-in time], one flat layer of lobes at height H over the circle. */
const LOBES: [number, number, number, number][] = [
  [0, 0, 1.25, 0.0], [-0.75, 0.15, 1.0, 0.05], [0.75, -0.1, 1.05, 0.08], [-0.35, -0.55, 0.9, 0.11],
  [0.4, 0.55, 0.95, 0.13], [-0.4, 0.6, 0.8, 0.16], [0.45, -0.6, 0.85, 0.18], [1.2, 0.3, 0.7, 0.2], [-1.2, -0.25, 0.7, 0.22],
];

const once = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const } as const;
const sub = (o: Omit<Emitter, 'sub' | 'anchor' | 'loop' | 'rate' | 'colorOverLifetime' | 'bursts' | 'shape' | 'space' | 'speed'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'target', ...once, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], ...o,
});
const hz = (texture: 'ring_hard' | 'puff' | 'star' | 'disc', order = -1): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, order });
const bb = (texture: 'disc' | 'puff' | 'flash' | 'star' | 'ring_hard', order = 0): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number) => ({
  size: 1, textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 72 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: -1 },
});
/** The pool spreads with a pop, holds, then shrinks away over the last ~0.5 s. */
const POOL_SIZE: [number, number][] = [[0, 0.2], [0.12, 0.85], [0.3, 1.04], [0.4, 1], [0.72, 1], [0.86, 0.6], [1, 0]];
const POP_IN: [number, number][] = [[0, 0.6], [0.05, 1.06], [0.09, 1], [0.16, 1], [0.18, 1.04], [0.21, 1], [1, 1]];

/** An unseen carrier that leaves the centre at absolute time `t`, reaches `to` and fires `subs` there. */
const carrier = (id: string, t: number, to: Vec3, subs: string[], life = CL): Emitter => ({
  id, phase: when(t, life).phase, anchor: 'target', ...once, maxParticles: 1, lifetime: life, size: 0.01,
  bursts: [{ time: when(t, life).time, count: 1 }], velocity: carry(to, life), colorOverLifetime: [],
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: bb('disc'),
});

const DROP_SUBS = ['drop_tail', 'drop_back', 'drop'];
const SIZZLE = ['splat', 'sizzle_ring', 'bubble_back', 'bubble', 'gas_back', 'gas'];
const CLOUD = ['cloud_back', 'cloud', 'cloud_top'];

const G: Record<string, Gradient> = {
  carrier: hidden,
  edge_back: bandsAt([[0, p[0], 1], [0.8, p[1], 0.85], [0.9, p[2], 0.45]]),
  edge: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.8, p[2], 0.6], [0.9, p[1], 0.3]]),
  pool_back: bandsAt([[0, p[0], 1]]),
  pool: bandsAt([[0, p[2], 1], [0.1, p[1], 1]]),
  cloud_back: bandsAt([[0, p[0], 1]]),
  cloud: bandsAt([[0, p[1], 1]]),
  cloud_top: bandsAt([[0, p[2], 1]]),
  drop_tail: bandsAt([[0, p[2], 1]]),
  drop_back: bandsAt([[0, p[1], 1]]),
  drop: bandsAt([[0, p[4], 1]]),
  splat: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.55, p[1], 1]]),
  sizzle_ring: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.7]]),
  bubble_back: bandsAt([[0, p[1], 1]]),
  bubble: bandsAt([[0, p[3], 1], [0.6, p[4], 1]]),
  gas_back: bandsAt([[0, p[1], 1]]),
  gas: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]),
};

/** Cloud lobes live from their pop-in to the end of the linger, then shrink away in turn. */
const cloudLobe = (id: string, scale: number, order: number, life: number): Emitter => sub({
  id, maxParticles: LOBES.length, lifetime: life, size: scale, rotation: [0, 360],
  sizeOverLifetime: [[0, 0.2], [0.06, 1.15], [0.1, 0.95], [0.13, 1], [0.66, 1], [0.7, 1.06], [0.84, 0.6], [1, 0]],
  render: bb('puff', order),
});

const emitters: Emitter[] = [
  // Ground (order -1): the edge ring at the true radius, the acid pool, splats.
  {
    id: 'edge_back', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, ...flatRing(R - 0.13, R + 0.05),
    lifetime: T_END - 0.02, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POP_IN,
  },
  {
    id: 'edge', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, ...flatRing(R - 0.09, R),
    lifetime: T_END - 0.04, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POP_IN,
  },
  // The pool: an opaque acid-green lobe over a dark rim, so it reads as acid on light; it shrinks away at the end.
  {
    id: 'pool_back', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: T_END - 0.42, size: R * 2.08, rotation: 25,
    bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POOL_SIZE, render: hz('puff'),
  },
  {
    id: 'pool', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: T_END - 0.42, size: R * 1.92, rotation: 25,
    bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], sizeOverLifetime: POOL_SIZE, render: hz('puff'),
  },
  sub({
    id: 'splat', maxParticles: N_DROPS, lifetime: [0.6, 0.7], size: [0.42, 0.5], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.25, 1], [0.7, 0.9], [1, 0]], render: hz('puff'),
  }),
  sub({
    id: 'sizzle_ring', maxParticles: N_DROPS, lifetime: 0.24, size: 0.6,
    sizeOverLifetime: [[0, 0.2], [0.5, 0.9], [1, 1.05]], render: hz('ring_hard'),
  }),
  // Sizzle above the ground: bubbles pop up and burst, a puff of gas rises.
  sub({
    id: 'gas_back', maxParticles: N_DROPS * 2, lifetime: [0.5, 0.6], size: [0.36, 0.42], bursts: [{ time: 0.04, count: 1 }],
    velocity: [0, 0.9, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 1], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'gas', maxParticles: N_DROPS * 2, lifetime: [0.36, 0.42], size: [0.25, 0.3], bursts: [{ time: 0.04, count: 1 }],
    velocity: [0, 0.9, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.95], [1, 0]], render: bb('puff'),
  }),
  sub({
    id: 'bubble_back', maxParticles: N_DROPS * 3, lifetime: [0.3, 0.4], speed: [0.2, 0.4], size: [0.13, 0.17], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.5, 0], sizeOverLifetime: [[0, 0.3], [0.7, 1], [0.8, 1.3], [1, 1.3]],
    render: bb('disc', 1),
  }),
  sub({
    id: 'bubble', maxParticles: N_DROPS * 3, lifetime: [0.3, 0.4], speed: [0.2, 0.4], size: [0.09, 0.12], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.5, 0], sizeOverLifetime: [[0, 0.3], [0.7, 1], [0.8, 1.3], [1, 1.3]],
    render: bb('disc', 1),
  }),
  // Drops (order 1): a tapered streak behind a dark backing disc and a near white head.
  sub({ id: 'drop_tail', maxParticles: N_DROPS, lifetime: T_FALL, size: 0.22, velocity: FALL, render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 } }),
  sub({ id: 'drop_back', maxParticles: N_DROPS, lifetime: T_FALL, size: 0.17, velocity: FALL, render: bb('disc', 1) }),
  sub({ id: 'drop', maxParticles: N_DROPS, lifetime: T_FALL, size: 0.1, velocity: FALL, render: bb('disc', 1) }),
  // The cloud (order 2, over the rain's top): dark back lobes, mid body, light top, each lobe nested.
  cloudLobe('cloud_back', 0.82, 2, 1.95),
  cloudLobe('cloud', 0.66, 2, 1.94),
  cloudLobe('cloud_top', 0.42, 2, 1.93),
  ...LOBES.map(([x, z, s, t], i) => carrier(`cloud_carrier_${i}`, t, [x * 0.72, H + (i % 3) * 0.06 - (s > 1 ? 0 : 0.08), z * 0.6], CLOUD.map((c) => c))),
  // Drop carriers: sky point, then the landing a fall later.
  ...DROPS.flatMap(([t, g], i) => [
    carrier(`sky_${i}`, t, [g[0] - DROP[0], g[1] - DROP[1], g[2] - DROP[2]], DROP_SUBS),
    carrier(`ground_${i}`, t + T_FALL, [g[0], 0.02, g[2]], SIZZLE),
  ]),
];

const baseId = (id: string) => (/_carrier_\d+$|^(sky|ground)_\d+$/.test(id) ? 'carrier' : id);

export default defineEffect({
  id: 'aoe/acid_rain',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_END,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'poison',
  elements: { poison: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G[baseId(e.id)]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G[baseId(e.id)]! })),
});
