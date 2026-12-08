// celebration/balloons, toon (neutral; damage tier): a bunch of party balloons pops up from a point and floats away.
// Anticipation: a pale knot swells at the launch point. Pop: a white four-point flash over a grey backing star, a fat
// white ring and a few white spark streaks, and six balloons shoot up in a fan with a scale pop, stretched long by
// their speed (squash and stretch from the motion itself), then ease out and drift up rounder, each on a thin grey
// string. Then one by one they burst: a small white ring, a star flash and a few sparks where each one was, so the
// exit is staggered and the last frame is empty. A balloon is four flat bands, all stretched discs moving as one: a
// dark ink outline, a darker shade (left showing as a crescent on the lower right), the saturated body set up and
// left, and a pale highlight. Pink is the dominant hue, yellow the accent (two of six); sparks and rings are neutral
// white and grey. Every part of a balloon is fired by its own unseen carrier at an exact offset and shares the
// balloon's velocity and gravity, so the bands stay locked (no noise, no random). All balloon bands are one batch
// (stretched disc, alpha, one order) in emitter order, back balloons first, so overlapping balloons stack correctly.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carried, carry, reachSteps, STEP } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type V3 = [number, number, number];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Neutral element ramp (taxonomy/element.yaml), dark to light: sparks, rings, strings. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** Balloon hues: ink outline, shade, body, highlight (dark to light, 4 hard bands). */
const HUES = {
  pink: ['#4a0c30', '#b81e6c', '#f2509c', '#ffe0ee'],
  yellow: ['#5a3006', '#d4820e', '#ffc42e', '#fff4d0'],
} as const;
type Hue = keyof typeof HUES;
const HIDDEN = bandsAt([[0, N[4], 0]]);

const POP = 0.14;
const END = 2.4;
/** Launch point (m above the anchor) and carrier life (s). */
const MOUTH: V3 = [0, 0.3, 0];
const SEED = 0.05;
/** Stretch (s) of every balloon band: length = size + speed * STRETCH. */
const STRETCH = 0.13;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'streak', mode: 'billboard' | 'stretched' = 'billboard', stretch?: number, order?: number) =>
  ({ mode, ...(stretch !== undefined ? { stretch } : {}), texture, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}) });

/** A flat ring facing the camera (a procedural ring mesh, one flat colour: an inner cell of a 4 x 4 sheet over disc). */
const ringRender = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: 1,
});
const RING_LOOK = { rotation3d: [90, 0, 0] as V3, textureSheet: { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 } };

/** An unseen carrier: flies `to` from the source in SEED s and fires `subs` there, `time` s into `phase`. */
const carrier = (id: string, phase: 'anticipation' | 'impact', time: number, to: V3, subs: string[], life = SEED): Emitter => em({
  id, phase, lifetime: life, size: 0.001, bursts: [{ time, count: 1 }], velocity: carry(to, life),
  colorOverLifetime: HIDDEN, subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
});

/** Scale pop on launch: in small, past full size, settle. */
const LAUNCH: [number, number][] = [[0, 0.4], [0.035, 1.35], [0.08, 0.92], [0.12, 1], [1, 1]];

type Balloon = { id: string; hue: Hue; spot: V3; vx: number; vy: number; g: number; size: number; life: number; bow: 1 | -1 };
/** Back to front (z ascending): emitter order is draw order inside the one balloon batch. Lives step 0.1 s so the
 * balloons burst one by one. */
const BALLOONS: Balloon[] = [
  { id: 'b1', hue: 'pink', spot: [-0.12, 0.5, -0.35], vx: -0.05, vy: 2.0, g: 0.86, size: 0.64, life: 1.35, bow: 1 },
  { id: 'b2', hue: 'yellow', spot: [0.36, 0.42, -0.2], vx: 0.16, vy: 1.9, g: 0.84, size: 0.6, life: 1.55, bow: -1 },
  { id: 'b3', hue: 'pink', spot: [-0.56, 0.34, -0.08], vx: -0.16, vy: 1.75, g: 0.76, size: 0.64, life: 1.75, bow: 1 },
  { id: 'b4', hue: 'pink', spot: [0.56, 0.32, 0.08], vx: 0.18, vy: 1.7, g: 0.78, size: 0.66, life: 1.45, bow: -1 },
  { id: 'b5', hue: 'yellow', spot: [-0.32, 0.24, 0.22], vx: -0.1, vy: 1.6, g: 0.7, size: 0.6, life: 1.85, bow: -1 },
  { id: 'b6', hue: 'pink', spot: [0.14, 0.18, 0.34], vx: 0.06, vy: 1.65, g: 0.74, size: 0.7, life: 1.65, bow: 1 },
];

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a: V3): V3 => scale(a, 1 / Math.hypot(a[0], a[1], a[2]));

/** Velocity at death of a part with `v`, gravity `g`, life `life` (semi-implicit Euler, as `carried`). */
function endVelocity(v: V3, g: number, life: number): V3 {
  return [v[0], v[1] - g * reachSteps(life) * STEP, v[2]];
}

/** Burst subs shared by every balloon: fired at each balloon's centre when it bursts. */
const BURST = ['burst_ring_back', 'burst_ring', 'burst_star', 'burst_sparks'];

function balloon(b: Balloon): { carriers: Emitter[]; bands: Emitter[]; strings: Emitter[] } {
  const [ink, shade, body, hl] = HUES[b.hue];
  const v: V3 = [b.vx, b.vy, 0];
  const dir0 = norm(v);
  const S = b.size;
  // Concentric band of size s: its head sits (S - s) / 2 behind the outline's head along the launch direction.
  const behind = (s: number): V3 => scale(dir0, -(S - s) / 2);
  const right: V3 = [dir0[1], -dir0[0], 0];
  const part = (id: string, size: number, offset: V3, color: string): { carrier: Emitter; band: Emitter } => ({
    carrier: carrier(`${b.id}_${id}_c`, 'impact', 0, add(b.spot, offset), [`${b.id}_${id}`]),
    band: em({
      id: `${b.id}_${id}`, sub: true, lifetime: b.life, size, velocity: v, gravity: b.g,
      colorOverLifetime: bandsAt([[0, color, 1]]), sizeOverLifetime: LAUNCH,
      render: sprite('disc', 'stretched', STRETCH),
    }),
  });
  const shadeS = S * 0.82;
  const bodyS = S * 0.66;
  const hlS = S * 0.17;
  const parts = [
    part('ink', S, [0, 0, 0], ink),
    part('shade', shadeS, behind(shadeS), shade),
    // Body: up and left of the shade, so the shade shows as a crescent on the lower right.
    part('body', bodyS, add(add(behind(bodyS), scale(right, -0.055 * S)), scale(dir0, 0.03 * S)), body),
    // Highlight: a small pale spot in the upper left of the body.
    part('hl', hlS, add(add(behind(hlS), scale(right, -0.15 * S)), scale(dir0, -0.08 * S)), hl),
  ];

  // String: a thin crescent arc hanging under the balloon, its top tucked under the balloon's rounder end shape
  // (the balloon is drawn over it, so the tuck never shows). The crescent lies in XY after rotation3d, bowing to +-X.
  const vEnd = endVelocity(v, b.g, b.life);
  const lMin = S + Math.hypot(vEnd[0], vEnd[1]) * STRETCH;
  const R = 0.42;
  const ARC = 80;
  const half = (ARC / 2) * (Math.PI / 180);
  const chord = 2 * R * Math.sin(half);
  // Top of the string at the balloon's bottom (0.95 of its quad length behind the head) + a small tuck.
  const top: V3 = add(scale(dir0, -(0.95 * lMin - 0.06)), [0, 0, -0.01]);
  const mid: V3 = add(top, [0, -chord / 2, 0]);
  // The arc's centre of curvature is the particle: R cos(half) to the side the arc does not bow to.
  const centre: V3 = add(mid, [-b.bow * R * Math.cos(half), 0, 0]);
  const stringCarrier = carrier(`${b.id}_str_c`, 'impact', 0, add(b.spot, centre), [`${b.id}_str`]);
  const string = em({
    id: `${b.id}_str`, sub: true, lifetime: b.life, size: R, velocity: v, gravity: b.g,
    rotation3d: [90, b.bow === 1 ? 0 : 180, 0],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: 5 },
    colorOverLifetime: bandsAt([[0, N[2], 0], [0.05, N[2], 1]]),
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 1, width: 0.1, arc: ARC, segments: 16 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: -1 },
  });

  // Burst: an unseen carrier reaches the balloon's centre as the balloon dies and fires the shared burst subs.
  const head = add(b.spot, carried(v, b.life, b.g));
  const centreEnd = add(head, scale(norm(vEnd), -lMin / 2));
  const burst = carrier(`${b.id}_burst_c`, 'impact', SEED, centreEnd, BURST, b.life);
  return { carriers: [...parts.map((p) => p.carrier), stringCarrier, burst], bands: parts.map((p) => p.band), strings: [string] };
}

const built = BALLOONS.map(balloon);

const emitters: Emitter[] = [
  ...built.flatMap((x) => x.strings),
  ...built.flatMap((x) => x.bands),
  ...built.flatMap((x) => x.carriers),
  // Anticipation: a pale knot swells at the launch point, then bursts with the pop.
  carrier('knot_c', 'anticipation', 0, MOUTH, ['knot_back', 'knot']),
  em({
    id: 'knot_back', sub: true, lifetime: POP - SEED + 0.02, size: 0.72,
    colorOverLifetime: bandsAt([[0, N[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 0.9], [0.85, 1.2], [1, 0.3]],
    render: sprite('disc', 'billboard', undefined, 1),
  }),
  em({
    id: 'knot', sub: true, lifetime: POP - SEED + 0.02, size: 0.6,
    colorOverLifetime: bandsAt([[0, N[3], 1], [0.6, N[4], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.4, 0.9], [0.85, 1.2], [1, 0.3]],
    render: sprite('disc', 'billboard', undefined, 1),
  }),
  carrier('pop_c', 'impact', 0, MOUTH, ['pop_ring_back', 'pop_ring', 'pop_sparks', 'flash_back', 'flash']),
  // Launch ring: a fat white ring over a grey backing ring, growing only, gone before the balloons settle.
  em({
    id: 'pop_ring_back', sub: true, lifetime: 0.3, size: 0.81, ...RING_LOOK,
    colorOverLifetime: bandsAt([[0, N[1], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.4, 0.85], [1, 1]],
    render: ringRender(0.74, 1.07),
  }),
  em({
    id: 'pop_ring', sub: true, lifetime: 0.3, size: 0.81, ...RING_LOOK,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.4, N[3], 1], [0.7, N[2], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.4, 0.85], [1, 1]],
    render: ringRender(0.8, 1),
  }),
  em({
    id: 'pop_sparks', sub: true, lifetime: [0.22, 0.3], size: [0.09, 0.11], maxParticles: 12, bursts: [{ time: 0, count: 9 }],
    speed: [2.6, 3.6], shape: { type: 'sphere', radius: 0.05 }, gravity: 3,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.55, N[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: sprite('streak', 'stretched', 0.06, 1),
  }),
  em({
    id: 'flash_back', sub: true, lifetime: 0.15, size: 0.95,
    colorOverLifetime: bandsAt([[0, N[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.3], [1, 0.2]],
    render: sprite('star', 'billboard', undefined, 1),
  }),
  em({
    id: 'flash', sub: true, lifetime: 0.15, size: 0.74,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.55, N[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.3], [1, 0.2]],
    render: sprite('star', 'billboard', undefined, 1),
  }),
  // Balloon burst (shared by all six): a small ring growing only, a star flash and a few short sparks.
  em({
    id: 'burst_ring_back', sub: true, lifetime: 0.2, size: 0.4, maxParticles: 8, ...RING_LOOK,
    colorOverLifetime: bandsAt([[0, N[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.45, 0.9], [1, 1]],
    render: ringRender(0.74, 1.07),
  }),
  em({
    id: 'burst_ring', sub: true, lifetime: 0.2, size: 0.4, maxParticles: 8, ...RING_LOOK,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.45, N[3], 1], [0.75, N[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.45, 0.9], [1, 1]],
    render: ringRender(0.8, 1),
  }),
  em({
    id: 'burst_star', sub: true, lifetime: 0.1, size: 0.5, maxParticles: 8,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, N[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.3], [1, 0.2]],
    render: sprite('star', 'billboard', undefined, 1),
  }),
  em({
    id: 'burst_sparks', sub: true, lifetime: [0.16, 0.22], size: [0.08, 0.1], maxParticles: 40, bursts: [{ time: 0, count: 6 }],
    speed: [3.0, 4.0], shape: { type: 'sphere', radius: 0.05 }, gravity: 2,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.55, N[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: sprite('streak', 'stretched', 0.07, 1),
  }),
];

export default defineEffect({
  id: 'celebration/balloons',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: POP },
    { name: 'impact', start: POP, end: 0.7 },
    { name: 'linger', start: 0.7, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
