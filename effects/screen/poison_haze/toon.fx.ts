// screen/poison_haze, toon (poison; basic): a green haze creeping in from the edges of the view, a cue for a poisoned state.
// A dark green frame (a ring whose inner edge is a circle a little wider than the view) carries fat rounded lobes that
// creep in and sink back on a slow wobble, each lobe with a deep outline shell and a light rim lobe at its inner tip;
// the lightest band is always the inward point. A few outlined bubbles swell, hold and pop near the edges, each on its own offset, so the pops never line up.
// Basic tier: the centre of the view stays clear. Loop only (everything is born at the loop start and every cycle
// closes on the period, so the first and the last frame match); stop() lets the haze thin out in a short outro.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';
import { carry } from '../../../spec/src/bands';

/** taxonomy/element.yaml poison ramp, dark to light. */
const G = ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const LOOP_END = 4.8;
const END = 5.1;
const P = LOOP_END;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc`, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type Rot = [[number, number], [number, number], [number, number]];
/** Meshes lie in XZ: spin round their own normal (y), then stand up to face the camera (x 90). */
const STAND: Rot = [[90, 90], [0, 0], [0, 0]];

/** The view at the effect plane is about 2.19 m from the centre to an edge and 3.1 m to a corner. */
const OUT = 3.6;

const ring = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** A lobe: a crescent on a ring of `radius` whose inner edge bulges `width` toward the centre; a wide `arc` makes it fat. */
const lobe = (radius: number, width: number, arc: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 24 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
const at = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, speed: 0, textureSheet: FLAT };

/** Slow wobble of one lobe set as a scale of its crescent (smaller = further in): `BEATS` smooth cycles a period, phase
 * `o` in cycles. f(0) = f(1), so the loop closes. */
const BEATS = 2;
const wobble = (o: number, out: number, inn: number): Curve => {
  const pts: [number, number][] = [];
  const N = BEATS * 12;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const g = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t * BEATS + o));
    pts.push([+t.toFixed(4), +(out + (inn - out) * g).toFixed(4)]);
  }
  return pts;
};

type SetOpts = {
  radius: number; width: number; arc: number; color: string; angle: [number, number]; count: number; o: number;
  out: number; inn: number; order: number;
};
/** Lobes form at the loop start and keep their place the whole period. */
const lobeSet = (id: string, k: SetOpts): Emitter => ({
  ...at, id, phase: 'loop', loop: true, rate: 0, bursts: [{ time: 0, count: k.count }], maxParticles: 2 * k.count,
  lifetime: P + 0.02, rotation3d: [[90, 90], k.angle, [0, 0]], size: 1, sizeOverLifetime: wobble(k.o, k.out, k.inn),
  colorOverLifetime: flat(k.color), render: { ...lobe(k.radius, k.width, k.arc), order: k.order },
});

/** Edge lobes at fixed angles (each lobe is its own emitter, so its outline shell shares its angle exactly): fat rounded
 * lobes all round, alternate lobes wobble half a cycle apart so the haze never opens. */
const EDGE_N = 6;
const lobes: Emitter[] = Array.from({ length: EDGE_N }, (_, i): Emitter[] => {
  const k = { radius: 2.5, angle: [i * (360 / EDGE_N) + 4, i * (360 / EDGE_N) + 4] as [number, number], count: 1,
    o: (i % 2) * 0.5 + i * 0.03, out: 1.12, inn: 0.95 };
  const w = i % 2 ? 0.55 : 0.7;
  return [
    lobeSet(`shell${i}`, { ...k, width: w + 0.14, arc: 52, color: G[0], order: 1 }),
    lobeSet(`lobe${i}`, { ...k, width: w, arc: 46, color: G[2], order: 2 }),
  ];
}).flat();
// Corner billows: one fat lobe per corner (corners at 45, 135, 225, 315 degrees), shell, body, light rim.
const corners: Emitter[] = [45, 135, 225, 315].flatMap((c, i) => {
  const k = { radius: 3.2, angle: [c, c] as [number, number], count: 1, o: i * 0.27, out: 1.06, inn: 0.94 };
  return [
    lobeSet(`corner_shell${i}`, { ...k, width: 1.35, arc: 52, color: G[0], order: 1 }),
    lobeSet(`corner${i}`, { ...k, width: 1.2, arc: 46, color: G[2], order: 2 }),
    lobeSet(`corner_rim${i}`, { ...k, width: 1.2, arc: 24, color: G[3], order: 3, angle: [c, c] }),
  ];
});

/** Bubbles: unseen carriers fire two bands (outline, body) at fixed spots near the edges. Each bubble swells with a
 * small overshoot, holds, then pops down over several frames. Four bubble slots, each with its own start offset and
 * two cycles a loop at two different spots, so the pops never line up and the spots change. */
const CARRY = 0.05;
const BLIFE = 2.0;
const HALF = P / 2;
/** [x, y] for cycle A and cycle B of each slot, with the slot's start offset in seconds. */
const SLOTS: { o: number; at: [[number, number], [number, number]] }[] = [
  { o: 0.1, at: [[-1.75, 0.5], [1.6, -0.5]] },
  { o: 0.7, at: [[1.5, -1.3], [-1.2, 1.5]] },
  { o: 1.3, at: [[-0.6, 1.85], [0.7, -1.8]] },
  { o: 1.9, at: [[1.8, 0.9], [-1.8, -1.0]] },
];
/** Swell, hold, wobble, pop over the last fifth of the life; size 0 at both ends. */
const BUBBLE: Curve = [[0, 0], [0.06, 1.2], [0.12, 1], [0.72, 1.04], [0.78, 1.25], [0.88, 0.6], [0.95, 0.25], [1, 0]];
const discSize = (r: number) => (2 * r) / 0.9;
const bubbleSub = (id: string, size: number, color: string, order: number): Emitter => ({
  id, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 1, lifetime: BLIFE,
  speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, size, rotation: 0,
  sizeOverLifetime: BUBBLE, colorOverLifetime: flat(color),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
});
const bubbles: Emitter[] = SLOTS.flatMap((sl, k) => sl.at.flatMap(([x, y], c): Emitter[] => {
  const id = `bub${k}_${c}`;
  return [
    {
      id: `${id}_carrier`, phase: 'loop', anchor: 'source', space: 'world', loop: true, maxParticles: 1, lifetime: CARRY,
      speed: 0, rate: 0, bursts: [{ time: sl.o + c * HALF, count: 1 }], shape: { type: 'point' }, size: 0.05,
      velocity: carry([x, y, 0], CARRY), colorOverLifetime: bandsAt([[0, G[2], 0]]),
      subEmitters: ['ol', 'body'].map((e) => ({ trigger: 'death' as const, emitter: `${id}_${e}` })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    bubbleSub(`${id}_ol`, discSize(0.27), G[0], 4),
    bubbleSub(`${id}_body`, discSize(0.2), G[4], 5),
  ];
}));

// Draw order: frame shells, frame bodies, lobe shells and bodies, corner billows, bubbles.
const emitters: Emitter[] = [
  { id: 'band_ol', phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, lifetime: P + 0.02,
    size: 1, rotation3d: STAND, colorOverLifetime: flat(G[0]), render: ring(1.95, OUT) },
  { id: 'band', phase: 'loop', ...at, loop: true, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, lifetime: P + 0.02,
    size: 1, rotation3d: STAND, colorOverLifetime: flat(G[1]), render: ring(2.1, OUT) },
  ...lobes,
    ...bubbles,
];

export default defineEffect({
  id: 'screen/poison_haze',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: {} } },
  emitters,
});
