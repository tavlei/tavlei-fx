// slash/chop, toon (physical, earth): a short heavy downward chop. A dim raised blade shows above the target for one
// beat, then the swing is one short smear that grows downward frame by frame (nested crescents, only the newest shows)
// in flat bands: dark outline shell, saturated body, near-white leading edge. It lands as one clean tapered crescent
// (sharp tips at both ends) slammed onto the target with a squash pop; a warm-white star pops there and a flat floor ring
// opens after it, chunky chips and short sparks burst up and out in a V and fall, and outlined lobed dust puffs roll
// off and shrink away. The smear holds a beat, cools through the bands, and pulls back into the hit in two ever
// shorter, thinner crescents.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};
/** Dust: the ramp's hue pulled toward grey (outros less saturated than the blade). */
const SMOKE: Record<string, readonly [string, string, string]> = {
  physical: ['#9a8572', '#685a4e', '#3a322c'],
  earth: ['#9c8566', '#6a5844', '#3a2e22'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** One flat-banded look per gradient key; emitter ids map to a key by dropping numeric suffixes (`body_1` -> `body`). */
const look = (p: Palette, s: readonly [string, string, string]): Record<string, Gradient> => ({
  windup_outline: bandsAt([[0, p[0], 0.75]]),
  windup: bandsAt([[0, p[1], 0.85]]),
  outline: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[2], 1]]),
  lead: bandsAt([[0, p[4], 1]]),
  end_outline: bandsAt([[0, p[0], 1]]),
  end_body: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.8, p[1], 1]]),
  end_lead: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  thin_outline: bandsAt([[0, p[0], 1]]),
  thin: bandsAt([[0, p[1], 1]]),
  ring_outline: bandsAt([[0, p[0], 1]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1]]),
  chips: bandsAt([[0, p[2], 1], [0.45, p[1], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  puff_outline: bandsAt([[0, s[2], 1]]),
  puff: bandsAt([[0, s[0], 1], [0.35, s[1], 1]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, SMOKE[k]!)]));
const BASE = ELEMENTS.physical!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Swing radius: the blade tip circles the attacker (source) and lands on the target at angle 0. */
const R = 2.0;
/** A crescent in the camera plane, centred at `deg` (0 = toward the target, 90 = straight up). */
const lens = (deg: number) => [90, deg, 0] as [number, number, number];
const mesh = (width: number, arc: number, radius = R) => ({ procedural: 'crescent' as const, radius, width, arc: Math.round(arc), segments: 64 });
const blade = (width: number, arc: number, radius = R): Emitter['render'] =>
  ({ mode: 'mesh', mesh: mesh(width, arc, radius), texture: 'disc', blend: 'alpha', intensity: 1 });

/** Phase starts; burst times count from the start of their own phase. */
const IMPACT = 0.08;
const DISSIPATION = 0.38;
/** A short swing: the smear grows down from a fixed tail for three frames (each lens spans tail -> head, fatter than the
 * last, only the newest shows), then lands as one clean tapered crescent tail -> head. The tail sits low enough that
 * the blade stays clear of the frame's top edge. */
const TAIL = 58;
const SEGS: [head: number, w: number][] = [[40, 0.1], [24, 0.17], [9, 0.24]];
const HEAD = -6;
const LANDED_W = 0.31;
const T0 = 0.005, DT = 0.026;
const LAND = T0 + DT * SEGS.length;
const HIT = LAND + 0.002;
const HOLD = 0.24;
const grow: Emitter[] = (['outline', 'body', 'lead'] as const).flatMap((part) => SEGS.map(([head, w], k): Emitter => {
  const arc = TAIL - head, deg = (TAIL + head) / 2;
  const q = {
    outline: { width: w + 0.085, arc: arc + 4, radius: R + 0.045 },
    body: { width: w, arc, radius: R },
    lead: { width: w * 0.38, arc: arc - 5, radius: R - 0.012 },
  }[part];
  return {
    id: `${part}_${k}`, phase: 'impact', anchor: 'source', aim: true, ...once(T0 + DT * k),
    lifetime: DT + 0.004, size: 1, rotation3d: lens(deg), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 1]], render: blade(q.width, q.arc, q.radius),
  };
}));
/** The landed blade: one clean crescent tail -> head (outline shell, body), then a hot leading edge along the span. */
const SPAN = TAIL - HEAD;
const comet: Emitter[] = [
  {
    id: 'end_outline', phase: 'impact', anchor: 'source', aim: true, ...once(LAND),
    lifetime: HOLD, size: 1, rotation3d: lens(HEAD + SPAN / 2), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.04], [0.1, 0.99], [0.3, 1], [1, 0.99]], render: blade(LANDED_W + 0.09, SPAN + 4, R + 0.045),
  },
  {
    id: 'end_body', phase: 'impact', anchor: 'source', aim: true, ...once(LAND),
    lifetime: HOLD, size: 1, rotation3d: lens(HEAD + SPAN / 2), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.04], [0.1, 0.99], [0.3, 1], [1, 0.99]], render: blade(LANDED_W, SPAN, R),
  },
  {
    id: 'end_lead', phase: 'impact', anchor: 'source', aim: true, ...once(LAND),
    lifetime: 0.11, size: 1, rotation3d: lens(HEAD + (TAIL - HEAD - 6) / 2), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.04], [0.1, 0.99], [1, 1]], render: blade(LANDED_W * 0.38, TAIL - HEAD - 6, R - 0.012),
  },
];

/** Thin-out: two ever shorter, thinner lenses kept at the head, so the smear pulls back into the hit, never pops. */
const END = IMPACT + LAND + HOLD - DISSIPATION;
const THIN: [t: number, w: number, span: number][] = [[END - 0.01, 0.14, 58], [END + 0.075, 0.06, 40]];
const thin: Emitter[] = THIN.flatMap(([t, w, span], k) =>
  ([['thin_outline', w + 0.075, span + 4, R + 0.04], ['thin', w, span, R]] as const).map(([id, width, arc, r]): Emitter => ({
    id: `${id}_${k}`, phase: 'dissipation', anchor: 'source', aim: true, ...once(t), lifetime: 0.09, size: 1,
    rotation3d: lens(HEAD + span / 2), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.98]], render: blade(width, arc, r),
  })));

const FLASH_SOL: [number, number][] = [[0, 0.8], [0.15, 1.25], [0.4, 1], [0.7, 0.6], [1, 0.1]];
/** Billboard pieces at the target. */
const at = (id: string, t: number, life: number, size: number, texture: 'ring_hard' | 'star', sol: [number, number][], extra: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, ...once(t), lifetime: life, size,
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: sol,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1 }, ...extra,
});

/** Lobed dust puffs rolling off both sides of the contact on fixed paths: each lobe a darker outline shell (larger copy,
 * drawn under every body) and an opaque banded body; they pop, drift and end by shrinking to nothing, alpha held at 1. */
const LOBES: [vx: number, vy: number, vz: number, size: number, dt: number][] = [
  [0.95, 0.35, 0.1, 0.36, 0], [0.6, 0.6, -0.15, 0.3, 0.015], [1.25, 0.12, -0.1, 0.28, 0.03],
  [-0.7, 0.35, 0.1, 0.34, 0.005], [-0.45, 0.6, -0.1, 0.28, 0.02], [-1.0, 0.12, 0.15, 0.26, 0.03],
];
const PUFF_SOL: [number, number][] = [[0, 0.3], [0.15, 1.1], [0.3, 1], [0.65, 0.85], [1, 0]];
const puffs: Emitter[] = LOBES.flatMap(([vx, vy, vz, sz, dt], i) =>
  ([['puff_outline', sz + 0.1, -2], ['puff', sz, -1]] as const).map(([key, size, order]): Emitter => ({
    id: `${key}_${i}`, phase: 'impact', anchor: 'target', aim: true, ...once(HIT + 0.03 + dt), lifetime: 0.5, size, rotation: i * 67,
    shape: { type: 'point' }, space: 'world', velocity: [vx, vy, vz], colorOverLifetime: [], sizeOverLifetime: PUFF_SOL,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
  })));

const emitters: Emitter[] = [
  // Wind-up: the blade raised (on a shorter radius, clear of the frame's top edge), a dim banded arc for one beat.
  ...([['windup_outline', 0.16, 34, 1.74], ['windup', 0.09, 28, 1.7]] as const).map(([id, w, arc, r]): Emitter => ({
    id, phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0),
    lifetime: 0.1, size: 1, rotation3d: lens(62), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.6, 1.02], [1, 1]],
    render: blade(w, arc, r),
  })),
  // Dust rolling off both sides of the contact, the last layer to go.
  ...puffs,
  ...grow,
  ...comet,
  ...thin,
  // Contact: a plain warm-white star where the head lands, drawn over the chips and sparks so nothing sits inside it,
  // stepping down over two frames; a flat hard ring opens on the floor as the star shrinks (flat, so it never frames
  // the star like a badge).
  at('ring_outline', HIT + 0.04, 0.15, 2.0, 'ring_hard', [[0, 0.4], [0.5, 0.95], [1, 1.15]], { render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -3 } }),
  at('ring', HIT + 0.04, 0.15, 1.86, 'ring_hard', [[0, 0.4], [0.5, 0.95], [1, 1.15]], { render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -3 } }),
  // Chips: chunky bits knocked up and out in a V, tumbling and falling back.
  ...[-1, 1].map((s, i): Emitter => ({
    id: `chips_${i}`, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.42, 0.56], speed: [0.3, 0.9], size: [0.1, 0.14], bursts: [{ time: HIT + 0.01, count: 5 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [1.4 * s, 3.2, 0], gravity: 11, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  // Sparks: short hot streaks spraying up out of the contact.
  {
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.2, 0.32], speed: [2.0, 3.4], size: [0.05, 0.07], bursts: [{ time: HIT + 0.01, count: 10 }],
    shape: { type: 'cone', angle: 55, radius: 0.05 }, space: 'world', velocity: [0.6, 1.6, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  at('flash_outline', HIT, 0.13, 1.15, 'star', FLASH_SOL, { rotation: 45, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 } }),
  at('flash', HIT, 0.13, 0.95, 'star', FLASH_SOL, { rotation: 45, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 } }),
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/chop',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: DISSIPATION },
    { name: 'dissipation', start: DISSIPATION, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.07, frequency: 22, seconds: 0.12 }], hitstop: { seconds: 0.08 } },
});
