// weapon_trail/motion_blur, toon: the smear of a very fast swing, drawn as one solid cartoon crescent, not as an
// element. Anticipation: a glint pops on the tip on frame 1 and holds the swing's start. Travel: the tip rides the rig's arc from `from` to `to` and a
// crescent ribbon (FXIR trail) sweeps behind it from frame 2: nested opaque bands on the tip path, a dark outline band,
// the mid body and a wide near-white inner band; a sharp tip at the head, a fat belly a quarter back, a long taper
// to a point at the tail: one clean swoosh. The ribbon is drawn only while the tip moves (a stopped tip piles records
// into a blunt end), so it holds full width to frame 9 and then shrinks out as a whole over frames 9-11.
// Secondary: one fat dark-backed star spark shed off the tip on each of frames 6-10, thrown off the arc, shrinking out. Physical and wind from their ramps, neutral as a cool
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
/** The ribbon particle outlives the swing (past the effect's end), so the ribbon is never cut by the particle's death:
 * after the tip stops, its tail collapses toward the head while the whole swoosh shrinks out (frames 10-12). */
const LIFE = DURATION - PHASES[1].start + 0.05;
/** Size keys in seconds since the travel start, mapped to the particle's life. */
const at = (keys: [number, number][]): [number, number][] => keys.map(([t, v]) => [Math.min(1, t / LIFE), v]);
/** Width over the ribbon (head u = 0 to tail u = 1), in units of the particle size: a sharp tip, a fat belly a quarter
 * back and a long taper to a point at the tail: one clean crescent swoosh. */
/** The head tapers over several records (a smooth, rounded point: no hairline spike, no stepped fray). */
const SWOOSH: [number, number][] = [[0, 1.8], [0.04, 3.4], [0.1, 5.6], [0.2, 8.2], [0.3, PEAK], [0.48, 8.6], [0.68, 5.2], [0.86, 2], [1, 0]];
/** Early frames: a thin open sliver that fattens into the crescent (frames 2-7), full width frames 8-9. */
// Rendered frame centres in these keys (tuned on the renders): frame 9 ~0.34, 10 ~0.375, 11 ~0.41, 12 ~0.45; each
// longer copy goes between two frames (a ~0.01 s cut, never caught as a thin hairline).
const GROW: [number, number][] = [[0, 0.2], [0.18, 0.28], [0.23, 0.5], [0.27, 0.85], [0.3, 1]];
/** The tail collapses to the head over frames 10-12: three nested copies of the ribbon, each shorter one hidden under
 * the longer, and each longer one shrinks away between two frames, so frame 9 shows the full crescent, frame 10 a
 * half-length one, frame 11 a short one and frame 12 a small tip (no hairline arc, no one-frame vanish). */
const MAIN_SIZE = at([...GROW, [0.352, 1], [0.362, 0], [LIFE, 0]]);
const MID_SIZE = at([...GROW, [0.39, 1], [0.4, 0], [LIFE, 0]]);
const TIP_SIZE = at([...GROW, [0.43, 1], [0.47, 0.6], [0.5, 0], [LIFE, 0]]);
const TIP_W: [number, number][] = [[0, 1.4], [0.15, 3], [0.45, 3.6], [0.75, 2.4], [1, 0]];
function smear(id: string, o: { size: number; len?: number; order: number; part?: 'mid' | 'tip' }, look: Look): Emitter {
  const len = o.len ?? LEN;
  return em({
    id, phase: 'travel', lifetime: LIFE, size: o.size / PEAK,
    trail: { lifetime: len / LIFE, width: o.part === 'tip' ? TIP_W : SWOOSH, colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    // The width curve spans the ribbon's current length, so a young short ribbon at full width is a fat leaf: the width
    // grows with the ribbon's length (a thin sliver that fattens into the crescent). Full width to frame 9, then the
    // whole swoosh shrinks out over frames 9-11. It must reach 0 before the particle dies: a dead trail keeps its last
    // widths (a hairline arc).
    // Frames (centres, s since travel start): 4 0.143, 6 0.231, 9 0.363, 10 0.408, 11 0.452, 12 0.496. A thin open
    // sliver early (frames 2-6), full width by frame 8, then shrinks out over frames 10-12 to a small tip in 12.
    sizeOverLifetime: o.part === 'tip' ? TIP_SIZE : o.part === 'mid' ? MID_SIZE : MAIN_SIZE,
    render: sprite('disc', o.order),
  }, look);
}
/** Hidden for the first ~0.02 s of the ribbon (a ribbon of a few records folds), then one flat opaque band. */
const shown = (color: string): Gradient => bandsAt([[0, color, 0], [0.03, color, 1]]);

/** The crescent, back to front: a dark outline band (reads on the light background), the mid body and a wide
 * near-white inner band (no thin centre line: it read as a feather's shaft), all on the tip path so they nest as one
 * solid toon crescent. Every band is opaque (no translucent haze), so edges stay hard. */
const fan = [
  smear('rim', { size: 0.7, order: 0 }, (p) => shown(p[0])),
  smear('body', { size: 0.58, order: 1 }, (p) => shown(p[2])),
  smear('inner', { size: 0.4, order: 2, len: LEN * 0.9 }, (p) => shown(p[4])),
  smear('mid_rim', { size: 0.7 * 0.72, order: 0, len: LEN * 0.5, part: 'mid' }, (p) => shown(p[0])),
  smear('mid_body', { size: 0.58 * 0.72, order: 1, len: LEN * 0.5, part: 'mid' }, (p) => shown(p[2])),
  smear('mid_inner', { size: 0.4 * 0.72, order: 2, len: LEN * 0.45, part: 'mid' }, (p) => shown(p[4])),
  smear('tip_rim', { size: 0.7 * 1.2, order: 0, len: 0.1, part: 'tip' }, (p) => shown(p[0])),
  smear('tip_body', { size: 0.58 * 1.2, order: 1, len: 0.1, part: 'tip' }, (p) => shown(p[2])),
  smear('tip_inner', { size: 0.4 * 1.2, order: 2, len: 0.09, part: 'tip' }, (p) => shown(p[4])),
];

/** Tip sparks: one fat four-point star shed from the tip on each of frames 6-10 (burst times from the travel start),
 * thrown off the arc and shrinking out. Each star spawns (on birth) a dark star under it with the same point, motion,
 * life and size curve, so it reads on the light background. Drawn under the crescent: a newborn star at the head
 * hides inside it (no frayed head) and shows once thrown clear. [id, velocity, burst times]. */
const SPARKS: [string, [number, number, number], number[]][] = [
  ['tip_a', [-1.8, 2.0, 0.2], [0.231, 0.32, 0.408]],
  ['tip_b', [-1.4, -1.8, -0.2], [0.276, 0.364]],
];
const SPARK_CURVE: [number, number][] = [[0, 0.5], [0.15, 1.2], [0.5, 1], [1, 0]];
const sparkFx = SPARKS.flatMap(([id, velocity, times]): Emitter[] => [
  em({ id: `${id}_back`, sub: true, space: 'world', maxParticles: 3, lifetime: 0.15, size: 0.3, velocity, gravity: 2,
    sizeOverLifetime: SPARK_CURVE, render: sprite('star', -2) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id, phase: 'travel', space: 'world', maxParticles: 3, lifetime: 0.15, size: 0.21, velocity, gravity: 2,
    bursts: times.map((time) => ({ time, count: 1 })), subEmitters: [{ trigger: 'birth', emitter: `${id}_back` }],
    sizeOverLifetime: SPARK_CURVE, render: sprite('star', -1) }, (p) => bandsAt([[0, p[4], 1], [0.35, p[3], 1]])),
]);

const emitters: Emitter[] = [
  ...fan,
  ...sparkFx,
  // Anticipation: a glint pops on the tip at once (frame 1) and stays where the swing began, shrinking out as the young
  // crescent's tail grows past it (frames 1-5).
  em({ id: 'glint_back', phase: 'anticipation', space: 'world', lifetime: 0.26, size: 0.8, rotation: 0, sizeOverLifetime: [[0, 0.8], [0.08, 1.2], [0.3, 0.7], [0.75, 0.45], [1, 0]], render: sprite('star', 5) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'glint', phase: 'anticipation', space: 'world', lifetime: 0.26, size: 0.6, rotation: 0, sizeOverLifetime: [[0, 0.8], [0.08, 1.2], [0.3, 0.7], [0.75, 0.45], [1, 0]], render: sprite('star', 6) }, (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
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
