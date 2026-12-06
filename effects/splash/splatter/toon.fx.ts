// splash/splatter, toon (blood, poison): a hit that bursts a blob of liquid into a radial spray and a splat decal.
// Anticipation: a small lobed blob swells over the hit point. Impact: it bursts with a scale pop (dark rim, mid body,
// pale heart that collapses first) and a six-ray flash; a dozen fat blobs fly out in all directions, stretched by
// speed and arc down to the ground. Linger: a spiky splat decal (dark rays and rim, mid fill, a lighter wet inner band)
// spreads under the burst with a few satellite dots; poison also boils a few bubbles up out of the pool. Dissipation: its rim and
// inner band shrink under the fill, the fill fades in alpha steps and a few dots stay. Elevated rig view. The burst sits 0.5 m over the anchor through an invisible carrier (a sub emitter is
// born where its carrier dies). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; `bubbles` says whether the element boils (poison) or not (blood). */
const RAMPS: Record<string, { p: Palette; bubbles: boolean }> = {
  blood: { p: ['#1e0408', '#6e0a14', '#b8142a', '#f0506a', '#ffd0d6'], bubbles: false },
  poison: { p: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'], bubbles: true },
  neutral: { p: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'], bubbles: false },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Burst height (m) and the anticipation (s): the carrier rises to Y in A and the burst is born where it dies. */
const Y = 0.5;
const A = 0.08;

const look = ({ p, bubbles }: { p: Palette; bubbles: boolean }): Record<string, Gradient> => ({
  carrier: bandsAt([[0, p[2], 0]]),
  swell_rim: bandsAt([[0, p[1], 1]]),
  swell: bandsAt([[0, p[2], 1]]),
  decal_rim: bandsAt([[0, p[1], 1]]),
  decal_edge: bandsAt([[0, p[1], 1]]),
  decal: bandsAt([[0, p[2], 1], [0.72, p[2], 0.65], [0.86, p[2], 0.3]]),
  decal_inner: bandsAt([[0, p[4], 1], [0.12, p[3], 1]]),
  dots: bandsAt([[0, p[2], 1]]),
  bubbles: bubbles ? bandsAt([[0, p[3], 1], [0.3, p[2], 1]]) : bandsAt([[0, p[2], 0]]),
  burst_rim: bandsAt([[0, p[1], 1]]),
  burst: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]),
  burst_heart: bandsAt([[0, p[4], 1], [0.7, p[3], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  blobs: bandsAt([[0, p[3], 1], [0.15, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.blood!;

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}

const sub = { sub: true, phase: undefined } as const;
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
type Tex = 'disc' | 'puff' | 'flash' | 'ring_hard' | 'star';
const sprite = (texture: Tex) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const flat = (texture: Tex, order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const pop: [number, number][] = [[0, 0.5], [0.15, 1.2], [0.4, 1], [1, 0.3]];

// Draw order: decal rays, edge and dots (-2) under the decal fill and its lighter inner band (-1); the burst body (1) over its rim, the heart and the
// flash (2) on top; else emitter order.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Splat decal on the ground: spreads fast as the blobs land and holds. Every layer stays opaque; the rays, the dark
  // edge and the wet inner band shrink back under the fill and die first, then the fill alone fades in alpha steps
  // (no translucent layers stacked over each other during the fade).
  em({
    id: 'decal_rim', phase: 'impact', lifetime: 0.9, size: 1.9, rotation: 12, bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.16, 1.06], [0.33, 1], [0.75, 0.9], [1, 0.42]], render: flat('flash', -2),
  }),
  em({
    id: 'decal_edge', phase: 'impact', lifetime: 0.9, size: 1.16, rotation: 30, bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.16, 1.06], [0.33, 1], [0.75, 0.95], [1, 0.78]], render: flat('puff', -2),
  }),
  em({
    id: 'decal', phase: 'impact', lifetime: 1.2, size: 1.0, rotation: 30, bursts: [{ time: 0.08, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.12, 1.06], [0.25, 1], [0.7, 0.95], [1, 0.45]], render: flat('puff', -1),
  }),
  // Wet sheen: a lighter inner band, off-centre lobes, gone a little before the pool.
  em({
    id: 'decal_inner', phase: 'impact', lifetime: 0.8, size: 0.5, rotation: 75, bursts: [{ time: 0.1, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.12, 1.1], [0.25, 1], [0.7, 0.9], [1, 0.2]], render: flat('puff', -1),
  }),
  // Satellite dots beside the splat: droplets that stay on the ground after the pool is gone.
  em({
    id: 'dots', phase: 'impact', lifetime: [1.4, 1.5], size: [0.09, 0.15], maxParticles: 8, bursts: [{ time: 0.12, count: 6 }],
    shape: { type: 'sphere', radius: 0.75 }, sizeOverLifetime: [[0, 0.2], [0.08, 1.1], [0.2, 1], [1, 0.8]], render: flat('disc', -2),
  }),
  // Carrier: invisible, it puts the burst at the burst height.
  em({ id: 'carrier', phase: 'anticipation', lifetime: A, size: 0.01, velocity: [0, Y / A, 0], subEmitters: deathOf('burst_rim', 'burst', 'burst_heart', 'flash', 'blobs'), render: sprite('disc') }),
  // Anticipation: a lobed blob swells over the hit point (on the ground anchor it rides up with the carrier).
  em({
    id: 'swell_rim', phase: 'anticipation', lifetime: A, size: 0.46, velocity: [0, Y / A, 0],
    sizeOverLifetime: [[0, 0.3], [1, 1]], render: sprite('puff'),
  }),
  em({
    id: 'swell', phase: 'anticipation', lifetime: A, size: 0.36, velocity: [0, Y / A, 0],
    sizeOverLifetime: [[0, 0.3], [1, 1]], render: sprite('puff'),
  }),
  // Bubbles (poison only): a few rings boil up out of the pool and pop.
  em({
    id: 'bubbles', phase: 'linger', lifetime: [0.35, 0.45], size: [0.22, 0.3], maxParticles: 8, velocity: [0, 0.7, 0],
    bursts: [{ time: 0, count: 2 }, { time: 0.15, count: 2 }, { time: 0.3, count: 2 }], shape: { type: 'sphere', radius: 0.35 },
    sizeOverLifetime: [[0, 0.3], [0.6, 1], [0.8, 1.25], [1, 0]], render: sprite('ring_hard'),
  }),
  // The burst: a lobed blob in three bands pops past full size; the pale heart collapses first.
  em({ id: 'burst_rim', ...sub, lifetime: 0.24, size: 1.05, rotation: 15, sizeOverLifetime: pop, render: sprite('puff') }),
  em({ id: 'burst', ...sub, lifetime: 0.22, size: 0.86, rotation: -10, sizeOverLifetime: pop, render: { ...sprite('puff'), order: 1 } }),
  em({ id: 'burst_heart', ...sub, lifetime: 0.17, size: 0.55, rotation: 40, sizeOverLifetime: pop, render: { ...sprite('puff'), order: 2 } }),
  // Blobs: fat drops flung out in every direction; they arc down under gravity and vanish where they hit the ground.
  em({
    id: 'blobs', ...sub, lifetime: 1.2, size: [0.15, 0.22], speed: [1.8, 2.7], velocity: [0, 0.9, 0], gravity: 15, maxParticles: 16,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.15 },
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    sizeOverLifetime: [[0, 0.6], [0.08, 1.15], [0.5, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Flash: a six-ray burst on top for one or two frames, the brightest moment.
  em({ id: 'flash', ...sub, lifetime: 0.14, size: 1.25, rotation: 8, sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.4]], render: { ...sprite('flash'), order: 2 } }),
];

export default defineEffect({
  id: 'splash/splatter',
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
  defaultElement: 'blood',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
