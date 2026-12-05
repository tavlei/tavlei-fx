// death/ash, toon: a unit burns out and crumbles into ash (fire, basic intensity). A unit-sized stand-in silhouette (a
// tall hard capsule, bitten by burn holes from the first frame) flashes, chars to a flat grey, then crumbles in hard
// noise chunks: four copies with the same noise erode one after another, so every hole is a see-through cut-out with
// a hot and an orange band along its edge (the dark outline goes first, so no dark band is left in a hole). Grey ash flakes lift off and drift down, a few embers wink upward, flat grey puffs rise, and a
// grey ash pile spreads on the ground and outlasts everything. A thin hard ring marks the death on the ground.
// The stand-in is part of the preview: in a game the capsule layers are the fallback silhouette when the effect plays
// without the unit's own dissolve shader. Light-background read: alpha-blended flat bands with a dark outline band.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light; `ash` is the charred body and the ash, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const ASH = ['#2e282c', '#4c4448', '#6f676b', '#958d90'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const p = FIRE;
const LOOK: Record<string, Gradient> = {
  pile: bandsAt([[0, ASH[1], 1], [0.75, ASH[1], 0.7], [0.9, ASH[1], 0.35]]),
  pile_top: bandsAt([[0, ASH[2], 1], [0.75, ASH[2], 0.7], [0.9, ASH[2], 0.35]]),
  puffs: bandsAt([[0, ASH[2], 0.85], [0.5, ASH[1], 0.6], [0.8, ASH[1], 0.3]]),
  outline: bandsAt([[0, ASH[0], 1]]),
  rim: bandsAt([[0, p[4], 1], [0.1, p[2], 1], [0.55, p[1], 1]]),
  rim_hot: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.6, p[2], 1]]),
  body: bandsAt([[0, '#ffffff', 1], [0.05, p[3], 1], [0.12, p[2], 1], [0.2, ASH[1], 1]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.85]]),
  flakes: bandsAt([[0, p[2], 1], [0.15, ASH[3], 1], [0.5, ASH[2], 1], [0.8, ASH[1], 1]]),
  embers: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
};

const LIFE = 1.0; // how long the silhouette takes to crumble
/** The stand-in: a disc sprite stretched along a tiny downward drift, so it extends up from the ground point
 * (length = size + speed x stretch). */
const capsule = (size: number, material: string): Partial<Emitter> & Pick<Emitter, 'render'> => ({
  loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1, speed: 0, size, lifetime: LIFE,
  velocity: [0, -0.01, 0], shape: { type: 'point' }, space: 'local',
  render: { mode: 'stretched', stretch: 100, texture: 'disc', blend: 'alpha', intensity: 1, material },
});
const once = { loop: false, rate: 0 } as const;

// Draw order: the ash pile under everything (order -1), then puffs, the capsule bands (outline, rim, body), the ring,
// flakes and embers.
const emitters: Emitter[] = [
  {
    // Ash pile: a flat grey heap spreads where the unit stood (two bands: a darker rim, a lighter top) and stays.
    id: 'pile', phase: 'linger', anchor: 'source', ...once, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 1.25, speed: 0, size: 1.3, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.3, 0.9], [0.5, 1], [1, 1.02]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'pile_top', phase: 'linger', anchor: 'source', ...once, bursts: [{ time: 0.05, count: 1 }], maxParticles: 1,
    lifetime: 1.2, speed: 0, size: 0.9, rotation: 40, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.3, 0.9], [0.5, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Flat grey puffs rise off the crumbling body.
    id: 'puffs', phase: 'linger', anchor: 'source', loop: true, rate: 7, bursts: [{ time: 0, count: 2 }], maxParticles: 10,
    lifetime: [0.6, 0.75], speed: [0.1, 0.3], size: [0.3, 0.42], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 1.5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Four copies of the capsule with the same noise. The dark outline crumbles first, so no dark band is ever left
  // inside a hole; then the charred body, then a hot band, then an orange band: every hole is a real cut-out (the
  // ground shows through) framed by a two-band glowing edge, hot next to the body and red at the hole.
  { id: 'outline', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.82, 'crumble_outline') } as Emitter,
  { id: 'rim', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.79, 'crumble_rim') } as Emitter,
  { id: 'rim_hot', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.765, 'crumble_hot') } as Emitter,
  { id: 'body', phase: 'impact', anchor: 'source', colorOverLifetime: [], ...capsule(0.74, 'crumble') } as Emitter,
  {
    // A thin hard ring on the ground as the unit goes: the first layer gone.
    id: 'ring_outline', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.24, speed: 0, size: 1.75, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'source', ...once, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
    lifetime: 0.24, speed: 0, size: 1.62, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 0.95], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Ash flakes: small flat chips lift off the body (hot first, then grey), slow and sink, swaying.
    id: 'flakes', phase: 'linger', anchor: 'source', loop: true, rate: 34, bursts: [{ time: 0, count: 8 }], maxParticles: 40,
    lifetime: [0.7, 0.95], speed: [0.2, 0.5], size: [0.07, 0.11], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 2.1, 0], gravity: 2.4,
    noise: { strength: 0.7, frequency: 1.6, scrollSpeed: 0.8, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // A few embers wink upward out of the crumbling body.
    id: 'embers', phase: 'linger', anchor: 'source', loop: true, rate: 12, bursts: [{ time: 0, count: 3 }], maxParticles: 12,
    lifetime: [0.4, 0.55], speed: [0.2, 0.5], size: [0.09, 0.13], rotation: [-30, 30],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 2.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

/** Same noise for every copy; only the dissolve threshold timing differs (later copies erode later). The cut is hard
 * (edge 0): toon chunks, no soft burn. */
const noise = { node: 'noise' as const, scale: 1.1, scroll: [0, 0] as [number, number], octaves: 1 as const, seed: 5 };
const crumble = (from: number, to: number) => ({ nodes: [noise, { node: 'dissolve' as const, from, to, edge: 0, edgeColor: '#000000' }] });

export default defineEffect({
  id: 'death/ash',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.15 },
    { name: 'linger', start: 0.15, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: LOOK } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOK[e.id]! })),
  // Thresholds start above 0, so the silhouette is already bitten at the first frame (a burning body, not an egg).
  materials: {
    crumble_outline: crumble(0.36, 1),
    crumble: crumble(0.3, 0.97),
    crumble_hot: crumble(0.22, 0.92),
    crumble_rim: crumble(0.14, 0.86),
  },
  lights: [{ id: 'ember_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2], [0.5, 1], [1, 0.4]], range: 3 }],
});
