// pickup/magnet_trail, toon (neutral; basic): loose pickups are pulled to the player. Eight small items (a pale gold
// coin face on a dark brown outline disc) lift off the ground round the player one after another, each with a scale pop, and
// fly to the player's chest along curved arcs, alternating sides, each drawing a tapered gold trail. Every arrival pops:
// a white four-point star over a gold backing star, and a thin ring flicks out. When the last item lands a bigger ring
// snaps out at the chest and a small spray of white sparks flies off. Basic tier: small; neutral grey rings, coin gold as
// the one accent, a white core. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Each item is an invisible carrier that flies to its start point and fires the item's bands there; the bands fly with
// one launch velocity and gravity chosen so they meet the chest at the same time (an arc: vx = -x / T,
// vy = g T / 2 + (y_end - y) / T).
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of neutral, dark to light. */
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
/** The items' own accent (coin gold, outside the neutral ramp, like the ammo box's olive), dark to light. */
const GOLD = ['#5a3c10', '#d9a032', '#ffd768', '#fff4cc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const DUR = 1.5;
const CL = 0.04;
const T = 0.5; // flight time of one item
const G = 5; // arc gravity
const CHEST = 1.0;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const R = (texture: 'disc' | 'star' | 'ring_hard', order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** Items: start x, start y, z depth, launch time (phase-relative). Alternating sides, staggered. */
const ITEMS: [number, number, number, number][] = [
  [-1.5, 0.15, 0.3, 0.0], [1.4, 0.25, -0.2, 0.07], [-1.0, 0.1, -0.4, 0.14], [1.65, 0.4, 0.3, 0.21],
  [-1.7, 0.5, 0.0, 0.28], [1.0, 0.1, 0.4, 0.35], [-0.75, 0.2, 0.2, 0.42], [1.25, 0.15, -0.3, 0.49],
];
const LAST = ITEMS[ITEMS.length - 1]![3] + CL + T;
/** Item size over its flight: pops up on lift-off, holds, and shrinks into the chest over the last frames. */
const FLY: [number, number][] = [[0, 0.2], [0.1, 1.3], [0.2, 0.95], [0.3, 1], [0.8, 1], [1, 0.35]];

const build = (p: Palette): Emitter[] => [
  // Items: a carrier per item, then the outline and face bands flying the arc.
  ...ITEMS.flatMap(([x, y, z, at], i) => {
    const vx = -x / T;
    const vz = -z / T;
    const vy = (G * T) / 2 + (CHEST - y) / T;
    return [
      em({
        id: `item${i}_seed`, phase: 'impact', lifetime: CL, size: 0.01, bursts: [{ time: at, count: 1 }], velocity: carry([x, y, z], CL),
        subEmitters: [`item${i}_tr`, `item${i}_o`, `item${i}`].map((emitter) => ({ trigger: 'death' as const, emitter })), colorOverLifetime: HIDDEN, render: R('disc', 0),
      }),
      // Its trail: a tapering grey ribbon on the same arc, under the item.
      em({
        id: `item${i}_tr`, sub: true, lifetime: T, size: 0.26, velocity: [vx, vy, vz], gravity: G,
        colorOverLifetime: bandsAt([[0, GOLD[2], 1], [0.35, GOLD[1], 1]]), sizeOverLifetime: [[0, 0.2], [0.1, 1], [0.8, 1], [1, 0.2]],
        trail: { lifetime: 0.6, width: [[0, 1], [0.4, 0.7], [1, 0.1]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
        render: R('disc', 0),
      }),
      em({
        id: `item${i}_o`, sub: true, lifetime: T, size: 0.42, velocity: [vx, vy, vz], gravity: G,
        colorOverLifetime: bandsAt([[0, GOLD[0], 1]]), sizeOverLifetime: FLY,
        render: R('disc', 1),
      }),
      em({
        id: `item${i}`, sub: true, lifetime: T, size: 0.3, velocity: [vx, vy, vz], gravity: G,
        colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.3, GOLD[2], 1]]), sizeOverLifetime: FLY,
        render: R('disc', 2),
      }),
    ];
  }),
  // Arrivals: a carrier at the chest fires a pop as each item lands.
  em({
    id: 'arrive_seed', phase: 'impact', maxParticles: 10, lifetime: CL, size: 0.01,
    bursts: ITEMS.map(([, , , at]) => ({ time: Math.round((at + T) * 1000) / 1000, count: 1 })), velocity: carry([0, CHEST, 0], CL),
    subEmitters: ['pop_back', 'pop', 'flick'].map((emitter) => ({ trigger: 'death' as const, emitter })), colorOverLifetime: HIDDEN, render: R('disc', 0),
  }),
  em({
    id: 'flick', sub: true, maxParticles: 4, lifetime: 0.2, size: 1.05,
    colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.4, GOLD[2], 1], [0.75, p[2], 0.7]]), sizeOverLifetime: [[0, 0.3], [0.4, 0.85], [1, 1.05]], render: R('ring_hard', 3),
  }),
  em({
    id: 'pop_back', sub: true, maxParticles: 4, lifetime: 0.14, size: 0.85, rotation: 45,
    colorOverLifetime: bandsAt([[0, GOLD[1], 1]]), sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [0.6, 0.8], [1, 0.1]], render: R('star', 4),
  }),
  em({
    id: 'pop', sub: true, maxParticles: 4, lifetime: 0.13, size: 0.64, rotation: 45,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]), sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [0.6, 0.8], [1, 0.1]], render: R('star', 5),
  }),
  // Finale: a bigger ring at the chest and a small spray of sparks when the last item lands.
  em({
    id: 'final_seed', phase: 'impact', lifetime: CL, size: 0.01, bursts: [{ time: Math.round(LAST * 1000) / 1000, count: 1 }], velocity: carry([0, CHEST, 0], CL),
    subEmitters: ['ring_back', 'ring', 'sparks'].map((emitter) => ({ trigger: 'death' as const, emitter })), colorOverLifetime: HIDDEN, render: R('disc', 0),
  }),
  em({
    id: 'ring_back', sub: true, lifetime: 0.4, size: 1.9,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.55, p[1], 0.7], [0.8, p[1], 0.35]]), sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.05]], render: R('ring_hard', 3),
  }),
  em({
    id: 'ring', sub: true, lifetime: 0.4, size: 1.8,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, GOLD[3], 1], [0.6, GOLD[2], 0.8], [0.8, p[2], 0.4]]), sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.05]], render: R('ring_hard', 3),
  }),
  em({
    id: 'sparks', sub: true, maxParticles: 10, lifetime: [0.35, 0.5], size: [0.1, 0.14], speed: [1.8, 2.6], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.1 }, gravity: 4, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, GOLD[2], 1], [0.7, GOLD[1], 1]]), sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.7, 0.85], [1, 0]], render: R('star', 5),
  }),
];
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/magnet_trail',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.6 },
    { name: 'linger', start: 0.6, end: 1.1 },
    { name: 'dissipation', start: 1.1, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(NEUTRAL),
});
