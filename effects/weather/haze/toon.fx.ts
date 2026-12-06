// weather/haze, toon (neutral; idle): a see-through ambient haze over the whole view, the light sister of weather/fog
// (the opaque 4-tone wall). Five layers of long, flat, low-alpha sheets at three depths and several heights drift
// sideways in one wind (back slow, front fast: parallax). A sheet is a hard-edged `puff` stretched along the wind, so
// overlaps step the tone in flat toon bands while the scene stays visible through every one of them. Heavier near
// the floor, thinner upward, and a high band of faint streaks reaches the top of the view, so the haze fills the frame
// and not only its middle. Colours: one cool slate, a mid tone that lightens a dark scene and dims a light one, and a
// paler slate on the high streaks. Timing: slow and continuous, nothing pops. Intro: a prewarm places every sheet
// where (and at the age) the loop would have it, so the first frame matches the steady loop. Loop: each slot launches
// one sheet per period and the sheets move a whole period's travel, so the loop repeats exactly (clean seam).
// Placement: sheets sit where invisible carriers die (sub emitters on death; a carrier flies from the source to its
// spot in about a quarter second, during the intro or off screen). Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const STEP = 1 / 60;
const INTRO = 0.3;
/** Loop period (s): long, so even the slow back layer moves more than a view width per period (no visible repeat). */
const P = 24;
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.2;
/** Carrier flight in rig steps (see weather/fog: a carrier fires its subs half a step past the flight). */
const CARRY_STEPS = 14;
const CARRY = CARRY_STEPS * STEP;
/** Source (rig `point`), the floor and the camera, to size each layer to the view at its depth. */
const SRC = [0, 1, 0] as const;
const FLOOR = 0;
const CAM_Z = 6;
const HALF_FOV = Math.tan((20 * Math.PI) / 180);

/** Cool slate, mid value (reads on both backgrounds: lifts a dark scene, dims a light one) and a paler slate. */
const MID = '#8f9cb6';
const PALE = '#c4cee0';
/** A darker slate for the near sheets: they span the most screen, so they stay the faintest on a dark scene. */
const LOW = '#76839e';

/** A layer: sheets of height `h` (centre `y` above the floor) and `long` x h long at depth `z`, drifting at `v` m/s,
 * about `gap` metres apart, colour `color` at coverage `a` (linear light: see docs/style/toon.md, Alpha). Per sheet:
 * size x [0.75, 0.75 + `spread`], height +-`jy` x h, launch time +-0.3 slot (a fixed draw). `swell`: the share of
 * sheets that rise and sink slowly as they cross. */
type Layer = {
  id: string; z: number; y: number; h: number; long: number; v: number; gap: number; jy: number; spread: number;
  color: string; a: number; swell: number;
};

const LAYERS: Layer[] = [
  { id: 'far_high', z: -4, y: 3.2, h: 1.1, long: 7, v: 0.16, gap: 2.1, jy: 0.8, spread: 0.6, color: PALE, a: 0.022, swell: 0 },
  { id: 'far_low', z: -4, y: 0.8, h: 1.6, long: 4.5, v: 0.2, gap: 2, jy: 0.4, spread: 0.6, color: MID, a: 0.035, swell: 0.4 },
  { id: 'mid_high', z: -1, y: 1.9, h: 0.8, long: 6, v: 0.26, gap: 2.2, jy: 0.7, spread: 0.7, color: PALE, a: 0.025, swell: 0 },
  { id: 'mid_low', z: -1, y: 0.45, h: 1.2, long: 4, v: 0.3, gap: 1.9, jy: 0.3, spread: 0.6, color: MID, a: 0.035, swell: 0.4 },
  { id: 'front', z: 2.5, y: 0.25, h: 1.5, long: 3.5, v: 0.45, gap: 3.2, jy: 0.4, spread: 0.6, color: LOW, a: 0.03, swell: 0.5 },
];

/** Deterministic draws per layer (mulberry32), so every build and engine places the same sheets. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const flat = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];

/** An invisible carrier: flies from the source to `to` in CARRY s and dies there, firing `subs`. */
const carrier = (id: string, phase: 'intro' | 'loop', to: readonly [number, number, number], time: number, subs: string[]): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 1, lifetime: CARRY + STEP / 2, speed: 0, size: 0.01,
  rate: 0, bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'world',
  velocity: [(to[0] - SRC[0]) / CARRY, (to[1] - SRC[1]) / CARRY, (to[2] - SRC[2]) / CARRY],
  colorOverLifetime: flat('#ffffff', 0),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** A drifting sheet (sub emitter): a `puff` that rides the wind for `life` s, stretched along it to `length` metres
 * (its head at the particle, its tail behind). */
const sheet = (id: string, o: { size: number; length: number; v: number; life: number; color: string; a: number; max: number; swell?: Emitter['sizeOverLifetime'] }): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: o.max, lifetime: o.life, speed: 0, size: o.size,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [o.v, 0, 0],
  colorOverLifetime: flat(o.color, o.a),
  ...(o.swell ? { sizeOverLifetime: o.swell } : {}),
  render: { mode: 'stretched', stretch: (o.length - o.size) / o.v, texture: 'puff', blend: 'alpha', intensity: 1 },
});

function layer(L: Layer, seed: number): { carriers: Emitter[]; sheets: Emitter[] } {
  const rand = rng(seed);
  const half = (CAM_Z - L.z) * HALF_FOV; // half the view width at this depth
  const travel = L.v * P;
  const m = Math.max(1, Math.round(travel / L.gap)); // sheets per period
  const T = P / m;
  const maxLen = (0.75 + L.spread) * 1.6 * L.h * L.long;
  const xStart = -half; // a sheet's head: the rest of it trails off the left edge
  const xEnd = half + maxLen;
  const life = (xEnd - xStart) / L.v + 0.5;
  const max = Math.ceil(life / P) + Math.ceil((xEnd - xStart) / travel) + 2;
  const carriers: Emitter[] = [];
  const sheets: Emitter[] = [];
  for (let s = 0; s < m; s++) {
    const f = 0.75 + L.spread * rand();
    const y = FLOOR + L.y + (rand() * 2 - 1) * L.jy * L.h;
    const time = Math.round(((s + (rand() * 0.6 - 0.3)) * T + P) % P / STEP) * STEP;
    const size = L.h * f;
    const length = size * L.long;
    // A swelling sheet rises to 1.4x and sinks back about twice as it crosses, from its own phase.
    const swells = rand() < L.swell;
    const ph = rand();
    const grow = (t: number) => 1 + 0.2 * (1 - Math.cos(2 * Math.PI * (2 * t + ph)));
    /** The swell over the rest of a life that starts at age `a0` (prewarm copies are born mid-crossing). */
    const swellFrom = (a0: number): Emitter['sizeOverLifetime'] =>
      swells ? Array.from({ length: 25 }, (_, k): [number, number] => [k / 24, grow((a0 + (k / 24) * (life - a0)) / life)]) : undefined;
    const id = `${L.id}_${s}`;
    sheets.push(sheet(id, { size, length, v: L.v, life, color: L.color, a: L.a, max, swell: swellFrom(0) }));
    // Loop: this slot's sheet launches at `time` every period, at the left edge.
    carriers.push(carrier(`${id}_go`, 'loop', [xStart, y, L.z], time, [id]));
    // Intro prewarm: the copies launched one, two... periods before the loop start, where they would be now. A swelling
    // copy gets its own sheet that starts at the age the loop copy would have there, so its swell matches too.
    for (let q = 1; ; q++) {
      const x = xStart + L.v * (q * P - time - INTRO);
      if (x > xEnd) break;
      let pid = id;
      if (swells) {
        const a0 = Math.max(0, (x - xStart) / L.v);
        pid = `${id}_p${q}`;
        sheets.push(sheet(pid, { size, length, v: L.v, life: life - a0, color: L.color, a: L.a, max: 1, swell: swellFrom(a0) }));
      }
      carriers.push(carrier(`${id}_p${q}_in`, 'intro', [x, y, L.z], 0, [pid]));
    }
  }
  return { carriers, sheets };
}

const built = LAYERS.map((L, i) => layer(L, 11 + i * 97));

// Carriers first (a sub listed before its parents draws its fresh particles one frame in the start colour), then the
// sheets back to front.
const emitters: Emitter[] = [...built.flatMap((b) => b.carriers), ...built.flatMap((b) => b.sheets)];

export default defineEffect({
  id: 'weather/haze',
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
