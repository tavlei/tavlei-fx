// slash/cleave, toon (fire, physical): a wide flat half-circle sweep at waist height. The blade swings around the
// attacker in a near-horizontal plane tilted toward the camera, from behind the attacker on the near side, across the
// front, through the target and on to its far side: one heavy smear that grows frame by frame from a fixed tail (nested crescents, only the newest shows), thick
// and banded (dark outline shell, saturated body, near-white leading edge). It passes the target mid-swing: a banded
// star and a hard ring pop there, sparks / embers fly out along the swing, and lobed puffs roll off low. The full
// smear holds a beat on the near side, then thins away in two ever thinner crescents.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
/** Smoke / dust: the ramp's hue pulled toward grey (outros less saturated than the blade). */
const SMOKE: Record<string, readonly [string, string, string]> = {
  fire: ['#8a5446', '#664239', '#3a2420'],
  physical: ['#9a8572', '#685a4e', '#3a322c'],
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
  end_body: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.7, p[1], 1]]),
  end_lead: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  thin_outline: bandsAt([[0, p[0], 1]]),
  thin: bandsAt([[0, p[1], 1]]),
  ring_outline: bandsAt([[0, p[0], 1], [0.5, p[0], 0.6]]),
  ring: bandsAt([[0, p[3], 1], [0.5, p[2], 0.85]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  puff_outline: bandsAt([[0, s[2], 0.85], [0.6, s[2], 0.55]]),
  puff: bandsAt([[0, s[0], 1], [0.35, s[1], 1]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, SMOKE[k]!)]));
const BASE = ELEMENTS.fire!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Swing radius around the attacker: from/to are 2 apart, so the blade passes just short of the target. */
const R = 1.95;
/** The swing plane: horizontal, tilted toward the camera so the half circle reads as a wide flat ellipse. */
const TILT = 19;
/** A crescent in the swing plane centred at yaw `deg` (0 = toward the target, + = far side, - = near side, +-180 = behind). */
const flatAt = (deg: number) => [TILT, deg, 0] as [number, number, number];
const mesh = (width: number, arc: number, radius = R) => ({ procedural: 'crescent' as const, radius, width, arc: Math.round(arc), segments: 96 });

/** Phase starts; burst times count from the start of their own phase. */
const IMPACT = 0.08;
const DISSIPATION = 0.42;
/** The smear grows from a fixed tail behind the attacker on the near side; each lens spans tail -> head, fatter than the last. */
const TAIL = -98;
const SEGS: [head: number, w: number][] = [[-74, 0.12], [-48, 0.22], [-22, 0.32], [2, 0.42], [24, 0.5], [42, 0.56]];
const T0 = 0.0, DT = 0.026;
/** The head passes the target (yaw 0) just after lens 3. */
const HIT = T0 + DT * 3;
const LAST = T0 + DT * (SEGS.length - 1);
const HOLD = 0.24;
const PARTS = ['outline', 'body', 'lead'] as const;
const smear: Emitter[] = PARTS.flatMap((part) => SEGS.map(([head, w], k): Emitter => {
  const last = k === SEGS.length - 1;
  const arc = head - TAIL, deg = (TAIL + head) / 2;
  const life = last ? HOLD : DT + 0.004;
  const parts = {
    outline: { width: w + 0.09, arc: arc + 4, radius: R + 0.045, life },
    body: { width: w, arc, radius: R, life },
    lead: { width: w * 0.36, arc: arc - 6, radius: R - 0.015, life: last ? 0.12 : life },
  };
  const q = parts[part];
  return {
    id: `${last ? 'end_' : ''}${part}_${k}`, phase: 'impact', anchor: 'source', aim: true, ...once(T0 + DT * k),
    lifetime: q.life, size: 1, rotation3d: flatAt(deg), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: last ? [[0, 0.97], [0.06, 1.03], [0.3, 1], [1, 0.99]] : [[0, 1], [1, 1]],
    render: { mode: 'mesh', mesh: mesh(q.width, q.arc, q.radius), texture: 'disc', blend: 'alpha', intensity: 1 },
  };
}));

/** Thin-out: two ever thinner crescents inside the held one (trimmed at the tail end, so the tail lets go first), so the smear thins, never pops. */
const [LAST_HEAD] = SEGS[SEGS.length - 1]!;
const END = IMPACT + LAST + HOLD - DISSIPATION;
const THIN: [t: number, w: number, trim: number][] = [[END - 0.01, 0.3, 24], [END + 0.075, 0.13, 56]];
const thin: Emitter[] = THIN.flatMap(([t, w, trim], k) =>
  ([['thin_outline', w + 0.08, R + 0.04], ['thin', w, R]] as const).map(([id, width, r]): Emitter => ({
    id: `${id}_${k}`, phase: 'dissipation', anchor: 'source', aim: true, ...once(t), lifetime: 0.09, size: 1,
    rotation3d: flatAt((TAIL + trim + LAST_HEAD) / 2), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.98]],
    render: { mode: 'mesh', mesh: mesh(width, LAST_HEAD - TAIL - trim, r), texture: 'disc', blend: 'alpha', intensity: 1 },
  })));

/** Billboard pieces at the target. */
const at = (id: string, t: number, life: number, size: number, texture: 'ring_hard' | 'star', sol: [number, number][], extra: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, ...once(t), lifetime: life, size,
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: sol,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1 }, ...extra,
});

/** Lobed puffs rolling off low along the swing; outline shell first (a larger darker copy behind). */
const puffs = (id: string, t: number, size: [number, number], vel: [number, number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
  lifetime: [0.48, 0.58], speed: [0.2, 0.45], size, bursts: [{ time: t, count: 5 }], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.16 }, space: 'world', velocity: vel, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.3], [0.18, 1.05], [0.6, 0.95], [1, 0.15]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
});

const emitters: Emitter[] = [
  // Wind-up: the blade cocked behind the attacker, a dim banded crescent for one beat.
  ...([['windup_outline', 0.2, 40, R + 0.04], ['windup', 0.12, 34, R]] as const).map(([id, w, arc, r]): Emitter => ({
    id, phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0),
    lifetime: 0.1, size: 1, rotation3d: flatAt(-78), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.88], [0.6, 1.02], [1, 1]],
    render: { mode: 'mesh', mesh: mesh(w, arc, r), texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  // Puffs: smoke / dust rolled off the swing at the target, the last layer to go.
  puffs('puff_outline', HIT + 0.04, [0.42, 0.52], [0.9, 0.4, -0.6]),
  puffs('puff', HIT + 0.04, [0.34, 0.42], [0.9, 0.4, -0.6]),
  ...smear,
  ...thin,
  // Contact ring and banded star at the target as the head passes it.
  at('ring_outline', HIT + 0.01, 0.11, 1.35, 'ring_hard', [[0, 0.4], [0.5, 1], [1, 1.2]]),
  at('ring', HIT + 0.01, 0.11, 1.22, 'ring_hard', [[0, 0.4], [0.5, 1], [1, 1.2]]),
  at('flash_outline', HIT, 0.13, 1.2, 'star', [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]], { rotation: 15 }),
  at('flash', HIT, 0.13, 1.0, 'star', [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]], { rotation: 15 }),
  // Sparks / embers flung on along the swing (right and away) and falling.
  {
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 16,
    lifetime: [0.26, 0.42], speed: [1.4, 2.8], size: [0.05, 0.075], bursts: [{ time: HIT + 0.01, count: 12 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [1.6, 1.4, -0.8], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/cleave',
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
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 24, seconds: 0.1 }], hitstop: { seconds: 0.06 } },
});
