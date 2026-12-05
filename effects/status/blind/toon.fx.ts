// status/blind, toon, dark: a blinded unit. Loop: an ink blindfold sits across the eyes: lobed ink puffs (dark violet
// bodies on a lighter violet rim: the dark element's inverted glow, so it reads on dark and light ground) pop in along
// a band at eye height, drift round the head and shrink away, one after another, so the band churns but never opens.
// A lighter violet middle band runs along it. Over it two lilac swirls with near-white lavender cores spin where the eyes
// are (stepped, on twos), two lavender star motes orbit the head, and a few ink drops drip off the band. Proc
// (blind starts or is re-applied): an ink burst at the face: an inverted flash (a dark six-ray star on a lilac rim),
// ink puffs and splatter flung out. Outro: the band breaks up into paler puffs that drift off and a few lilac glints
// pop as the sight comes back. Basic tier: small, low saturation.
// Every part sits at eye height: it is born where an unseen carrier, sent up from the body centre, dies
// (spec/src/bands.ts `carry`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml dark ramp, dark to light. */
const D = ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = bandsAt([[0, D[2], 0]]);

const INTRO = 0.05;
const LOOP_END = 1.65;
const END = 2.25;
const P = LOOP_END - INTRO;

/** Eye height above the body centre (the source). */
const EYE = 0.6;
/** Carrier flight: two simulation steps. */
const CARRY = 0.05;

type Phase = 'intro' | 'loop' | 'outro' | 'proc';
/** An unseen carrier that flies from the source to `at` and fires `subs` there, at each of `times`. */
const carrier = (id: string, phase: Phase, at: Vec3, subs: string[], times: number[]): Emitter => ({
  id, phase, anchor: 'source', space: 'world', loop: phase === 'loop', maxParticles: 4, lifetime: CARRY, speed: 0,
  size: 0.05, rate: 0, bursts: times.map((time) => ({ time, count: 1 })), shape: { type: 'point' },
  velocity: carry(at, CARRY), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 4, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, ...o,
});

// ---- The ink band: six spots along the eyes, each pops a puff every 0.4 s (staggered), a puff lives 0.6 s.
const SPOTS: Vec3[] = [-0.52, -0.31, -0.1, 0.11, 0.32, 0.52].map((x, i) => [x, EYE + [0.02, -0.04, 0.04, -0.02, 0.04, -0.01][i]!, 0.12]);
const PUFF_LIFE = 0.6;
const EVERY = 0.4;
/** Pop in past full size, hold, shrink away. */
const PUFF_POP: [number, number][] = [[0, 0.35], [0.12, 1.15], [0.25, 1], [0.75, 0.92], [1, 0.25]];
/** A band puff: a violet rim under a dark ink body, both drifting round the head. */
const puffPair = (id: string, size: number): Emitter[] => [
  sub({
    id: `${id}_rim`, lifetime: PUFF_LIFE, size: size * 1.24, velocity: [0.28, 0, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, D[3], 1], [0.15, D[2], 1]]), sizeOverLifetime: PUFF_POP,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  sub({
    id: `${id}_ink`, lifetime: PUFF_LIFE, size, velocity: [0.28, 0, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, D[2], 1], [0.15, D[1], 1]]), sizeOverLifetime: PUFF_POP,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  sub({
    // The lighter middle band: a smaller violet puff along the middle of the band.
    id: `${id}_mid`, lifetime: PUFF_LIFE, size: size * 0.5, velocity: [0.28, 0, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, D[3], 1], [0.15, D[2], 1]]), sizeOverLifetime: PUFF_POP,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  }),
];
const band: Emitter[] = SPOTS.flatMap((at, i) => {
  const size = i === 0 || i === 5 ? 0.3 : 0.38;
  const pair = puffPair(`band${i}`, size);
  const off = ((i * 3) % 6) * (EVERY / 6);
  const times = Array.from({ length: Math.round(P / EVERY) }, (_, k) => off + k * EVERY);
  // the intro fills the band at once (prewarm), the loop keeps it churning through the seam
  return [carrier(`band${i}_pre`, 'intro', at, pair.map((e) => e.id), [0]), carrier(`band${i}_carrier`, 'loop', at, pair.map((e) => e.id), times), ...pair];
});

// ---- Swirls over the eyes: two crescents (a big one and a small one turned half round) make a spiral; four fixed
// angles fire in turn every 0.1 s, so the swirl spins on twos.
const EYES: Vec3[] = [[-0.2, EYE + 0.01, 0.2], [0.2, EYE + 0.01, 0.2]];
const STEP_T = 0.1;
const swirls: Emitter[] = EYES.flatMap((at, e) =>
  [0, 1, 2, 3].flatMap((j) => {
    const angle = j * 90 + (e === 1 ? 45 : 0);
    const arcs = [
      sub({
        id: `swirl${e}_${j}_big`, lifetime: STEP_T + 0.008, size: 0.37, rotation: angle,
        colorOverLifetime: bandsAt([[0, D[3], 1]]),
        render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
      }),
      sub({
        id: `swirl${e}_${j}_small`, lifetime: STEP_T + 0.008, size: 0.21, rotation: angle + 180,
        colorOverLifetime: bandsAt([[0, D[4], 1]]),
        render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 },
      }),
    ];
    const times = Array.from({ length: Math.round(P / (4 * STEP_T)) }, (_, k) => j * STEP_T + k * 4 * STEP_T);
    return [carrier(`swirl${e}_${j}_carrier`, 'loop', at, arcs.map((x) => x.id), times), ...arcs];
  }),
);

// ---- Motes orbiting the head: two near-white lavender stars on a violet rim, opposite each other, step round a tilted
// ellipse at eye height (eight spots, one step every 0.1 s, on twos like the swirls).
const ORBIT = Array.from({ length: 8 }, (_, j): Vec3 => {
  const a = (j / 8) * 2 * Math.PI;
  return [0.66 * Math.cos(a), EYE + 0.05 - 0.12 * Math.sin(a), 0.3 * Math.sin(a)];
});
const motes: Emitter[] = [
  ...ORBIT.map((at, j) => carrier(`mote_carrier${j}`, 'loop', at, ['mote_rim', 'mote'],
    Array.from({ length: Math.round(P / (4 * STEP_T)) }, (_, k) => (j % 4) * STEP_T + k * 4 * STEP_T))),
  sub({
    id: 'mote_rim', maxParticles: 6, lifetime: STEP_T + 0.008, size: 0.17, rotation: 0,
    colorOverLifetime: bandsAt([[0, D[2], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  sub({
    id: 'mote', maxParticles: 6, lifetime: STEP_T + 0.008, size: 0.11, rotation: 0,
    colorOverLifetime: bandsAt([[0, D[4], 1]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  }),
];

// ---- Drips: small ink drops fall off the band.
const drips: Emitter[] = [
  carrier('drip_carrier', 'loop', [0, EYE - 0.12, 0.12], ['drips'], [0.15, 0.7, 1.2]),
  sub({
    id: 'drips', maxParticles: 8, lifetime: [0.4, 0.5], size: [0.07, 0.09], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.3 }, velocity: [0, -0.5, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, D[2], 1], [0.3, D[1], 1], [0.8, D[1], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

// ---- Proc: ink burst at the face.
const FACE: Vec3 = [0, EYE, 0.15];
const procIds = ['burst_rim', 'burst_star', 'burst_puffs', 'burst_splat'];
const proc: Emitter[] = [
  carrier('burst_carrier', 'proc', FACE, procIds, [0]),
  sub({
    // Inverted flash: a dark six-ray star on a lilac rim; the lilac rim is the brightest value of the effect.
    id: 'burst_rim', lifetime: 0.2, size: 1.6, rotation: 15,
    colorOverLifetime: bandsAt([[0, D[4], 1], [0.3, D[3], 1], [0.65, D[2], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  sub({
    id: 'burst_star', lifetime: 0.2, size: 1.2, rotation: 15,
    colorOverLifetime: bandsAt([[0, D[2], 1], [0.3, D[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
  }),
  sub({
    id: 'burst_puffs', maxParticles: 8, lifetime: [0.4, 0.5], size: [0.3, 0.4], bursts: [{ time: 0, count: 7 }],
    shape: { type: 'sphere', radius: 0.15 }, speed: [1.0, 1.5], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, D[2], 1], [0.25, D[1], 1], [0.75, D[1], 0.55]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.35, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'burst_splat', maxParticles: 10, lifetime: [0.3, 0.42], size: [0.07, 0.1], bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.1 }, speed: [2.2, 3.0], gravity: 6,
    colorOverLifetime: bandsAt([[0, D[3], 1], [0.25, D[2], 1], [0.6, D[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

// ---- Outro: the band breaks up into paler puffs and lilac glints pop (the sight comes back).
const outroIds = ['clear_puffs', 'clear_glints'];
const outro: Emitter[] = [
  carrier('clear_carrier', 'outro', FACE, outroIds, [0.02]),
  sub({
    id: 'clear_puffs', maxParticles: 8, lifetime: [0.45, 0.55], size: [0.28, 0.36], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.3 }, speed: [0.5, 0.8], velocity: [0, 0.3, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, D[2], 0.9], [0.35, D[2], 0.6], [0.7, D[2], 0.3]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'clear_glints', maxParticles: 6, lifetime: [0.3, 0.4], size: [0.12, 0.16], bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.35 }, speed: [0.3, 0.6], rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, D[4], 1], [0.35, D[3], 1], [0.7, D[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

export default defineEffect({
  id: 'status/blind',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: { dark: { gradients: {} } },
  // Draw order: rims under bodies (order -1), band and drips (0), swirls (2), flash and glints (3-4).
  emitters: [...band, ...drips, ...swirls, ...motes, ...proc, ...outro],
});
