// status/wet, toon, water: a soaked unit. Loop: drops bead up on the body (outlined blue discs with a near-white
// highlight swell in place), let go and fall; where each lands it throws a small splash crown (an upturned crescent on
// a dark outline crescent, two flecks) and a ripple ring that thins out on a flat puddle round the feet. Pale sheen
// strokes slide down the body. The puddle is a stack of overlapping flat discs relaid on a beat, so it holds still
// through the loop seam. Proc (wet starts): a splash: blobs of water burst off the body and fall, a near-white flash
// and a big ripple. Outro: the last drops shake off sideways and the puddle shrinks and pales. Basic tier: small, low
// saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of water, dark to light. */
const WATER: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = (c: string): Gradient => [{ t: 0, color: c, a: 0 }, { t: 1, color: c, a: 0 }];

const LOOP_END = 1.8;
const END = 2.5;
const CARRY = 0.05;
/** Ground under the unit, relative to the body centre (source). */
const GROUND = -1;
const G = 9;
/** Drops: carriers land them over the body on a beat that divides the loop. */
const DROP_BEAT = 0.1;
const beats = (step: number, offset = 0, count = 1) =>
  Array.from({ length: Math.round(LOOP_END / step) }, (_, i) => ({ time: +(offset + i * step).toFixed(3), count }));
/** A drop swells in place (slow start: low gravity is not possible, so it starts tiny and grows as it slips). */
const DROP_SIZE: [number, number][] = [[0, 0.2], [0.18, 1.15], [0.26, 1], [1, 0.9]];
const PUDDLE_SIZE: [number, number][] = [[0, 0.5], [0.3, 1], [0.75, 1], [1, 0.55]];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const flat = (o: { order?: number; texture?: 'disc' | 'ring_hard' } = {}) =>
  ({ mode: 'horizontal' as const, texture: o.texture ?? 'disc', blend: 'alpha' as const, intensity: 1, order: o.order });
const sprite = (texture: 'disc' | 'crescent' | 'flash' | 'puff' | 'star', order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** A drop is round while it beads up and pulls into a teardrop as it falls (stretched along its speed). */
const tear = (order: number) => ({ mode: 'stretched' as const, stretch: 0.035, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order });
const LANDS = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 };

const build = (p: Palette): Emitter[] => [
  // ---- Puddle: flat outlined discs on the ground, relaid every 0.3 s and living 0.9 s, so three overlap at once; after
  // the loop the last ones shrink away.
  em({
    id: 'puddle_carrier', phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, bursts: beats(0.3),
    velocity: carry([0, GROUND + 0.01, 0], CARRY), colorOverLifetime: hidden(p[1]),
    subEmitters: ['puddle_ol', 'puddle', 'puddle_hi'].map((e) => ({ trigger: 'death' as const, emitter: e })),
    render: sprite('disc'),
  }),
  em({ id: 'puddle_ol', sub: true, lifetime: 0.9, size: 1.3, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: PUDDLE_SIZE,
    colorOverLifetime: bandsAt([[0, p[1], 1]]), render: flat({ order: -3 }) }),
  em({ id: 'puddle', sub: true, lifetime: 0.9, size: 1.18, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: PUDDLE_SIZE,
    colorOverLifetime: bandsAt([[0, p[3], 1]]), render: flat({ order: -2 }) }),
  em({ id: 'puddle_hi', sub: true, lifetime: 0.9, size: 0.5, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: PUDDLE_SIZE,
    colorOverLifetime: bandsAt([[0, p[4], 1]]), render: flat({ order: -1 }) }),
  // ---- Drops: a carrier lands each one on the body; outline, body and highlight bead up there together and fall.
  em({
    id: 'drop_carrier', phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, maxParticles: 4, bursts: beats(DROP_BEAT),
    shape: { type: 'circle', radius: 0.001 }, speed: [6, 17],
    velocity: carry([0, -0.15, 0], CARRY), colorOverLifetime: hidden(p[1]),
    subEmitters: ['drop_ol', 'drop', 'drop_hi'].map((e) => ({ trigger: 'death' as const, emitter: e })),
    render: sprite('disc'),
  }),
  em({ id: 'drop_ol', sub: true, lifetime: 1, size: 0.2, maxParticles: 12, bursts: [{ time: 0, count: 1 }], gravity: G, collision: LANDS,
    sizeOverLifetime: DROP_SIZE, colorOverLifetime: bandsAt([[0, p[1], 1]]), render: tear(1) }),
  em({ id: 'drop', sub: true, lifetime: 1, size: 0.15, maxParticles: 12, bursts: [{ time: 0, count: 1 }], gravity: G, collision: LANDS,
    sizeOverLifetime: DROP_SIZE, colorOverLifetime: bandsAt([[0, p[3], 1]]), render: tear(1) }),
  em({ id: 'drop_hi', sub: true, lifetime: 1, size: 0.06, maxParticles: 12, bursts: [{ time: 0, count: 1 }], gravity: G, collision: LANDS,
    sizeOverLifetime: DROP_SIZE, colorOverLifetime: bandsAt([[0, p[4], 1]]), render: tear(1) }),
  // Splash crowns on the puddle, on the drops' beat as they land (sub emitters chain one level deep, so a drop cannot
  // fire them itself): a carrier is thrown out low and slammed onto the ground, then an upturned crescent pops up and
  // sinks there, two flecks hop and a ripple thins out.
  em({
    id: 'crown_carrier', phase: 'loop', loop: true, lifetime: 0.12, size: 0.01, maxParticles: 4, bursts: beats(DROP_BEAT, 0.075),
    shape: { type: 'circle', radius: 0.001 }, speed: [0.5, 4], gravity: 200, velocity: [0, -0.6, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 }, colorOverLifetime: hidden(p[1]),
    subEmitters: ['crown_ol', 'crown', 'flecks', 'ripple'].map((e) => ({ trigger: 'death' as const, emitter: e })),
    render: sprite('disc'),
  }),
  em({ id: 'crown_ol', sub: true, lifetime: 0.24, size: 0.3, maxParticles: 8, bursts: [{ time: 0, count: 1 }], rotation: 180,
    velocity: [0, 0.25, 0], sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 1], [1, 0.3]],
    colorOverLifetime: bandsAt([[0, p[1], 1]]), render: sprite('crescent', 2) }),
  em({ id: 'crown', sub: true, lifetime: 0.24, size: 0.22, maxParticles: 8, bursts: [{ time: 0, count: 1 }], rotation: 180,
    velocity: [0, 0.25, 0], sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 1], [1, 0.3]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1]]), render: sprite('crescent', 2) }),
  em({ id: 'flecks', sub: true, lifetime: [0.22, 0.3], size: [0.04, 0.055], speed: [1.2, 1.8], maxParticles: 16,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'cone', angle: 40, radius: 0.04 }, gravity: G,
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]], colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: sprite('disc', 2) }),
  em({ id: 'ripple', sub: true, lifetime: 0.4, size: 0.55, maxParticles: 8, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.02, 0],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.85], [1, 1.15]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 0.85], [0.7, p[3], 0.45]]), render: flat({ texture: 'ring_hard', order: -1 }) }),
  // ---- Sheen: pale strokes slide down the body on a mid-blue backing stroke (same carrier, same path).
  em({
    id: 'sheen_carrier', phase: 'loop', loop: true, lifetime: CARRY, size: 0.01, maxParticles: 4, bursts: beats(0.2, 0.1),
    shape: { type: 'circle', radius: 0.001 }, speed: [3, 12],
    velocity: carry([0, -0.05, 0], CARRY), colorOverLifetime: hidden(p[1]),
    subEmitters: ['sheen_back', 'sheen'].map((e) => ({ trigger: 'death' as const, emitter: e })),
    render: sprite('disc'),
  }),
  ...(['sheen_back', 'sheen'] as const).map((id): Emitter => em({
    id, sub: true, lifetime: 0.6, size: id === 'sheen' ? 0.05 : 0.09, maxParticles: 6, bursts: [{ time: 0, count: 1 }],
    velocity: [0, -0.45, 0],
    sizeOverLifetime: [[0, 0], [0.15, 1.15], [0.3, 1], [0.8, 1], [1, 0]],
    colorOverLifetime: id === 'sheen' ? bandsAt([[0, p[4], 1], [0.55, p[3], 1]]) : bandsAt([[0, p[2], 1]]),
    render: { mode: 'stretched', stretch: id === 'sheen' ? 0.45 : 0.5, texture: 'disc', blend: 'alpha', intensity: 1, order: id === 'sheen' ? 1 : 0 },
  })),
  // ---- Proc: the splash. Blobs burst off the body and fall, a near-white flash, a big ripple on the ground.
  em({
    id: 'splash', phase: 'proc', lifetime: [0.5, 0.6], size: [0.16, 0.22], speed: [2.2, 3.2], maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.3 }, gravity: G, velocity: [0, 1.4, 0],
    sizeOverLifetime: [[0, 0.5], [0.12, 1.2], [0.3, 1], [1, 0.4]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 1]]), render: sprite('disc', 2),
  }),
  em({
    id: 'splash_flash', phase: 'proc', lifetime: 0.14, size: 1.5, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 10,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.6]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.85]]), render: sprite('flash', 3),
  }),
  em({
    id: 'splash_carrier', phase: 'proc', lifetime: CARRY, size: 0.01, maxParticles: 1, bursts: [{ time: 0.05, count: 1 }],
    velocity: carry([0, GROUND + 0.02, 0], CARRY), colorOverLifetime: hidden(p[1]),
    subEmitters: [{ trigger: 'death', emitter: 'splash_ripple' }],
    render: sprite('disc'),
  }),
  em({ id: 'splash_ripple', sub: true, lifetime: 0.45, size: 2.4, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [1, 1.1]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 0.9], [0.55, p[2], 0.65], [0.8, p[2], 0.4]]), render: flat({ texture: 'ring_hard' }) }),
  // ---- Outro: the last drops shake off sideways; the puddle dries (a smaller, paler disc that shrinks away).
  em({
    id: 'shake', phase: 'outro', lifetime: [0.4, 0.5], size: [0.08, 0.11], speed: [1.6, 2.2], maxParticles: 8,
    bursts: [{ time: 0.02, count: 6 }], shape: { type: 'circle', radius: 0.3 }, gravity: G * 0.8, velocity: [0, 0.8, 0],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.7]]), render: sprite('disc', 1),
  }),
  em({
    id: 'dry_carrier', phase: 'outro', lifetime: CARRY, size: 0.01, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    velocity: carry([0, GROUND + 0.01, 0], CARRY), colorOverLifetime: hidden(p[1]),
    subEmitters: [{ trigger: 'death', emitter: 'dry' }],
    render: sprite('disc'),
  }),
  em({ id: 'dry', sub: true, lifetime: 0.65, size: 1.1, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    colorOverLifetime: bandsAt([[0, p[3], 0.6], [0.5, p[3], 0.35]]), render: flat({ order: -3 }) }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/wet',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: grads(WATER) } },
  emitters: build(WATER),
});
