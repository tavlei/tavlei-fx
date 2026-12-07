// slash/scythe, toon: a wide, low reaping sweep. The blade is raised high behind the attacker (a dark hooked wind-up), then
// sweeps along a big ellipse tilted toward the camera: from behind the attacker, down past the floor in front, and up into
// the target. The blade is a fat hooked head with a long curved tail behind it, built from stacked crescents whose width
// and value step down toward the tail end (hot edge and warm head, saturated middle, a thin dull far end). Each sweep step
// is redrawn a frame apart (cel animation). When the head reaches the target the tail fades from its far end forward,
// a small star flashes at the contact, sparks fly up off the rising blade and dust is mown up along the floor.
// The sweep's centre sits between attacker and target, below them: an unseen carrier per step places it (spec/src/bands.ts).
// Elements: physical, and dark with the value order inverted (a black blade edged in lilac, purple smoke).
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry, type Vec3 } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, invert: boolean): Record<string, Gradient> => {
  const ink = invert ? p[3] : p[0];
  const hot = invert ? p[0] : p[4];
  const warm = invert ? p[1] : p[3];
  const sat = p[2];
  const dull = invert ? p[2] : p[1];
  return {
    hidden: bandsAt([[0, sat, 0]]),
    windup_outline: bandsAt([[0, ink, 0.9]]),
    windup: bandsAt([[0, sat, 0.9]]),
    outline: bandsAt([[0, ink, 1]]),
    tail: bandsAt([[0, dull, 1], [0.5, dull, 0.75]]),
    outline_tail: bandsAt([[0, ink, 1], [0.5, ink, 0.55]]),
    neck: bandsAt([[0, sat, 1], [0.6, dull, 1]]),
    head: bandsAt([[0, warm, 1], [0.5, sat, 1]]),
    edge: bandsAt([[0, hot, 1], [0.6, warm, 1]]),
    flash_outline: bandsAt([[0, ink, 1]]),
    flash: bandsAt([[0, hot, 1], [0.45, warm, 1]]),
    sparks: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, sat, 1]]),
    dust: invert
      ? bandsAt([[0, p[1], 0.8], [0.4, p[1], 0.6], [0.75, p[2], 0.3]])
      : bandsAt([[0, p[2], 0.85], [0.35, p[1], 0.8], [0.75, p[1], 0.5]]),
    chaff: bandsAt([[0, sat, 1], [0.5, dull, 1], [0.8, dull, 0.6]]),
  };
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.physical!;
const keyOf = (id: string) =>
  id.endsWith('_carrier') ? 'hidden' : id.startsWith('outline_tail') ? 'outline_tail' : id.startsWith('outline_') ? 'outline' : id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

const T_IMPACT = 0.08;
/** Burst times are relative to their phase: effect time -> phase + burst time. */
const at = (t: number) =>
  t < T_IMPACT ? { phase: 'anticipation' as const, time: t } : { phase: 'impact' as const, time: t - T_IMPACT };
/** On the rig a carried part shows up about this long after its carrier's burst. */
const LEAD = 0.08;
const CARRY = 0.035;

/** Sweep ellipse: centre (from the attacker, +x toward the target), radius, tilt of its plane toward the camera. */
const CENTRE: Vec3 = [1.0, -0.1, 0];
const R = 1.3;
const TILT = 38;
/** Angle 0 points at the target, 90 is the low front, 180 is behind the attacker; the head sweeps down from TAIL_END. */
const TAIL_END = 228;
const HEADS = [196, 148, 100, 52, 6];
const STEP_DT = 0.042;
/** Each step outlives the gap to the next, so no frame catches only outlines between two steps. */
const STEP_LIFE = STEP_DT + 0.025;
const T0 = 0.1;
const HOLD = 0.1;
const crescent = (radius: number, width: number, arc: number) =>
  ({ procedural: 'crescent' as const, radius, width, arc, segments: 128 });

interface Piece { id: string; from: number; to: number; width: number; dr: number; life: number; hold: number }
/** The blade at head angle `h`: tail (all the way back), neck, head, edge; outlines first (back to front). */
const pieces = (h: number): Piece[] => {
  const span = TAIL_END - h;
  const body: Piece[] = [
    { id: 'tail', from: TAIL_END, to: h, width: 0.14, dr: 0, life: STEP_LIFE, hold: 0.04 },
    { id: 'neck', from: Math.min(TAIL_END, h + 0.55 * span + 20), to: h, width: 0.26, dr: 0, life: STEP_LIFE, hold: 0.11 },
    { id: 'head', from: h + 48, to: h - 2, width: 0.44, dr: 0.02, life: STEP_LIFE, hold: 0.18 },
    { id: 'edge', from: h + 40, to: h, width: 0.13, dr: 0.01, life: STEP_LIFE - 0.015, hold: 0.07 },
  ];
  const outline = body.filter((q) => q.id !== 'edge').map((q) => ({
    ...q, id: `outline_${q.id}`, from: Math.min(q.from + 3, TAIL_END + 3), to: q.to - 3, width: q.width + 0.1, dr: q.dr + 0.04,
    life: q.life + 0.005, hold: q.hold + 0.005,
  }));
  return [...outline, ...body];
};

/** One sweep step: an unseen carrier flies to the centre and fires every piece of the blade there. */
const step = (i: number): Emitter[] => {
  const h = HEADS[i]!;
  const last = i === HEADS.length - 1;
  const t = T0 + i * STEP_DT;
  const ps = pieces(h).filter((q) => q.from - q.to > 4);
  const parts: Emitter[] = ps.map((q) => ({
    id: `${q.id}_${i}`,
    sub: true, anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 1, speed: 0, size: 1,
    lifetime: last ? q.life + q.hold : q.life, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    // yaw turns the crescent (centred on +x) so its middle sits at the piece's mid angle; tilt lays the plane down
    rotation3d: [TILT, -(q.from + q.to) / 2, 0], colorOverLifetime: [],
    sizeOverLifetime: last ? [[0, 1], [0.12, 1.07], [0.3, 1], [1, 0.9]] : [[0, 0.97], [0.3, 1.02], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(R + q.dr, q.width, q.from - q.to), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }));
  const carrier: Emitter = {
    id: `step_${i}_carrier`, phase: at(t - LEAD).phase, anchor: 'source', aim: true, ...once(at(t - LEAD).time),
    lifetime: CARRY, size: 0.02, shape: { type: 'point' }, space: 'local', velocity: carry(CENTRE, CARRY),
    colorOverLifetime: [], subEmitters: parts.map((p) => ({ trigger: 'death' as const, emitter: p.id })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  };
  return [carrier, ...parts];
};

/** A point on the sweep ellipse, relative to the attacker. */
const onSweep = (deg: number, lift = 0): Vec3 => {
  const a = (deg * Math.PI) / 180, s = Math.sin((TILT * Math.PI) / 180), c = Math.cos((TILT * Math.PI) / 180);
  return [CENTRE[0] + R * Math.cos(a), CENTRE[1] - R * Math.sin(a) * s + lift, R * Math.sin(a) * c];
};
/** Dust mown up along the low front of the sweep, a puff cluster per point, as the head passes it. */
const DUST_AT = [[130, 1], [92, 2], [55, 3]] as const;
const dust: Emitter[] = DUST_AT.flatMap(([deg, i]) => {
  const t = T0 + i * STEP_DT + 0.02;
  const sub: Emitter = {
    id: `dust_${i}`, sub: true, anchor: 'source', aim: true, loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.55, 0.75], speed: [0.2, 0.5], size: [0.24, 0.34], bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.14 }, space: 'world', velocity: [0.35, 0.45, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  };
  const carrier: Emitter = {
    id: `dust_${i}_carrier`, phase: at(t - LEAD).phase, anchor: 'source', aim: true, ...once(at(t - LEAD).time),
    lifetime: CARRY, size: 0.02, shape: { type: 'point' }, space: 'local', velocity: carry(onSweep(deg, 0.08), CARRY),
    colorOverLifetime: [], subEmitters: [{ trigger: 'death', emitter: sub.id }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  };
  return [carrier, sub];
});

const T_HIT = T0 + (HEADS.length - 1) * STEP_DT;
const emitters: Emitter[] = [
  ...dust,
  {
    // Chaff: blades of grass / grit mown off the floor, flung up and falling.
    id: 'chaff', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.4, 0.6], speed: [1.2, 2.4], size: [0.07, 0.1], bursts: [{ time: T_HIT - T_IMPACT, count: 7 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [-0.6, 1.6, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Wind-up: the blade raised high behind the attacker, hooked, one beat before the sweep.
  {
    id: 'windup_outline', phase: 'anticipation', anchor: 'source', aim: true, ...once(0), lifetime: 0.085, size: 1,
    rotation3d: [84, -128, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.85], [1, 1.05]],
    render: { mode: 'mesh', mesh: crescent(0.98, 0.36, 76), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  {
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(0), lifetime: 0.085, size: 1,
    rotation3d: [84, -128, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.85], [1, 1.05]],
    render: { mode: 'mesh', mesh: crescent(0.95, 0.24, 68), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  },
  ...HEADS.flatMap((_, i) => step(i)),
  {
    // Contact flash: a small banded star where the hook bites, ~2 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', aim: true, ...once(T_HIT - T_IMPACT + 0.03), lifetime: 0.11,
    size: 1.0, rotation: 15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', aim: true, ...once(T_HIT - T_IMPACT + 0.03), lifetime: 0.11,
    size: 0.82, rotation: 15, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparks thrown up off the rising blade, falling back.
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.28, 0.45], speed: [1.5, 3], size: [0.045, 0.065], bursts: [{ time: T_HIT - T_IMPACT + 0.035, count: 12 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [0.6, 2.4, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));

export default defineEffect({
  id: 'slash/scythe',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: 0.55 },
    { name: 'dissipation', start: 0.55, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.12 }], hitstop: { seconds: 0.06 } },
});
