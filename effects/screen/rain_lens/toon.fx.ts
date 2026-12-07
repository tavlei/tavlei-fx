// screen/rain_lens, toon (water; basic): rain drops hitting the lens and running down, a cue for rain on the camera.
// Round outlined drops (deep navy outline, blue body, a white core) pop onto the lens at fixed spots with a small
// overshoot, hold, and shrink away over a few frames; a few of them run: the drop slides down with a short stretched
// trail. A drop lands every 0.24 s (staggered lifetimes per kind), so the lens always holds
// drops of mixed ages; drops outlive the loop end and a seed at t=0 puts them in the first cycle, so the loop closes.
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

const LOOP_END = 4.8;
const END = LOOP_END + 0.3;
const CARRY = 0.05;
/** A drop lands every GAP seconds, round the loop, so the lens always holds drops of mixed ages. */
const GAP = 0.24;

const discSize = (r: number) => (2 * r) / 0.9;
/** Pop on, hold, shrink away over several frames: size 0 at both ends. */
const POP: Curve = [[0, 0], [0.08, 1.25], [0.18, 1], [0.7, 1], [0.86, 0.85], [0.93, 0.6], [0.935, 0], [1, 0]];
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
/** Life of a drop by kind (staggered, so drops die at different times). */
const LIFES: Record<Kind, number> = { big: 1.3, small: 0.95, run: 1.2 };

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

/** The small white core never shrinks to a speck: it holds, then hard-cuts to 0 early (at u=0.8). */
const coreCurve = (c: Curve): Curve => {
  const keep = c.filter(([t]) => t < 0.78);
  const last = keep[keep.length - 1] ?? [0, 0];
  return [...keep, [0.78, Math.max(last[1], 0.9)], [0.8, 0], [1, 0]] as Curve;
};
const dropSub = (id: string, k: Kind, b: Band, life: number, curve: Curve): Emitter => ({
  id: `${id}_${b.id}`, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 1, lifetime: life,
  speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, size: discSize(b.r), rotation: 0,
  ...(k === 'run' ? { velocity: FALL } : {}),
  sizeOverLifetime: b.id === 'core' ? coreCurve(curve) : curve, colorOverLifetime: flat(b.color),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: b.order },
});
/** The running trail: a stretched streak behind the head, an outline band under a body band (heads are the discs). */
const trailSub = (id: string, width: number, color: string, order: number, life: number, curve: Curve): Emitter => ({
  id, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 1, lifetime: life,
  speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, size: width, rotation: 0, velocity: FALL,
  sizeOverLifetime: curve, colorOverLifetime: flat(color),
  render: { mode: 'stretched', stretch: 0.5, texture: 'disc', blend: 'alpha', intensity: 1, order },
});

/** Every drop has its own emitters (so a seed drop can carry its own remaining curve). */
const subsFor = (tag: string, k: Kind, life: number, curve: Curve): { ids: string[]; list: Emitter[] } => {
  const list: Emitter[] = bands(k).map((b) => dropSub(`${tag}_${k}`, k, b, life, curve));
  const ids = list.map((e) => e.id);
  if (k === 'run') {
    list.push(trailSub(`${tag}_tol`, discSize(SIZE.run) * 0.8, W[0], 1, life, curve),
      trailSub(`${tag}_tb`, discSize(SIZE.run) * 0.55, W[2], 2, life, curve));
    ids.push(`${tag}_tol`, `${tag}_tb`);
  }
  return { ids, list };
};

const ALL: [number, number, Kind][] = SPOTS.flat();
const N = Math.round(LOOP_END / GAP);
const carriers: Emitter[] = [];
const subs: Emitter[] = [];
const addDrop = (tag: string, x: number, y: number, k: Kind, time: number, life: number, curve: Curve, loop: boolean) => {
  const { ids, list } = subsFor(tag, k, life, curve);
  subs.push(...list);
  carriers.push({
    id: `drop_${tag}`, phase: 'loop', anchor: 'source', space: 'world', loop, maxParticles: 1, lifetime: CARRY,
    speed: 0, rate: 0, bursts: [{ time, count: 1 }], shape: { type: 'point' }, size: 0.05,
    velocity: carry([x, y, 0], CARRY), colorOverLifetime: bandsAt([[0, W[2], 0]]),
    subEmitters: ids.map((e) => ({ trigger: 'death' as const, emitter: e })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  });
};
const tail = (u0: number): Curve => {
  const val = (u: number): number => {
    for (let i = 1; i < POP.length; i++) {
      const [t0, v0] = POP[i - 1]!;
      const [t1, v1] = POP[i]!;
      if (u <= t1) return v0 + ((v1 - v0) * (u - t0)) / (t1 - t0);
    }
    return 0;
  };
  const pts: [number, number][] = [[0, +val(u0).toFixed(4)]];
  for (const [t, v] of POP) if (t > u0) pts.push([+((t - u0) / (1 - u0)).toFixed(4), v]);
  return pts;
};
for (let j = 0; j < N; j++) {
  const [x, y, k] = ALL[(j * 7) % ALL.length]!;
  const start = 0.1 + j * GAP;
  addDrop(`d${j}`, x, y, k, start, LIFES[k], POP, true);
  // A drop that outlives the loop end lives on past the restart. The first cycle has no previous one, so a seed
  // (fires once, at t=0) puts that drop there at its steady-state age.
  const age = LOOP_END - start;
  const rest = LIFES[k] - age;
  if (rest > 0.15) {
    addDrop(`s${j}`, x, k === 'run' ? y + FALL[1] * age : y, k, 0, rest, tail(age / LIFES[k]), false);
  }
}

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
