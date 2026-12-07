// cast/overhead_orb, toon (fire, lightning, water, neutral): an energy ball forms high above the caster's raised hands.
// Anticipation: streams of energy rise straight up from the caster's body and narrow into a point overhead, where a
// banded orb (dark outline, saturated body, a lighter band, a near-white heart) grows in three stepped pulses, each a
// small overshoot that settles, with a tilted flat ring around it, like a planet's, that throbs against the orb. Release: the orb swells
// and pops: a six-ray flash (the brightest, biggest frame, the hand-off), a spray of streaks thrown out on all sides and
// the tilted ring flung outward. Dissipation: hot drops rain down from the pop under gravity, bounce on the
// ground and shrink out. The orb and the pop sit overhead on unseen carriers (they fly up from the feet and fire their
// sub emitters on death, bands.ts `carry`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; `neutral` is the tint fallback: a cool slate ramp, not pure grey. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}

const ANTIC = 1.05;
const RELEASE_END = 1.3;
const END = 1.6;
/** Orb height over the caster's feet (m). */
const H = 1.6;
const CARRY_LIFE = 0.05;
const sprite = (texture: 'disc' | 'star' | 'flash' | 'ring_hard') =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const carrier = (id: string, phase: 'anticipation' | 'release', time: number, subs: string[]) =>
  em({
    id, phase, lifetime: CARRY_LIFE, size: 0.01, velocity: carry([0, H, 0], CARRY_LIFE), bursts: [{ time, count: 1 }],
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
  });

/** Orb life: born ~0.04 s in, it ends just after the release starts. Three stepped growth pulses, a swell, the pop. */
const ORB_LIFE = ANTIC + 0.02;
const grow: [number, number][] = [
  [0, 0.1], [0.04, 0.46], [0.1, 0.36], [0.33, 0.4], [0.4, 0.68], [0.46, 0.6], [0.64, 0.64], [0.71, 0.92], [0.77, 0.84],
  [0.9, 0.87], [0.96, 1.12], [1, 0.3],
];
/** The inner band throbs against the orb (bigger when the orb settles). */
const throb: [number, number][] = [
  [0, 0.08], [0.04, 0.3], [0.1, 0.4], [0.33, 0.36], [0.4, 0.58], [0.46, 0.66], [0.64, 0.6], [0.71, 0.82], [0.77, 0.92],
  [0.9, 0.84], [0.96, 1.15], [1, 0.3],
];
const orb = (id: string, size: number, curve: [number, number][]) =>
  em({ id, sub: true, lifetime: ORB_LIFE, size, sizeOverLifetime: curve, render: sprite('disc') });

const look = (p: Palette): Record<string, Gradient> => ({
  carrier_orb: bandsAt([[0, p[2], 0]]),
  carrier_pop: bandsAt([[0, p[2], 0]]),
  streams: bandsAt([[0, p[1], 1], [0.45, p[2], 1], [0.75, p[3], 1]]),
  equator_back: bandsAt([[0, p[0], 0], [0.08, p[0], 0.8]]),
  equator: bandsAt([[0, p[2], 0], [0.08, p[2], 1], [0.9, p[3], 1]]),
  orb_back: bandsAt([[0, p[0], 1]]),
  orb: bandsAt([[0, p[2], 1]]),
  orb_band: bandsAt([[0, p[3], 1]]),
  orb_hot: bandsAt([[0, p[4], 1]]),
  shock: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.8]]),
  spray_back: bandsAt([[0, p[1], 1], [0.6, p[0], 0.8]]),
  spray: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  pop_back: bandsAt([[0, p[1], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.18, p[3], 1], [0.32, p[2], 1]]),
  drops: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

/** Flat ring in its own plane, filled with a held full-alpha cell of `disc`, tilted like a planet's ring. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const TILT: [[number, number], [number, number], [number, number]] = [[16, 16], [0, 0], [-12, -12]];
const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});

/** The pop star: snaps up, holds a beat, then shrinks out over the next two to three frames (no one-frame vanish). */
const POP_CURVE: [number, number][] = [[0, 0.45], [0.12, 1.12], [0.35, 1], [0.7, 0.55], [1, 0]];

/** Pop burst at the orb, `at` s after the pop carrier dies. */
const popBurst = (time = 0) => [{ time, count: 1 }];

// One order; emitters back to front: streams, equator ring outline and ring, the orb bands, the pop on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  carrier('carrier_orb', 'anticipation', 0, ['equator_back', 'equator', 'orb_back', 'orb', 'orb_band', 'orb_hot']),
  // Rising streams: from the caster's body, straight up into the orb; hidden until just under it, so every visible
  // streak runs into the orb (heads end at H) instead of floating detached below it.
  em({
    id: 'streams', phase: 'anticipation', lifetime: [0.37, 0.39], size: [0.17, 0.22], speed: -0.9, rate: 34,
    maxParticles: 20, bursts: [], shape: { type: 'circle', radius: 0.55 }, velocity: [0, 4.3, 0],
    sizeOverLifetime: [[0, 0], [0.55, 0], [0.68, 1], [0.92, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'equator_back', sub: true, lifetime: ORB_LIFE, size: 1, sizeOverLifetime: throb, textureSheet: SOLID, rotation3d: TILT,
    render: flatRing(0.84, 1.04),
  }),
  em({
    id: 'equator', sub: true, lifetime: ORB_LIFE, size: 1, sizeOverLifetime: throb, textureSheet: SOLID, rotation3d: TILT,
    render: flatRing(0.88, 1.0),
  }),
  orb('orb_back', 1.75, grow),
  orb('orb', 1.55, grow),
  orb('orb_band', 1.1, throb),
  orb('orb_hot', 0.58, grow),
  // Release: the pop overhead.
  carrier('carrier_pop', 'release', 0, ['shock', 'spray_back', 'spray', 'pop_back', 'pop', 'drops']),
  em({
    id: 'shock', sub: true, lifetime: 0.34, size: 1, bursts: popBurst(), textureSheet: SOLID, rotation3d: TILT,
    sizeOverLifetime: [[0, 0.9], [0.3, 1.2], [0.8, 1.32], [1, 1.36]], render: flatRing(0.86, 1.0),
  }),
  em({
    id: 'spray_back', sub: true, lifetime: [0.26, 0.32], size: [0.3, 0.36], speed: [4.5, 6], maxParticles: 14,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.2 }, gravity: 4,
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.6, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'spray', sub: true, lifetime: [0.24, 0.3], size: [0.17, 0.21], speed: [4.5, 6], maxParticles: 14,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.2 }, gravity: 4,
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.6, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'pop_back', sub: true, lifetime: 0.46, size: 3.1, rotation: 8, bursts: popBurst(), sizeOverLifetime: POP_CURVE,
    render: sprite('flash'),
  }),
  em({
    id: 'pop', sub: true, lifetime: 0.44, size: 2.6, rotation: 8, bursts: popBurst(), sizeOverLifetime: POP_CURVE,
    render: sprite('flash'),
  }),
  // Dissipation: hot drops rain down from the pop, bounce on the ground and shrink out.
  em({
    id: 'drops', sub: true, lifetime: [0.5, 0.6], size: [0.12, 0.17], speed: [1.2, 2.4], maxParticles: 14,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.3 }, gravity: 9, rotation: [0, 45],
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.4, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.8, 1], [1, 0]], render: sprite('star'),
  }),
];

export default defineEffect({
  id: 'cast/overhead_orb',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'release', start: ANTIC, end: RELEASE_END },
    { name: 'dissipation', start: RELEASE_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
