// weather/fog, toon (neutral; idle): ground mist, a calm mood loop. Three layers of wide, flat sheets lie on the floor
// (y = 0) at three depths and drift sideways in one wind: the back layer slow, the front layer fast (parallax). A sheet
// is a `puff` stretched long along the wind, in two flat cool slate bands (body and a thinner pale core); where the
// layers overlap near the floor the mist stacks into denser hard-stop value bands, and it thins upward. Above the back
// layer a few small lobed puffs break the top edge. Every sheet has its own size, height and gap (a fixed pseudo-random
// draw per slot), so no cluster repeats inside the view. Lower alpha (linear light). Timing: slow and continuous,
// nothing pops. Intro: a prewarm places every sheet where the loop would have it, so the first frame matches the
// steady loop. Loop: each slot launches one sheet per period and the sheets move a whole period's travel, so the loop
// repeats exactly. Placement: sheets sit where invisible carriers die (sub emitters on death; a carrier flies from the
// source to its spot in about a quarter second, during the intro or off screen).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const STEP = 1 / 60;
const INTRO = 0.3;
/** Loop period (s): long, so even the slow back layer moves more than a view width per period (no visible repeat). */
const P = 24;
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.2;
/** Carrier flight: CARRY_STEPS steps of 1/60 s (the rig step). A carrier fires its subs at the step its age would pass
 * its life, from where it stands before that step's move, so its life is half a step past the flight and its speed is
 * set for exactly CARRY_STEPS moves. A longer flight keeps a frame-rate change small against the offset. */
const CARRY_STEPS = 14;
const CARRY = CARRY_STEPS * STEP;
/** Source (rig `point`), the floor and the camera, to size each layer to the view at its depth. */
const SRC = [0, 1, 0] as const;
const FLOOR = 0;
const CAM_Z = 6;
const HALF_FOV = Math.tan((20 * Math.PI) / 180);

/** A layer: sheets of height `h` (centre `y` above the floor) and `long` x h long at depth `z`, drifting at `v` m/s,
 * about `gap` metres apart. Per sheet: size x [0.75, 1.3], height +-`jy` x h, launch time +-0.3 slot (a fixed draw).
 * `core`: the pale inner band, `coreH` x the sheet height; `a`: alpha (linear light). */
type Layer = {
  id: string; z: number; y: number; h: number; long: number; v: number; gap: number; jy: number;
  body: string; core?: string; coreH: number; a: number; coreA: number;
};

const LAYERS: Layer[] = [
  { id: 'back', z: -3, y: 0.24, h: 0.62, long: 5, v: 0.28, gap: 1.1, jy: 0.25, body: '#a3b1c8', core: '#d5dde9', coreH: 0.45, a: 0.3, coreA: 0.28 },
  { id: 'wisp', z: -2.9, y: 0.5, h: 0.46, long: 2.6, v: 0.3, gap: 1.5, jy: 0.25, body: '#b7c3d6', core: '#e2e8f2', coreH: 0.5, a: 0.38, coreA: 0.3 },
  { id: 'mid', z: -0.5, y: 0.1, h: 0.95, long: 4.5, v: 0.34, gap: 1.2, jy: 0.2, body: '#a8b6cd', core: '#d8e0ec', coreH: 0.5, a: 0.36, coreA: 0.32 },
  { id: 'front', z: 2, y: 0.02, h: 1.3, long: 4, v: 0.42, gap: 1.3, jy: 0.1, body: '#98a8c1', core: '#dce4ef', coreH: 0.45, a: 0.42, coreA: 0.36 },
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

/** An invisible carrier: flies from the source to `to` in CARRY s and dies there, firing `subs`. */
const carrier = (id: string, phase: 'intro' | 'loop', to: readonly [number, number, number], time: number, subs: string[]): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 1, lifetime: CARRY + STEP / 2, speed: 0, size: 0.01,
  rate: 0, bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'world',
  velocity: [(to[0] - SRC[0]) / CARRY, (to[1] - SRC[1]) / CARRY, (to[2] - SRC[2]) / CARRY],
  colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** A drifting sheet (sub emitter): a `puff` that rides the wind for `life` s, stretched along it to `length` metres
 * (its head at the particle, its tail behind). */
const sheet = (id: string, o: { size: number; length: number; v: number; life: number; color: string; a: number; max: number }): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: o.max, lifetime: o.life, speed: 0, size: o.size,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [o.v, 0, 0],
  colorOverLifetime: bandsAt([[0, o.color, o.a]]),
  render: { mode: 'stretched', stretch: (o.length - o.size) / o.v, texture: 'puff', blend: 'alpha', intensity: 1 },
});

function layer(L: Layer, seed: number): { carriers: Emitter[]; sheets: Emitter[] } {
  const rand = rng(seed);
  const half = (CAM_Z - L.z) * HALF_FOV; // half the view width at this depth
  const travel = L.v * P;
  const m = Math.max(1, Math.round(travel / L.gap)); // sheets per period
  const T = P / m;
  const maxLen = 1.3 * L.h * L.long;
  const xStart = -half; // a sheet's head: the rest of it trails off the left edge
  const xEnd = half + maxLen;
  const life = (xEnd - xStart) / L.v + 0.5;
  const max = Math.ceil(life / P) + Math.ceil((xEnd - xStart) / travel) + 2;
  const carriers: Emitter[] = [];
  const bodies: Emitter[] = [];
  const cores: Emitter[] = [];
  for (let s = 0; s < m; s++) {
    const f = 0.75 + 0.55 * rand();
    const y = FLOOR + L.y + (rand() * 2 - 1) * L.jy * L.h;
    const time = Math.round(((s + (rand() * 0.6 - 0.3)) * T + P) % P / STEP) * STEP;
    const size = L.h * f;
    const length = size * L.long;
    const ids = [`${L.id}_${s}_body`];
    bodies.push(sheet(ids[0]!, { size, length, v: L.v, life, color: L.body, a: L.a, max }));
    if (L.core) {
      ids.push(`${L.id}_${s}_core`);
      cores.push(sheet(ids[1]!, { size: size * L.coreH, length: length * 0.85, v: L.v, life, color: L.core, a: L.coreA, max }));
    }
    // Loop: this slot's sheet launches at `time` every period, at the left edge.
    carriers.push(carrier(`${L.id}_${s}_go`, 'loop', [xStart, y, L.z], time, ids));
    // Intro prewarm: the copies launched one, two... periods before the loop start, where they would be now.
    for (let q = 1; ; q++) {
      const x = xStart + L.v * (q * P - time - INTRO);
      if (x > xEnd) break;
      carriers.push(carrier(`${L.id}_${s}_p${q}`, 'intro', [x, y, L.z], 0, ids));
    }
  }
  // Draw: every body of the layer, then every core, so the cores form one paler inner band.
  return { carriers, sheets: [...bodies, ...cores] };
}

const built = LAYERS.map((L, i) => layer(L, 7 + i * 101));
// Carriers first (a sub listed before its parents draws its fresh particles one frame in the start colour), then the
// sheets back to front.
const emitters: Emitter[] = [...built.flatMap((b) => b.carriers), ...built.flatMap((b) => b.sheets)];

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
