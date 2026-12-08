// death/pop, toon (neutral, basic): a cartoon pop. The unit's stand-in silhouette (a small hard capsule) flashes white,
// swells a touch and snaps to nothing in about 0.2 s; at the same instant a ring pops on the ground, a puffy cloud
// of lobed grey puffs bursts outward and rises, and a few small stars fly out and fall back. Nothing stays behind.
// The capsule is part of the preview: in a game it is the fallback silhouette when the effect plays without the
// unit's own shrink. Flat hard bands, alpha blended, dark outline bands so it reads on a light floor too.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml neutral ramp, dark to light. */
const N: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOK: Record<string, Gradient> = {
  outline: bandsAt([[0, N[0], 1]]),
  body: bandsAt([[0, '#ffffff', 1], [0.08, N[4], 1], [0.45, N[3], 1], [0.75, N[2], 1]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.5, N[4], 1]]),
  ring_outline: bandsAt([[0, N[0], 1]]),
  ring: bandsAt([[0, N[4], 1], [0.4, N[3], 1], [0.7, N[2], 1]]),
  puffs: bandsAt([[0, N[1], 1], [0.4, '#4a4a52', 1], [0.75, '#34343a', 1]]),
  stars: bandsAt([[0, '#ffffff', 1], [0.12, N[3], 1], [0.4, N[2], 1]]),
};

const LIFE = 0.2;
/** The stand-in: a disc sprite stretched along a tiny downward drift, so it extends up from the ground point. */
const capsule = (size: number): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: LIFE,
  velocity: [0, -0.01, 0], shape: { type: 'point' }, space: 'local',
  sizeOverLifetime: [[0, 1], [0.25, 1.22], [0.5, 1.3], [0.64, 1.38], [0.68, 0], [1, 0]],
  render: { mode: 'stretched', stretch: 100, texture: 'disc', blend: 'alpha', intensity: 1 },
});
const once = { loop: false, rate: 0 } as const;

const emitters: Emitter[] = [
  { id: 'outline', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.62) } as Emitter,
  { id: 'body', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.54) } as Emitter,
  {
    id: 'ring_outline', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.28, speed: 0, size: 1.5, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.95], [0.75, 1.1], [1, 0]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.28, speed: 0, size: 1.38, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.95], [0.75, 1.1], [1, 0]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'puffs', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0.14, count: 6 }], maxParticles: 6,
    lifetime: [0.6, 0.72], speed: [1.2, 1.9], size: [0.46, 0.6], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.3], [0.45, 1.1], [0.75, 0.45], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0.14, count: 1 }], maxParticles: 1,
    lifetime: 0.1, speed: 0, size: 1.1, rotation: 0, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    velocity: [0, 0.3, 0], sizeOverLifetime: [[0, 0.4], [0.35, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'stars', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0.14, count: 8 }], maxParticles: 8,
    lifetime: [0.55, 0.7], speed: [1.8, 2.8], size: [0.22, 0.3], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.6, 0], gravity: 4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'death/pop',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'linger', start: 0.2, end: 0.55 },
    { name: 'dissipation', start: 0.55, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: LOOK } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOK[e.id]! })),
});
