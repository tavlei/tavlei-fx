// weather/fog, toon (neutral; idle): layered fog over the whole view, a calm mood loop that keeps the middle of the
// playfield clear. Four banks at fixed heights and depths (far top, high, low, ground) drift sideways in one wind at
// their own speeds: the far bank slowest, the ground bank nearest and fastest (parallax). Each bank is a row of lobed
// `puff` chunks stretched along the wind, in three flat cool slate bands: a darker outline rim, a mid body and a thin
// pale core (the brightest value), so the banks read as puffy cartoon fog with stepped edges, not bars. Chunks cycle
// through a few sizes and heights, so the bank edges are lumpy. Lower banks are lighter, the far bank fainter; alpha
// is low (linear light). Timing: everything slow and continuous, nothing pops. Intro: a prewarm places every chunk
// where the loop would have it, so the first frame matches the steady loop. Loop: every bank moves a whole number of
// chunk spacings per period, so the loop repeats exactly and the seam is invisible.
// Placement: chunks sit where invisible carriers die (sub emitters on death; a carrier flies from the source to its
// spot in about a quarter second, during the intro or off screen). Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.3;
/** Loop period (s). Every bank moves a whole number of chunk spacings per period, so the loop repeats exactly. */
const P = 8;
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.2;
/** Carrier flight: CARRY_STEPS steps of 1/60 s (the rig step). A carrier fires its subs at the step its age would pass
 * its life, from where it stands before that step's move, so its life is half a step past the flight and its speed is
 * set for exactly CARRY_STEPS moves. A longer flight keeps a frame-rate change small against the offset. */
const STEP = 1 / 60;
const CARRY_STEPS = 14;
const CARRY = CARRY_STEPS * STEP;
/** Source (rig `point`) and the camera, to size each bank to the view at its depth. */
const SRC = [0, 1, 0] as const;
const CAM_Z = 6;
const HALF_FOV = Math.tan((20 * Math.PI) / 180);

/** A bank: one row of chunks at height `y` and depth `z`. `travel`: metres it moves per period, with `m` chunks in that
 * distance. Chunks cycle through the first `c` TYPES (c divides m), so the row's edge is lumpy and repeats only once
 * per travel. A chunk is a `puff` stretched along the wind to `long` times its height. `rim`: a darker outline band;
 * `body`: the chunk's colour (mid band); `core`: its inner band, lighter: thinner and a little shorter, so it sits
 * inside the body. `a` / `rimA`: alpha (linear light). */
type Bank = {
  id: string; z: number; y: number; size: number; long: number; travel: number; m: number; c: number;
  rim: string; rimA: number; body: string; core: string; a: number;
};
/** Rim height over the body's: the darker band shows above and below each chunk (a stretched quad keeps its head at
 * the particle, so a taller copy grows evenly across the wind). */
const RIM = 1.14;

/** Chunk types as [height offset, size], both in units of the bank size: big low lumps and smaller higher ones. */
const TYPES: [number, number][] = [[0, 1], [0.3, 0.72], [-0.06, 0.86], [0.22, 0.62], [0.05, 0.95], [0.34, 0.58]];

/** Banks back to front. Far banks fainter and slower, lower banks lighter; one cool slate hue throughout. */
const BANKS: Bank[] = [
  { id: 'far', rim: '#7a89a4', rimA: 0.26, z: -5, y: 3.6, size: 0.8, long: 2.5, travel: 3.0, m: 3, c: 3, body: '#9dabc4', core: '#d3dbea', a: 0.3 },
  { id: 'high', rim: '#6f809d', rimA: 0.38, z: -2.5, y: 2.2, size: 0.8, long: 2.4, travel: 3.6, m: 4, c: 4, body: '#97a7c2', core: '#d0d9e9', a: 0.4 },
  { id: 'low', rim: '#7486a3', rimA: 0.42, z: -1, y: 0.2, size: 0.7, long: 2.4, travel: 4.8, m: 6, c: 3, body: '#a2b1ca', core: '#d8e0ee', a: 0.42 },
  { id: 'ground', rim: '#7a8ca8', rimA: 0.44, z: 1.5, y: -0.25, size: 1.1, long: 2.4, travel: 6.0, m: 5, c: 5, body: '#aebcd2', core: '#e0e7f2', a: 0.44 },
];

const CHUNK_LIFE_MARGIN = 0.5;

/** An invisible carrier: flies from the source to `to` in CARRY s and dies there, firing `subs`. */
const carrier = (id: string, phase: 'intro' | 'loop', to: readonly [number, number, number], times: number[], subs: string[]): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: times.length, lifetime: CARRY + STEP / 2, speed: 0, size: 0.01,
  rate: 0, bursts: times.map((time) => ({ time, count: 1 })), shape: { type: 'point' }, space: 'world',
  velocity: [(to[0] - SRC[0]) / CARRY, (to[1] - SRC[1]) / CARRY, (to[2] - SRC[2]) / CARRY],
  colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** A drifting chunk (sub emitter): a `puff` that rides the wind for `life` s, stretched along it (its
 * head at the particle, its tail behind): `length` metres long. */
const chunk = (id: string, o: { size: number; length: number; v: number; life: number; color: string; a: number; max: number }): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: o.max, lifetime: o.life, speed: 0, size: o.size,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [o.v, 0, 0],
  colorOverLifetime: bandsAt([[0, o.color, o.a]]),
  render: { mode: 'stretched', stretch: (o.length - o.size) / o.v, texture: 'puff', blend: 'alpha', intensity: 1 },
});

function bank(b: Bank): { carriers: Emitter[]; chunks: Emitter[] } {
  const v = b.travel / P;
  const half = (CAM_Z - b.z) * HALF_FOV; // half the view width at this depth
  const d = b.travel / b.m; // chunk spacing
  const T = P / b.m; // seconds between chunks
  const xStart = -half; // a chunk's head: the rest of it trails to the left
  const xEnd = half + b.size * b.long;
  const life = (xEnd - xStart) / v + CHUNK_LIFE_MARGIN;
  const n = Math.ceil((xEnd - xStart) / d);
  const perType = Math.ceil((Math.ceil(life / T) + n + 2) / b.c) + 1;
  const carriers: Emitter[] = [];
  const rims: Emitter[] = [];
  const bodies: Emitter[] = [];
  const cores: Emitter[] = [];
  const subs = TYPES.slice(0, b.c).map(([dy, s], t) => {
    const size = b.size * s;
    const rim = `${b.id}_${t}_rim`;
    const body = `${b.id}_${t}_body`;
    const core = `${b.id}_${t}_core`;
    rims.push(chunk(rim, { size: size * RIM, length: size * b.long * 1.04, v, life, color: b.rim, a: b.rimA, max: perType }));
    bodies.push(chunk(body, { size, length: size * b.long, v, life, color: b.body, a: b.a, max: perType }));
    cores.push(chunk(core, { size: size * 0.5, length: size * b.long * 0.82, v, life, color: b.core, a: b.a, max: perType }));
    return { y: b.y + dy * b.size, ids: [rim, body, core] };
  });
  // Loop: one carrier per type, firing on that type's slots of the period, all to the left edge.
  subs.forEach((s, t) => {
    const times = Array.from({ length: b.m / b.c }, (_, i) => (t + i * b.c) * T);
    carriers.push(carrier(`${b.id}_${t}_go`, 'loop', [xStart, s.y, b.z], times, s.ids));
  });
  // Intro prewarm: chunk k sits where the loop chunk born k slots before the loop start would be, with its type.
  for (let k = 1; k <= n; k++) {
    const x = xStart + v * (k * T - INTRO);
    if (x > xEnd) break;
    const s = subs[(((-k) % b.c) + b.c) % b.c]!;
    carriers.push(carrier(`${b.id}_p${k}`, 'intro', [x, s.y, b.z], [0], s.ids));
  }
  // Draw: every rim of the bank, then every body, then every core: three flat bands per bank.
  return { carriers, chunks: [...rims, ...bodies, ...cores] };
}

const built = BANKS.map(bank);
// Carriers first (a sub listed before its parents draws its fresh particles one frame in the start colour), then the
// chunks back to front.
const emitters: Emitter[] = [...built.flatMap((b) => b.carriers), ...built.flatMap((b) => b.chunks)];

export default defineEffect({
  id: 'weather/fog',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
