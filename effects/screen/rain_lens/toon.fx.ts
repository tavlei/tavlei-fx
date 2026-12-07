// screen/rain_lens, toon (water; basic): rain drops hitting the lens and running down, a cue for rain on the camera.
// Round outlined drops (deep navy outline, blue body, a white core) pop onto the lens at fixed spots with a small
// overshoot, hold, and shrink away over a few frames; a few of them run: the drop slides down with a short stretched
// trail. Four timeslots of 1.2 s fire at the loop start and then every 1.2 s, each at its own spots, so drops are
// always landing somewhere; everything is size 0 at both loop ends, so the first and the last frame match.
// Basic tier: few drops, the centre of the view stays mostly clear. Loop only; stop() lets the drops shrink away.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';
import { carry } from '../../../spec/src/bands';

/** taxonomy/element.yaml water ramp, dark to light. */
const W = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const SLOT = 1.2;
const SLOTS = 4;
const LOOP_END = SLOT * SLOTS;
const END = LOOP_END + 0.3;
const CARRY = 0.05;
/** A drop's life: it ends where the next slot starts. */
const LIFE = SLOT - CARRY;

const discSize = (r: number) => (2 * r) / 0.9;
/** Pop on, hold, shrink away over several frames (about 0.15 s): size 0 at both ends. */
const POP: Curve = [[0, 0], [0.08, 1.25], [0.18, 1], [0.8, 1], [0.9, 0.55], [1, 0]];

/** Drop spots by slot, in the view plane (m from the centre; the view is about 2.19 m to an edge): [x, y, kind]. */
type Kind = 'big' | 'small' | 'run';
const SPOTS: [x: number, y: number, kind: Kind][][] = [
  [[-1.6, 1.3, 'run'], [1.4, 0.5, 'big'], [-0.5, -1.4, 'small'], [0.7, 1.7, 'small'], [1.9, -1.2, 'run']],
  [[0.3, 1.8, 'run'], [-1.8, -0.2, 'big'], [1.6, 1.3, 'small'], [-1.0, -1.8, 'big'], [0.9, -0.9, 'small']],
  [[1.2, 1.9, 'run'], [-1.4, 0.7, 'small'], [1.9, 0.2, 'big'], [-0.2, -1.7, 'run'], [-1.9, -1.4, 'small']],
  [[-0.9, 1.6, 'big'], [1.7, 1.0, 'run'], [-1.7, 0.2, 'run'], [0.4, -1.2, 'small'], [1.3, -1.8, 'big']],
];

const FALL: [number, number, number] = [0, -0.55, 0];
const SIZE: Record<Kind, number> = { big: 0.17, small: 0.115, run: 0.14 };

type Band = { id: string; color: string; r: number; order: number };
/** Three concentric bands per kind: outline, body, white core (core is a small disc, brightest). */
const bands = (k: Kind): Band[] => {
  const r = SIZE[k];
  return [
    { id: 'ol', color: W[0], r: r * 1.0, order: 3 },
    { id: 'body', color: W[3], r: r * 0.78, order: 4 },
    { id: 'core', color: W[4], r: r * 0.36, order: 5 },
  ];
};

const dropSub = (k: Kind, b: Band): Emitter => ({
  id: `${k}_${b.id}`, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: SLOTS * 3, lifetime: LIFE,
  speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, size: discSize(b.r), rotation: 0,
  ...(k === 'run' ? { velocity: FALL } : {}),
  sizeOverLifetime: POP, colorOverLifetime: flat(b.color),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: b.order },
});
/** The running trail: a stretched streak behind the head, an outline band under a body band (heads are the discs). */
const trailSub = (id: string, width: number, color: string, order: number): Emitter => ({
  id, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: SLOTS * 3, lifetime: LIFE,
  speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, size: width, rotation: 0, velocity: FALL,
  sizeOverLifetime: POP, colorOverLifetime: flat(color),
  render: { mode: 'stretched', stretch: 0.5, texture: 'disc', blend: 'alpha', intensity: 1, order },
});

const subs: Emitter[] = [
  ...(['big', 'small', 'run'] as Kind[]).flatMap((k) => bands(k).map((b) => dropSub(k, b))),
  trailSub('run_trail_ol', discSize(SIZE.run) * 0.8, W[0], 1),
  trailSub('run_trail', discSize(SIZE.run) * 0.55, W[2], 2),
];
const kindSubs = (k: Kind): string[] => [
  ...(k === 'run' ? ['run_trail_ol', 'run_trail'] : []), ...bands(k).map((b) => `${k}_${b.id}`),
];

const carriers: Emitter[] = SPOTS.flatMap((slot, s) => slot.map(([x, y, k], i): Emitter => ({
  id: `drop${s}_${i}`, phase: 'loop', anchor: 'source', space: 'world', loop: false, maxParticles: 1, lifetime: CARRY,
  speed: 0, rate: 0, bursts: [{ time: s * SLOT, count: 1 }], shape: { type: 'point' }, size: 0.05,
  velocity: carry([x, y, 0], CARRY), colorOverLifetime: bandsAt([[0, W[2], 0]]),
  subEmitters: kindSubs(k).map((e) => ({ trigger: 'death' as const, emitter: e })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
})));

// Draw order (one order, back to front per band): carriers (unseen), trail outline, trail body, drop outlines,
// drop bodies, drop cores.
const emitters: Emitter[] = [...carriers, ...subs];

export default defineEffect({
  id: 'screen/rain_lens',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  emitters,
});
