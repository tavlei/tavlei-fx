// splash/paint, toon (water, neutral): a glob of paint bursts over the hit point and splats on the ground.
// Anticipation: a small lobed glob swells up over the hit point. Impact: it bursts with a scale pop (dark rim, mid
// body, pale heart that collapses first) under a six-ray flash, the brightest moment; nine thick paint blobs are flung
// up and out, stretched by speed, and fall back to the ground under gravity. Linger: a spiky splat decal (dark rays and
// rim, mid fill, a lighter glossy inner lobe) spreads under the burst, a flat ring rolls out over it and a few
// satellite dots land around it. Dissipation: the ring goes first, then the rays, rim and gloss shrink back under the
// fill, the fill steps down in alpha and the dots go last. Elevated rig view. The burst sits 0.45 m over the anchor
// through an invisible carrier (a sub emitter is born where its carrier dies). Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Burst height (m) and the anticipation (s): the carrier rises to Y in A and the burst is born where it dies. */
const Y = 0.45;
const A = 0.08;

const look = (p: Palette): Record<string, Gradient> => ({
  carrier: bandsAt([[0, p[2], 0]]),
  dot_carrier: bandsAt([[0, p[2], 0]]),
  swell_rim: bandsAt([[0, p[1], 1]]),
  swell: bandsAt([[0, p[2], 1]]),
  decal_rim: bandsAt([[0, p[1], 1]]),
  decal_edge: bandsAt([[0, p[1], 1]]),
  decal: bandsAt([[0, p[2], 1], [0.7, p[1], 1]]),
  decal_inner: bandsAt([[0, p[3], 1]]),
  tendrils: bandsAt([[0, p[2], 1]]),
  ring_back: bandsAt([[0, p[1], 1]]),
  ring: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.87, p[1], 1]]),
  lobe_carrier: bandsAt([[0, p[2], 0]]),
  lobe_edge: bandsAt([[0, p[1], 1]]),
  lobe: bandsAt([[0, p[2], 1]]),
  dots: bandsAt([[0, p[2], 1]]),
  burst_rim: bandsAt([[0, p[1], 1]]),
  burst: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]),
  burst_heart: bandsAt([[0, p[4], 1], [0.7, p[3], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  blobs: bandsAt([[0, p[3], 1], [0.15, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.water!;

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}

const sub = { sub: true, phase: undefined } as const;
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
type Tex = 'disc' | 'puff' | 'flash' | 'ring_hard' | 'star' | 'streak';
const sprite = (texture: Tex) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const flat = (texture: Tex, order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** Ring size over the main ring's life L: fast out, then it keeps growing with an ease-out until it dies (never
 * shrinks). The ring is two concentric bands (main, dark back) on the same curve in time; `shell` cuts the
 * curve for a band that lives `l` of the ring's `L`, so the bands drop one per frame and the ring thins before it goes. */
const RING_L = 0.83;
const RING: [number, number][] = [[0, 0.25], [0.15, 0.7], [0.4, 0.9], [0.7, 1.05], [1, 1.15]];
function ringAt(t: number): number {
  for (let i = 1; i < RING.length; i++) {
    const [t0, v0] = RING[i - 1]!;
    const [t1, v1] = RING[i]!;
    if (t <= t1) return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
  }
  return RING[RING.length - 1]![1];
}
const shell = (l: number): [number, number][] => {
  const f = l / RING_L;
  return [...RING.filter(([t]) => t < f).map(([t, v]): [number, number] => [t / f, v]), [1, ringAt(f)]];
};
const pop: [number, number][] = [[0, 0.5], [0.15, 1.2], [0.4, 1], [1, 0.3]];

// Draw order: decal rays, edge and dots (-2) under the fill, its glossy lobe and the ring (-1); the burst body (1) over
// its rim, the heart and the flash (2) on top; else emitter order.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Splat decal on the ground: spreads fast as the blobs land and holds. Every layer stays opaque; the rays, the dark
  // edge and the gloss shrink back under the fill and die first, then the fill alone fades in alpha steps.
  em({
    id: 'decal_rim', phase: 'impact', lifetime: 0.8, size: 1.6, rotation: [0, 360], bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.16, 1.08], [0.3, 1], [0.7, 1.04], [1, 0.4]], render: flat('flash', -2),
  }),
  em({
    id: 'decal_edge', phase: 'impact', lifetime: 0.92, size: 0.98, rotation: [0, 360], bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.16, 1.06], [0.3, 1], [0.7, 1.05], [1, 0.8]], render: flat('puff', -2),
  }),
  em({
    id: 'decal', phase: 'impact', lifetime: 1.15, size: 0.85, rotation: [0, 360], bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.12, 1.06], [0.25, 1], [0.55, 1.05], [0.75, 0.92], [1, 0]], render: flat('puff', -1),
  }),
  // Tendrils: four tapered paint tongues of different lengths and angles under the pool.
  em({
    id: 'tendrils', phase: 'impact', lifetime: [0.6, 0.72], size: [1.1, 1.75], rotation: [0, 360], maxParticles: 6,
    bursts: [{ time: 0.08, count: 4 }], sizeOverLifetime: [[0, 0.2], [0.18, 1.08], [0.3, 1], [0.75, 0.95], [1, 0]],
    render: flat('streak', -2),
  }),
  // Gloss: a lighter off-centre lobe on the wet paint, gone a little before the pool.
  em({
    id: 'decal_inner', phase: 'impact', lifetime: 0.55, size: 0.42, rotation: [0, 360], bursts: [{ time: 0.1, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.1], [0.3, 1], [0.7, 0.8], [1, 0]], render: flat('puff', -1),
  }),
  // Ring: a mid band over a dark back band snaps out over the splat and keeps rolling outward; the back band goes,
  // then the mid band steps down to dark and goes, one step per frame, before the pool.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.6, size: 1.58, bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: shell(0.6), render: flat('ring_hard', -1),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: RING_L, size: 1.5, bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: RING, render: flat('ring_hard', -1),
  }),
  // Lobes: invisible drops land at uneven distances and lay round paint lobes (dark edge, mid fill) that bulge the
  // pool and break the ring into a lumpy splat edge; they shrink away before the pool.
  em({
    id: 'lobe_carrier', phase: 'impact', lifetime: 1, size: 0.01, speed: [1.9, 2.3], velocity: [0, 1.7, 0], gravity: 15, maxParticles: 8,
    bursts: [{ time: 0.04, count: 6 }], shape: { type: 'sphere', radius: 0.05 },
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }, subEmitters: deathOf('lobe_edge', 'lobe'), render: sprite('disc'),
  }),
  em({
    id: 'lobe_edge', ...sub, lifetime: 0.55, size: 0.3, maxParticles: 8,
    sizeOverLifetime: [[0, 0.3], [0.12, 1.12], [0.25, 1], [0.7, 0.9], [1, 0]], render: flat('disc', -2),
  }),
  em({
    id: 'lobe', ...sub, lifetime: 0.55, size: 0.23, maxParticles: 8,
    sizeOverLifetime: [[0, 0.3], [0.12, 1.12], [0.25, 1], [0.7, 0.9], [1, 0]], render: flat('disc', -1),
  }),
  // Carrier: invisible, it puts the burst at the burst height.
  em({ id: 'carrier', phase: 'anticipation', lifetime: A, size: 0.01, velocity: [0, Y / A, 0], subEmitters: deathOf('burst_rim', 'burst', 'burst_heart', 'flash', 'blobs'), render: sprite('disc') }),
  // Anticipation: a lobed glob swells over the hit point (on the ground anchor it rides up with the carrier).
  em({
    id: 'swell_rim', phase: 'anticipation', lifetime: A, size: 0.4, velocity: [0, Y / A, 0],
    sizeOverLifetime: [[0, 0.3], [1, 1]], render: sprite('puff'),
  }),
  em({
    id: 'swell', phase: 'anticipation', lifetime: A, size: 0.31, velocity: [0, Y / A, 0],
    sizeOverLifetime: [[0, 0.3], [1, 1]], render: sprite('puff'),
  }),
  // The burst: a lobed glob in three bands pops past full size; the pale heart collapses first.
  em({ id: 'burst_rim', ...sub, lifetime: 0.18, size: 0.9, rotation: 15, sizeOverLifetime: pop, render: sprite('puff') }),
  em({ id: 'burst', ...sub, lifetime: 0.16, size: 0.74, rotation: -10, sizeOverLifetime: pop, render: { ...sprite('puff'), order: 1 } }),
  em({ id: 'burst_heart', ...sub, lifetime: 0.13, size: 0.47, rotation: 40, sizeOverLifetime: pop, render: { ...sprite('puff'), order: 2 } }),
  // Blobs: thick paint blobs flung up and out; they arc down under gravity and vanish where they hit the ground.
  em({
    id: 'blobs', ...sub, lifetime: 1.2, size: [0.17, 0.23], speed: [2.4, 3.0], velocity: [0, 1.6, 0], gravity: 15, maxParticles: 12,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.12 },
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    sizeOverLifetime: [[0, 0.6], [0.08, 1.15], [0.5, 1], [1, 0.45]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Dot carriers: invisible drops thrown out from the hit point; each lays a flat dot where it lands.
  em({
    id: 'dot_carrier', phase: 'impact', lifetime: 1, size: 0.01, speed: [1.5, 1.9], velocity: [0, 2.4, 0], gravity: 15, maxParticles: 8,
    bursts: [{ time: 0.04, count: 6 }], shape: { type: 'sphere', radius: 0.05 },
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 }, subEmitters: deathOf('dots'), render: sprite('disc'),
  }),
  // Dots: each drop leaves a flat dot where it lands; they hold beside the splat and shrink away after the pool.
  em({
    id: 'dots', ...sub, lifetime: [0.6, 0.68], size: [0.13, 0.17], maxParticles: 12,
    sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.2, 1], [0.8, 0.95], [1, 0.3]], render: flat('disc', -2),
  }),
  // Flash: a six-ray burst on top for one or two frames, the brightest moment.
  em({ id: 'flash', ...sub, lifetime: 0.14, size: 1.05, rotation: 8, sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.4]], render: { ...sprite('flash'), order: 2 } }),
];

export default defineEffect({
  id: 'splash/paint',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: A },
    { name: 'impact', start: A, end: 0.25 },
    { name: 'linger', start: 0.25, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.4 },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
