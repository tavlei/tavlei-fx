// slash/overhead, toon (fire, physical): a vertical top-down chop. A dim raised blade shows above the attacker, then the
// swing is drawn as one comet-shaped smear over the top that grows downward frame by frame: a thin tail high up and a
// fat hot head that lands straight down on the target. The head bites into the floor line there: a flat chip star and
// a flat shock ring on the ground, chips and sparks thrown up in a V, and low dust rolling out left and right.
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
/** Dust / smoke: the ramp's hue pulled toward grey (outros less saturated than the blade). */
const SMOKE: Record<string, readonly [string, string]> = {
  fire: ['#8a5446', '#664239'],
  physical: ['#9a8572', '#685a4e'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** One flat-banded look per gradient key; emitter ids map to a key by dropping numeric suffixes (`body_1` -> `body`). */
const look = (p: Palette, s: readonly [string, string]): Record<string, Gradient> => ({
  windup_outline: bandsAt([[0, p[0], 0.7]]),
  windup: bandsAt([[0, p[1], 0.8], [0.6, p[2], 0.9]]),
  outline: bandsAt([[0, p[0], 1]]),
  body: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]]),
  lead: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  end_outline: bandsAt([[0, p[0], 1]]),
  end_body: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  thin_outline: bandsAt([[0, p[0], 1]]),
  thin: bandsAt([[0, p[1], 0.95]]),
  end_lead: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
  ring_outline: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.5]]),
  ring: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.6]]),
  crack_outline: bandsAt([[0, p[0], 0.95], [0.6, p[0], 0.6]]),
  crack: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.8]]),
  dust: bandsAt([[0, s[0], 0.8], [0.3, s[1], 0.6], [0.7, s[1], 0.32]]),
  chips: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  flash_outline: bandsAt([[0, p[0], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.65, p[3], 1]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, SMOKE[k]!)]));
const BASE = ELEMENTS.fire!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Swing radius: the blade tip circles the attacker (source) and lands straight down on the target at angle 0. */
const R = 2.0;
/** A crescent lens in the camera plane, centred at `deg` (0 = toward the target, 90 = straight up). */
const lens = (deg: number) => [90, deg, 0] as [number, number, number];
const mesh = (width: number, arc: number, radius = R) => ({ procedural: 'crescent' as const, radius, width, arc: Math.round(arc), segments: 64 });

/** The smear grows downward as nested crescents from one fixed tail angle: each lens spans tail -> its head angle and
 * is fatter relative to its span than the one before, so it covers it whole. Only the newest lens shows: one clean
 * crescent per frame, no notches where pieces meet. */
const TAIL = 84;
const SEGS: [head: number, w: number][] = [[62, 0.05], [46, 0.1], [30, 0.16], [15, 0.23], [3, 0.31], [-5, 0.36]];
/** Impact phase start; burst times are counted from the start of their phase. */
const IMPACT = 0.08;
const T0 = 0.09 - IMPACT, DT = 0.025;
const HIT = T0 + DT * (SEGS.length - 1) + 0.01;
/** The last lens holds after contact and cools through the bands; then it dissolves over two frames by thinning. */
const HOLD = 0.245;
const PARTS = ['outline', 'body', 'lead'] as const;
const smear: Emitter[] = PARTS.flatMap((part) => SEGS.map(([head, w], k): Emitter => {
  const t = T0 + DT * k;
  const last = k === SEGS.length - 1;
  const arc = TAIL - head, deg = (TAIL + head) / 2;
  const life = last ? HOLD : DT + 0.004;
  const parts = {
    outline: { width: w + 0.07, arc: arc + 3, radius: R + 0.035, life, key: 'outline' },
    body: { width: w, arc, radius: R, life, key: 'body' },
    lead: { width: w * 0.42, arc: arc - 4, radius: R - 0.012, life: last ? 0.12 : life, key: 'lead' },
  };
  const q = parts[part];
  return ({
    id: `${last ? 'end_' : ''}${q.key}_${k}`, phase: 'impact', anchor: 'source', aim: true, ...once(t),
    lifetime: q.life, size: 1, rotation3d: lens(deg), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: last ? [[0, 0.98], [0.06, 1.02], [0.3, 1], [1, 0.99]] : [[0, 1], [1, 1]],
    render: { mode: 'mesh', mesh: mesh(q.width, q.arc, q.radius), texture: 'disc', blend: 'alpha', intensity: 1 },
  });
}));

/** Dissolve: two ever thinner lenses inside the last one (same tail and head), so the smear thins away, never pops. */
const DISSIPATION = 0.45;
/** Burst times in the dissipation phase (the last lens dies at about abs 0.46). */
const THIN: [t: number, w: number, trim: number][] = [[IMPACT + HIT - 0.01 + HOLD - DISSIPATION, 0.17, 8], [IMPACT + HIT - 0.01 + HOLD + 0.085 - DISSIPATION, 0.07, 18]];
const [LAST_HEAD] = SEGS[SEGS.length - 1]!;
const thin: Emitter[] = THIN.flatMap(([t, w, trim], k) => [['thin_outline', w + 0.06, R + 0.03], ['thin', w, R]].map(([id, width, r]): Emitter => ({
  id: `${id}_${k}`, phase: 'dissipation', anchor: 'source', aim: true, ...once(t), lifetime: 0.088, size: 1,
  rotation3d: lens((TAIL + LAST_HEAD + trim) / 2), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [1, 1]],
  render: { mode: 'mesh', mesh: mesh(width as number, TAIL - LAST_HEAD - trim, r as number), texture: 'disc', blend: 'alpha', intensity: 1 },
})));

/** Billboard / ground pieces at the contact point (the target). */
const at = (id: string, t: number, life: number, size: number, render: Emitter['render'], sol: [number, number][], extra: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, ...once(t), lifetime: life, size,
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: sol, render, ...extra,
});
const flat = (texture: 'ring_hard' | 'star' | 'disc' | 'streak', order?: number): Emitter['render'] =>
  ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });
const bb = (texture: 'star' | 'streak', order?: number): Emitter['render'] =>
  ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });

const dust = (id: string, t: number, vx: number): Emitter => ({
  id, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 5,
  lifetime: [0.5, 0.66], speed: [0.1, 0.3], size: [0.34, 0.46], bursts: [{ time: t, count: 4 }], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [vx, 0.22, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.35], [0.2, 1], [0.7, 0.95], [1, 0.55]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
});

const emitters: Emitter[] = [
  // Dust rolling out low along the floor on both sides, the last layer to go.
  dust('dust_0', HIT + 0.03, 1.5), dust('dust_1', HIT + 0.03, -1.5), dust('dust_2', HIT + 0.07, 0.6), dust('dust_3', HIT + 0.07, -0.6),
  // Wind-up: the blade raised high behind the swing, a dim banded arc that shows for one beat.
  ...[['windup_outline', 0.13, 40, R + 0.03], ['windup', 0.07, 36, R]].map(([id, w, arc, r]) => ({
    id: id as string, phase: 'anticipation' as const, anchor: 'source' as const, aim: true, ...once(0.0),
    lifetime: 0.1, size: 1, rotation3d: lens(66), shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.6, 1.02], [1, 1]] as [number, number][],
    render: { mode: 'mesh' as const, mesh: mesh(w as number, arc as number, r as number), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  })),
  ...smear,
  ...thin,
  // Flat shock ring on the floor: a thin ellipse snapping out from the contact, fading over a few frames.
  at('ring_outline', HIT + 0.01, 0.26, 2.3, flat('ring_hard'), [[0, 0.3], [0.35, 0.85], [1, 1.1]]),
  at('ring', HIT + 0.01, 0.26, 2.15, flat('ring_hard'), [[0, 0.3], [0.35, 0.85], [1, 1.1]]),
  // Floor line: a flat crack flashing hot along the ground through the contact.
  at('crack_outline', HIT, 0.32, 2.0, flat('streak'), [[0, 0.5], [0.15, 1.05], [0.6, 1], [1, 0.6]]),
  at('crack', HIT, 0.24, 1.6, flat('streak'), [[0, 0.5], [0.15, 1.05], [0.6, 1], [1, 0.6]]),
  // Chips: dark chunks kicked up in a V and falling back.
  ...[-1, 1].map((s, i): Emitter => ({
    id: `chips_${i}`, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.45, 0.6], speed: [0.3, 0.9], size: [0.08, 0.12], bursts: [{ time: HIT + 0.01, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [1.3 * s, 3.4, 0], gravity: 11, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  // Sparks / embers: short hot streaks spraying up and out of the bite.
  {
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.22, 0.36], speed: [2.2, 3.6], size: [0.05, 0.075], bursts: [{ time: HIT + 0.01, count: 12 }],
    shape: { type: 'cone', angle: 55, radius: 0.05 }, space: 'world', velocity: [0, 1.8, 0], gravity: 9, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Contact flash: an outlined star pop right where the head lands.
  // Drawn under the blade (order -1) and kept small so the landed head stays readable on the hit frame.
  at('flash_outline', HIT, 0.13, 0.82, bb('star', -1), [[0, 0.7], [0.2, 1.2], [0.55, 1], [1, 0.15]], { rotation: 45 }),
  at('flash', HIT, 0.13, 0.68, bb('star', -1), [[0, 0.7], [0.2, 1.2], [0.55, 1], [1, 0.15]], { rotation: 45 }),
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/overhead',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: DISSIPATION },
    { name: 'dissipation', start: DISSIPATION, end: 1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.07, frequency: 22, seconds: 0.12 }], hitstop: { seconds: 0.08 } },
});
