// slash/dual, toon (fire, physical): twin blades, two mirrored flat arcs crossing at the target in quick order. Each
// blade swings around the attacker in a near-horizontal plane: the first plane is tilted toward the camera (the arc
// rises from low left through the target to upper right), the second is its mirror (it dips from high left through the
// target to lower right), one beat later. Each arc is one smear that grows frame by frame from a fixed tail (nested
// crescents, only the newest shows) in flat bands: dark outline shell, saturated body, near-white leading edge. Each
// pass pops an open warm-white star at the target and throws sparks / embers along its swing; the second hit is
// the bigger one. Lobed puffs roll off the crossing; each held arc then thins away in two ever thinner crescents.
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

/** One flat-banded look per gradient key; emitter ids map to a key by dropping numeric suffixes (`body_1_2` -> `body`). */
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
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  puff_outline: bandsAt([[0, s[2], 1]]),
  puff: bandsAt([[0, s[0], 1], [0.35, s[1], 1]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, SMOKE[k]!)]));
const BASE = ELEMENTS.fire!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Swing radius around the attacker: from/to are 2 apart, so each blade passes just short of the target. */
const R = 1.95;
/** Swing planes: horizontal, tilted +-TILT about the attack line, so the two arcs are screen mirrors of each other. */
const TILT = 22;
/** A crescent in a swing plane centred at yaw `deg` (0 = toward the target). */
const flatAt = (tilt: number, deg: number) => [tilt, deg, 0] as [number, number, number];
const mesh = (width: number, arc: number, radius = R) => ({ procedural: 'crescent' as const, radius, width, arc: Math.round(arc), segments: 96 });

/** Phase starts; burst times count from the start of their own phase. */
const IMPACT = 0.08;
const DISSIPATION = 0.36;
/** Each smear grows from a fixed tail; each lens spans tail -> head and is fatter than the last. */
const TAIL = -86;
const SEGS: [head: number, w: number][] = [[-58, 0.1], [-30, 0.19], [-4, 0.28], [22, 0.36], [48, 0.42]];
const DT = 0.026;
/** The head passes the target (yaw 0) just after lens 2; the head runs on past it, so the two arcs cross there. */
const HIT_AT = DT * 2.15;
const HOLD = 0.2;
const [LAST_HEAD] = SEGS[SEGS.length - 1]!;
const PARTS = ['outline', 'body', 'lead'] as const;

/** Blade n: plane tilt, start time (impact phase). */
const BLADES: [tilt: number, t0: number][] = [[TILT, 0.0], [-TILT, 0.075]];

const smear = (n: number, tilt: number, t0: number): Emitter[] => PARTS.flatMap((part) => SEGS.map(([head, w], k): Emitter => {
  const last = k === SEGS.length - 1;
  const arc = head - TAIL, deg = (TAIL + head) / 2;
  const life = last ? HOLD : DT + 0.004;
  const parts = {
    outline: { width: w + 0.085, arc: arc + 4, radius: R + 0.045, life },
    body: { width: w, arc, radius: R, life },
    lead: { width: w * 0.36, arc: arc - 6, radius: R - 0.015, life: last ? 0.11 : life },
  };
  const q = parts[part];
  return {
    id: `${last ? 'end_' : ''}${part}_${n}_${k}`, phase: 'impact', anchor: 'source', aim: true, ...once(t0 + DT * k),
    lifetime: q.life, size: 1, rotation3d: flatAt(tilt, deg), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: last ? [[0, 0.97], [0.06, 1.03], [0.3, 1], [1, 0.99]] : [[0, 1], [1, 1]],
    render: { mode: 'mesh', mesh: mesh(q.width, q.arc, q.radius), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  };
}));

/** Thin-out: two ever thinner crescents inside the held one, trimmed at the tail end, so the smear thins, never pops. */
const thin = (n: number, tilt: number, t0: number): Emitter[] => {
  const end = IMPACT + t0 + DT * (SEGS.length - 1) + HOLD - DISSIPATION;
  const steps: [t: number, w: number, trim: number][] = [[end - 0.01, 0.22, 20], [end + 0.075, 0.1, 46]];
  return steps.flatMap(([t, w, trim], k) =>
    ([['thin_outline', w + 0.075, R + 0.04], ['thin', w, R]] as const).map(([id, width, r]): Emitter => ({
      id: `${id}_${n}_${k}`, phase: 'dissipation', anchor: 'source', aim: true, ...once(t), lifetime: 0.09, size: 1,
      rotation3d: flatAt(tilt, (TAIL + trim + LAST_HEAD) / 2), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
      sizeOverLifetime: [[0, 1], [1, 0.98]],
      render: { mode: 'mesh', mesh: mesh(width, LAST_HEAD - TAIL - trim, r), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
    })));
};

/** Billboard pieces at the target. */
const at = (id: string, t: number, life: number, size: number, texture: 'ring_hard' | 'star', sol: [number, number][], extra: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, ...once(t), lifetime: life, size,
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: sol,
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1 }, ...extra,
});
/** Contact hit n at impact time t: an open warm-white star (no ring, so it never reads as a badge) that pops and steps
 * down over two frames, sparks flung on along the swing (vy = up or down). */
const FLASH_SOL: [number, number][] = [[0, 0.8], [0.15, 1.25], [0.4, 1], [0.7, 0.6], [1, 0.1]];
const hit = (n: number, t: number, sc: number, rot: number, vy: number, count: number): Emitter[] => [
  at(`flash_outline_${n}`, t, 0.13, 1.15 * sc, 'star', FLASH_SOL, { rotation: rot, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 } }),
  at(`flash_${n}`, t, 0.13, 0.96 * sc, 'star', FLASH_SOL, { rotation: rot, render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 } }),
  {
    id: `sparks_${n}`, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: count + 4,
    lifetime: [0.24, 0.38], speed: [1.3, 2.6], size: [0.05, 0.07], bursts: [{ time: t + 0.01, count }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [1.7, vy, -0.6], gravity: 9,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

/** Lobed puffs rolling off the crossing on fixed paths: each lobe a darker outline shell (larger copy, drawn under every
 * body) and an opaque banded body; they pop, drift and end by shrinking to nothing, alpha held at 1. */
const LOBES: [vx: number, vy: number, vz: number, size: number, dt: number][] = [
  [0.9, 0.45, -0.2, 0.38, 0], [1.2, 0.1, 0.2, 0.32, 0.01], [0.55, 0.7, 0.1, 0.34, 0.02], [1.0, -0.15, -0.3, 0.3, 0.02], [0.4, 0.25, 0.3, 0.3, 0.03],
];
const PUFF_SOL: [number, number][] = [[0, 0.3], [0.15, 1.1], [0.3, 1], [0.65, 0.85], [1, 0]];
const puffs = (t: number): Emitter[] => LOBES.flatMap(([vx, vy, vz, sz, dt], i) =>
  ([['puff_outline', sz + 0.1, -2], ['puff', sz, -1]] as const).map(([key, size, order]): Emitter => ({
    id: `${key}_${i}`, phase: 'impact', anchor: 'target', aim: true, ...once(t + dt), lifetime: 0.5, size, rotation: i * 67,
    shape: { type: 'point' }, space: 'world', velocity: [vx, vy, vz], colorOverLifetime: [], sizeOverLifetime: PUFF_SOL,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
  })));

const [[, T1], [, T2]] = BLADES as [[number, number], [number, number]];
const emitters: Emitter[] = [
  // Wind-up: both blades cocked behind on the near-left, a dim banded pair (one per plane) for one beat.
  // The second blade's cock is held until its own swing has started, so the upper arc never drops out for a frame.
  ...BLADES.flatMap(([tilt], n) => ([['windup_outline', 0.17, 34, R + 0.04], ['windup', 0.1, 28, R]] as const).map(([id, w, arc, r]): Emitter => ({
    id: `${id}_${n}`, phase: 'anticipation', anchor: 'source', aim: true, ...once(0.0),
    lifetime: n === 0 ? 0.1 : 0.19, size: 1, rotation3d: flatAt(tilt, -70), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: n === 0 ? [[0, 0.88], [0.6, 1.02], [1, 1]] : [[0, 0.88], [0.3, 1.02], [0.8, 1], [1, 0.75]],
    render: { mode: 'mesh', mesh: mesh(w, arc, r), texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  }))),
  // Puffs: smoke / dust off the crossing after the second pass, the last layer to go.
  ...puffs(T2 + HIT_AT + 0.04),
  ...BLADES.flatMap(([tilt, t0], n) => [...smear(n, tilt, t0), ...thin(n, tilt, t0)]),
  ...hit(0, T1 + HIT_AT, 0.85, 15, 1.6, 8),
  ...hit(1, T2 + HIT_AT, 1.05, -15, -0.2, 10),
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/dual',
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
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 26, seconds: 0.14 }], hitstop: { seconds: 0.05 } },
});
