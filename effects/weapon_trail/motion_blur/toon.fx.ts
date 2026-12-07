// weapon_trail/motion_blur, toon: the smear of a very fast swing, drawn as one solid cartoon crescent, not as an
// element. Anticipation: a glint pops on the tip on frame 1 and holds the swing's start. Travel: the tip rides the rig's arc from `from` to `to` and a
// crescent ribbon (FXIR trail) sweeps behind it from frame 2: nested opaque bands on the tip path, a dark outline band,
// the mid body, a light inner band and a near-white edge; pointed at the head, widest a fifth back, a long taper to a point at the tail (a young ribbon is short, so the taper starts near the head).
// The ribbon is drawn only while the tip moves (a stopped tip piles records into a blunt end), so it thins to nothing
// along its whole length before the swing ends (a dead trail keeps its last widths, so it must reach zero first).
// Secondary: small dark-backed sparks shed off the head fly back and fall. Impact: as the swing stops a few short
// dashes shoot straight out of the tip and shrink out. Physical and wind from their ramps, neutral as a cool
// slate ramp. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral as a cool slate ramp. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  neutral: ['#1e2430', '#3c4658', '#66768e', '#a8b6ca', '#eef2f8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.012 },
  { name: 'travel' as const, start: 0.012, end: 0.48 },
  { name: 'impact' as const, start: 0.48, end: 0.5 },
  { name: 'dissipation' as const, start: 0.5, end: 0.53 },
];
const DURATION = 0.53;
const SWING_HEIGHT = 1.0;
const SWING = PHASES[1].end - PHASES[1].start;

type Look = (p: Palette) => Gradient;
const LOOKS: Record<string, Look> = {};
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: Look): Emitter {
  LOOKS[o.id] = look;
  return {
    anchor: 'projectile', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const sprite = (texture: 'star' | 'disc', order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number, order = 0) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, order });

/** A smear ribbon: one particle riding the tip (local space) drawing a ribbon of `len` s, pointed at the head, widest
 * a third back, pointed at the tail; it thins to nothing along its whole length before the tip stops.
 */
const LEN = 0.36;
/** The newest record always draws at the particle's own size, so the particle is small (the pointed head) and the
 * width curve rises to PEAK times it a third back: `size` below is the crescent's widest width. */
const PEAK = 10;
const LIFE = SWING;
function smear(id: string, o: { size: number; len?: number; order: number }, look: Look): Emitter {
  const len = o.len ?? LEN;
  return em({
    id, phase: 'travel', lifetime: LIFE, size: o.size / PEAK,
    trail: { lifetime: len / LIFE, width: [[0, 1], [0.08, 4.5], [0.26, PEAK], [0.48, 8.6], [0.72, 4.6], [0.9, 1.4], [1, 0]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    sizeOverLifetime: [[0, 0.7], [0.1, 1], [0.74, 1], [0.955, 0], [1, 0]],
    render: sprite('disc', o.order),
  }, look);
}
/** Hidden for the first ~0.02 s of the ribbon (a ribbon of a few records folds), then one flat opaque band. */
const shown = (color: string): Gradient => bandsAt([[0, color, 0], [0.03, color, 1]]);

/** The crescent, back to front: a dark outline band (reads on the light background), the mid body, a light inner band,
 * a near-white edge, all on the tip path so they nest as one solid toon crescent. Every band is opaque (no translucent haze), so edges stay hard. */
const fan = [
  smear('rim', { size: 0.56, order: 0 }, (p) => shown(p[0])),
  smear('body', { size: 0.45, order: 1 }, (p) => shown(p[2])),
  smear('inner', { size: 0.27, order: 2, len: LEN * 0.9 }, (p) => shown(p[3])),
  smear('edge', { size: 0.11, order: 4, len: LEN * 0.8 }, (p) => shown(p[4])),
];

/** Hidden carrier shed at the tip: fires the spark pair `k` on its death (same throw, so back and core nest). */
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
const KINDS: [string, [number, number, number]][] = [['a', [-2.2, 1.4, 0.3]], ['b', [-1.4, -1.6, -0.3]], ['c', [-2.8, 0.2, 0]], ['d', [-0.8, 2.0, 0.4]]];
const sparkFx = KINDS.flatMap(([k, v]): Emitter[] => [
  em({ id: `spark_${k}_back`, sub: true, space: 'world', maxParticles: 8, lifetime: 0.13, size: 0.2, velocity: v, gravity: 9,
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.06, 3) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: `spark_${k}`, sub: true, space: 'world', maxParticles: 8, lifetime: 0.13, size: 0.12, velocity: v, gravity: 9,
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.06, 4) }, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
]);
const SHED = Array.from({ length: 8 }, (_, i) => 0.05 + i * 0.03);
const carriers = KINDS.map(([k], i) => em({
  id: `shed_${k}`, phase: 'travel', space: 'world', lifetime: 0.02, size: 0.01, maxParticles: 4,
  bursts: SHED.filter((_, j) => j % KINDS.length === i || (j + 2) % KINDS.length === i).map((time) => ({ time, count: 1 })),
  subEmitters: [`spark_${k}_back`, `spark_${k}`].map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
}, () => hidden));

const emitters: Emitter[] = [
  ...fan,
  ...carriers,
  ...sparkFx,
  // Anticipation: a glint pops on the tip at once (frame 1) and stays where the swing began, shrinking out as the young
  // crescent's tail grows past it (frames 1-5).
  em({ id: 'glint_back', phase: 'anticipation', space: 'world', lifetime: 0.26, size: 0.8, rotation: 0, sizeOverLifetime: [[0, 0.8], [0.08, 1.2], [0.3, 0.7], [0.75, 0.45], [1, 0]], render: sprite('star', 5) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'glint', phase: 'anticipation', space: 'world', lifetime: 0.26, size: 0.6, rotation: 0, sizeOverLifetime: [[0, 0.8], [0.08, 1.2], [0.3, 0.7], [0.75, 0.45], [1, 0]], render: sprite('star', 6) }, (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
  // Impact: short dashes overshoot straight out of the tip in the swing direction (aimed: local +X), shrinking out.
  em({
    id: 'dash_back', phase: 'impact', aim: true, lifetime: 0.05, size: 0.16, speed: [0.2, 0.5], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [3.4, -1.6, 0],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.09, 5),
  }, (p) => bandsAt([[0, p[0], 1]])),
  em({
    id: 'dash', phase: 'impact', aim: true, lifetime: 0.05, size: 0.08, speed: [0.2, 0.5], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [3.4, -1.6, 0],
    sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0]], render: streak(0.09, 6),
  }, (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(p)]))]));
const BASE = ELEMENTS.physical!;

export default defineEffect({
  id: 'weapon_trail/motion_blur',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
