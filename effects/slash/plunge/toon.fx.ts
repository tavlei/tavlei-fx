// slash/plunge, toon (physical, lightning; damage): a downward stab from the air onto the target. Anticipation: a flat
// banded ring tightens on the floor of the target (where it will land) and a star glints high above it. Impact: one
// straight spear-tip streak (round top, tapering to a sharp point at the bottom; built-in `streak` mask) drives down
// from that glint to the target, fatter every step (outline, saturated body, hot core on the leading half), lands with
// a scale pop, holds, then thins and retracts into the hit from the top. Ground burst at the contact: an
// upright outlined star, a flat shock ring, a flat floor crack, chips kicked up in a V, sparks sprayed up and dust
// rolling out both ways (outlined lobes that shrink away). Lightning adds a flickering bolt along the streak, bolts forking out of the contact and
// crackle stars; physical draws those at alpha 0.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry, type Vec3 } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
/** Dust: the ramp's hue pulled toward grey (outros less saturated than the blade). */
const DUST: Record<string, readonly [string, string]> = {
  physical: ['#9a8572', '#685a4e'],
  lightning: ['#6a64a8', '#4a4680'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Alpha 0 copy: a flavour layer the element does not use. */
const off = (g: Gradient): Gradient => g.map((k) => ({ ...k, a: 0 }));

const look = (p: Palette, d: readonly [string, string], lit: boolean): Record<string, Gradient> => {
  const [ink, mid, sat, warm, hot] = p;
  const zap = (g: Gradient) => (lit ? g : off(g));
  return {
    hidden: bandsAt([[0, mid, 0]]),
    tele_outline: bandsAt([[0, ink, 0.85]]),
    tele: bandsAt([[0, sat, 0.9], [0.5, warm, 1]]),
    glint_outline: bandsAt([[0, ink, 1]]),
    glint: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    outline: bandsAt([[0, ink, 1]]),
    body: lit ? bandsAt([[0, sat, 1], [0.4, mid, 1], [0.55, sat, 1]]) : bandsAt([[0, sat, 1]]),
    core: lit ? bandsAt([[0, hot, 1], [0.3, warm, 1], [0.5, hot, 1], [0.75, warm, 1]]) : bandsAt([[0, hot, 1], [0.4, warm, 1]]),
    thin_outline: bandsAt([[0, ink, 1]]),
    thin: bandsAt([[0, sat, 1]]),
    ring_outline: bandsAt([[0, ink, 0.9], [0.6, ink, 0.5]]),
    ring: bandsAt([[0, warm, 1], [0.4, sat, 0.9], [0.75, mid, 0.6]]),
    crack_outline: bandsAt([[0, ink, 0.95], [0.6, ink, 0.6]]),
    crack: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.6, sat, 0.8]]),
    flash_outline: bandsAt([[0, ink, 1]]),
    flash: bandsAt([[0, hot, 1], [0.6, warm, 1]]),
    dust_outline: bandsAt([[0, ink, 1]]),
    dust: bandsAt([[0, d[0], 1], [0.4, d[1], 1]]),
    chips: bandsAt([[0, sat, 1], [0.5, mid, 1]]),
    sparks: lit ? bandsAt([[0, warm, 1], [0.3, sat, 1], [0.65, mid, 1]]) : bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, sat, 1]]),
    bolt_out: zap(bandsAt([[0, ink, 1]])),
    bolt_body: zap(bandsAt([[0, mid, 1], [0.6, sat, 1]])),
    bolt_core: zap(bandsAt([[0, hot, 1], [0.6, warm, 1]])),
    crackle: zap(bandsAt([[0, warm, 1], [0.34, sat, 1], [0.67, mid, 1]])),
  };
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, DUST[k]!, k === 'lightning')]));
const BASE = ELEMENTS.physical!;
/** Emitter id -> gradient key. */
const KEY = new Map<string, string>();
const keyed = <T extends Emitter>(key: string, e: T): T => (KEY.set(e.id, key), e);
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Phase starts; burst times are relative to their phase. */
const T_IMPACT = 0.12;
const T_DISS = 0.55;
const at = (t: number) =>
  t < T_IMPACT ? { phase: 'anticipation' as const, time: t } : { phase: 'impact' as const, time: t - T_IMPACT };
/** Carrier flight time; a carried band shows up about `LEAD` after its carrier's burst (as in slash/iaido). */
const CARRY = 0.035;
const LEAD = 0.08;
type Curve = [number, number][];

/** Spear band: the built-in `streak` mask (round head, linear taper to a point; its visible thickness is a quarter of
 * the quad size; the point sits at the quad's leading end) laid with the point at `tip` and the round end at `top`.
 * The particle drifts toward the tip, so the quad trails back up the stroke. */
const SPEAR_T = 0.25;
const spear = (key: string, id: string, t: number, tip: Vec3, top: Vec3, width: number, life: number, sol: Curve): Emitter[] => {
  const d: Vec3 = [top[0] - tip[0], top[1] - tip[1], 0];
  const len = Math.hypot(d[0], d[1]);
  const u: Vec3 = [d[0] / len, d[1] / len, 0];
  const size = width / SPEAR_T;
  const quad = len / 0.9; // the mask spans u = -0.95 .. 0.85 of the quad's -1..1
  const head: Vec3 = [tip[0] - u[0] * 0.025 * quad, tip[1] - u[1] * 0.025 * quad, 0];
  const drift = 0.1;
  const stretch = Math.max(0, (quad - size) / drift);
  const s = at(t - LEAD);
  return [
    keyed('hidden', {
      id: `${id}_carrier`, phase: s.phase, anchor: 'target', aim: true, ...once(s.time), lifetime: CARRY, size: 0.02,
      shape: { type: 'point' }, space: 'local', velocity: carry(head, CARRY), colorOverLifetime: [],
      subEmitters: [{ trigger: 'death', emitter: id }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    keyed(key, {
      id, sub: true, anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 1, lifetime: life, speed: 0, size,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [-u[0] * drift, -u[1] * drift, 0], colorOverLifetime: [],
      sizeOverLifetime: sol,
      render: { mode: 'stretched', stretch, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
  ];
};

// The stroke: from high above, a hair toward the attacker's side, straight down to the contact (the target).
const TOP: Vec3 = [-0.25, 1.27, 0];
const HIT_P: Vec3 = [0, 0, 0];
const lerp = (f: number): Vec3 => [TOP[0] + (HIT_P[0] - TOP[0]) * f, TOP[1] + (HIT_P[1] - TOP[1]) * f, 0];
/** Growth steps: head fraction along the stroke and body width; only the newest shows (one clean streak a frame). */
const STEPS: [f: number, w: number][] = [[0.3, 0.09], [0.6, 0.15], [0.85, 0.21], [1, 0.27]];
const T0 = 0.125, DT = 0.02;
const HIT = T0 + DT * (STEPS.length - 1) + 0.005;
const HOLD = 0.15;
const POP: Curve = [[0, 1.35], [0.12, 1], [1, 1]];
const streak: Emitter[] = STEPS.flatMap(([f, w], k) => {
  const last = k === STEPS.length - 1;
  const life = last ? HOLD : DT + 0.004;
  const tip = lerp(f);
  const sol: Curve = last ? POP : [[0, 1], [1, 1]];
  const len = f * Math.hypot(TOP[0], TOP[1]);
  const up: Vec3 = [(TOP[0] - tip[0]) / len, (TOP[1] - tip[1]) / len, 0];
  const out = (m: number): Vec3 => [tip[0] - up[0] * m, tip[1] - up[1] * m, 0];
  const above = (m: number): Vec3 => [TOP[0] + up[0] * m, TOP[1] + up[1] * m, 0];
  const mid = (g: number): Vec3 => [tip[0] + up[0] * len * g, tip[1] + up[1] * len * g, 0];
  return [
    // Outline: reaches a little past the point and the round top, so the dark band shows all round.
    ...spear('outline', `outline_${k}`, T0 + DT * k, out(0.1), above(0.015), w + 0.08, life, sol),
    ...spear('body', `body_${k}`, T0 + DT * k, tip, TOP, w, life, sol),
    // Hot core on the leading (lower) part: the brightest band sits toward the point.
    ...spear('core', `core_${k}`, T0 + DT * k, out(-0.04), mid(0.62), w * 0.45, last ? HOLD : life, sol),
  ];
});
/** Retract: two thinner, shorter streaks (their top slides down into the hit), so it shrinks away, never pops. */
const THIN: [f: number, w: number][] = [[0.3, 0.11], [0.62, 0.05]];
const T_THIN = T0 + DT * (STEPS.length - 1) + HOLD;
const thin: Emitter[] = THIN.flatMap(([f, w], k) => [
  ...spear('thin_outline', `thin_outline_${k}`, T_THIN + 0.05 * k, [HIT_P[0] + 0.02, HIT_P[1] - 0.1, 0], lerp(f - 0.03), w + 0.08, 0.054, [[0, 1], [1, 0.9]]),
  ...spear('thin', `thin_${k}`, T_THIN + 0.05 * k, HIT_P, lerp(f), w, 0.054, [[0, 1], [1, 0.9]]),
]);

/** The glint where the stab starts: an outlined four-point star, carried to the top of the stroke. */
const glint = (key: string, size: number): Emitter[] => {
  const s = at(0.075 - LEAD);
  return [
    keyed('hidden', {
      id: `${key}_carrier`, phase: s.phase, anchor: 'target', aim: true, ...once(Math.max(0, s.time)), lifetime: CARRY, size: 0.02,
      shape: { type: 'point' }, space: 'local', velocity: carry(TOP, CARRY), colorOverLifetime: [],
      subEmitters: [{ trigger: 'death', emitter: key }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    keyed(key, {
      id: key, sub: true, anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 1, lifetime: 0.075, speed: 0, size,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [0.7, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
};

/** A single piece at the contact. */
const pc = (id: string, phase: 'anticipation' | 'impact', t: number, life: number, size: number, render: Emitter['render'], sol: Curve, extra: Partial<Emitter> = {}): Emitter =>
  keyed(id, {
    id, phase, anchor: 'target', aim: true, ...once(t), lifetime: life, size,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: sol, render, ...extra,
  });
const flat = (texture: 'ring_hard' | 'streak'): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1 });
const H = HIT - T_IMPACT - 0.02;

/** Dust lobes rolling out low on both sides on fixed paths: each a dark outline shell (larger copy, drawn under every
 * body) and an opaque two-band body; they pop, drift and end by shrinking to nothing, alpha held at 1. */
const LOBES: [vx: number, vy: number, vz: number, size: number, dt: number][] = [
  [1.4, 0.2, 0.1, 0.36, 0.03], [-1.4, 0.2, -0.1, 0.36, 0.03], [0.65, 0.35, -0.2, 0.32, 0.05], [-0.65, 0.35, 0.2, 0.32, 0.05],
  [2.0, 0.08, -0.1, 0.28, 0.07], [-2.0, 0.08, 0.1, 0.28, 0.07], [0.2, 0.5, 0.25, 0.3, 0.06],
];
const DUST_SOL: Curve = [[0, 0.3], [0.15, 1.1], [0.3, 1], [0.65, 0.85], [1, 0]];
const dust: Emitter[] = LOBES.flatMap(([vx, vy, vz, sz, dt], i) =>
  ([['dust_outline', sz + 0.1, -3], ['dust', sz, -2]] as const).map(([key, size, order]) => keyed(key, {
    id: `${key}_${i}`, phase: 'impact' as const, anchor: 'target' as const, aim: true, ...once(H + dt), lifetime: 0.58, size, rotation: i * 67,
    shape: { type: 'point' as const }, space: 'world' as const, velocity: [vx, vy, vz] as Vec3, colorOverLifetime: [], sizeOverLifetime: DUST_SOL,
    render: { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, order },
  })));

/** Lightning bolts (textures/toon/bolt_*: same-size out / body / core quads): head at the contact, reaching `len` out
 * along `deg` (a stretched quad grows back from its particle, so it drifts the other way). */
const DRIFT = 0.05;
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });
const bolt = (id: string, shape: 'a' | 'b', deg: number, len: number, w: number, times: number[], life: number): Emitter[] =>
  (['out', 'body', 'core'] as const).map((layer) => keyed(`bolt_${layer}`, {
    id: `${id}_${layer}`, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 1, speed: 0,
    bursts: times.map((time) => ({ time, count: 1 })), lifetime: life, size: w, shape: { type: 'point' }, space: 'local',
    velocity: [-Math.cos((deg * Math.PI) / 180) * DRIFT, -Math.sin((deg * Math.PI) / 180) * DRIFT, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.2, 1.1], [0.6, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: (len - w) / DRIFT, texture: boltTex(shape, layer), blend: 'alpha', intensity: 1, order: 1 },
  }));
const STROKE_DEG = (Math.atan2(TOP[1], TOP[0]) * 180) / Math.PI;
const STROKE_LEN = Math.hypot(TOP[0], TOP[1]);

const emitters: Emitter[] = [
  // Dust rolling out low on both sides, the last layer to go.
  ...dust,
  // Telegraph: a flat ring tightening on the floor where the stab will land.
  pc('tele_outline', 'anticipation', 0, 0.13, 1.5, flat('ring_hard'), [[0, 1.2], [0.7, 0.55], [1, 0.5]]),
  pc('tele', 'anticipation', 0, 0.13, 1.4, flat('ring_hard'), [[0, 1.2], [0.7, 0.55], [1, 0.5]]),
  ...glint('glint_outline', 0.62),
  ...glint('glint', 0.5),
  ...streak,
  ...thin,
  // Flat shock ring and floor crack at the contact.
  pc('ring_outline', 'impact', H + 0.01, 0.28, 2.4, flat('ring_hard'), [[0, 0.3], [0.35, 0.85], [1, 1.1]]),
  pc('ring', 'impact', H + 0.01, 0.28, 2.25, flat('ring_hard'), [[0, 0.3], [0.35, 0.85], [1, 1.1]]),
  pc('crack_outline', 'impact', H, 0.32, 2.0, flat('streak'), [[0, 0.5], [0.15, 1.05], [0.6, 1], [1, 0.6]]),
  pc('crack', 'impact', H, 0.24, 1.6, flat('streak'), [[0, 0.5], [0.15, 1.05], [0.6, 1], [1, 0.6]]),
  // Chips kicked up in a V and falling back.
  ...[-1, 1].map((s, i): Emitter => keyed('chips', {
    id: `chips_${i}`, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.3, 0.4], speed: [0.3, 0.9], size: [0.06, 0.09], bursts: [{ time: H + 0.01, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [1.3 * s, 3.4, 0], gravity: 11, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  keyed('sparks', {
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.22, 0.36], speed: [2.2, 3.6], size: [0.05, 0.075], bursts: [{ time: H + 0.01, count: 12 }],
    shape: { type: 'cone', angle: 55, radius: 0.05 }, space: 'world', velocity: [0, 1.8, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Crackle (lightning only): six-ray sparks winking round the contact and up the streak.
  keyed('crackle', {
    id: 'crackle', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 10,
    lifetime: 0.06, speed: 0, size: [0.3, 0.46], rotation: [0, 360],
    bursts: [0, 0.05, 0.1, 0.15].map((d) => ({ time: H + d, count: 2 })),
    shape: { type: 'sphere', radius: 0.55 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.1], [0.5, 0.9], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Contact flash: an upright outlined star pop, drawn under the streak.
  pc('flash_outline', 'impact', H, 0.13, 1.0, { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: -1 }, [[0, 0.7], [0.2, 1.25], [0.55, 1], [1, 0.15]]),
  pc('flash', 'impact', H, 0.13, 0.84, { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: -1 }, [[0, 0.7], [0.2, 1.25], [0.55, 1], [1, 0.15]]),
  // Lightning: a bolt flickering along the streak (two shapes alternating), and bolts forking out of the contact.
  ...bolt('zap_a', 'a', STROKE_DEG, STROKE_LEN, 0.5, [H, H + 0.12], 0.06),
  ...bolt('zap_b', 'b', STROKE_DEG, STROKE_LEN * 0.9, 0.46, [H + 0.06], 0.06),
  ...bolt('fork_0', 'b', 18, 0.95, 0.36, [H + 0.01], 0.12),
  ...bolt('fork_1', 'a', 158, 1.0, 0.36, [H + 0.01], 0.12),
  ...bolt('fork_2', 'a', 52, 0.7, 0.3, [H + 0.07], 0.1),
  ...bolt('fork_3', 'b', 128, 0.7, 0.3, [H + 0.07], 0.1),
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[KEY.get(e.id)!]!]));

export default defineEffect({
  id: 'slash/plunge',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.95,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: 0.95 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.07, frequency: 22, seconds: 0.12 }], hitstop: { seconds: 0.08 } },
});
