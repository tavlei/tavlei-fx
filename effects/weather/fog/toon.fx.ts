// weather/fog, toon (neutral; idle): ground mist, a calm mood loop. Three layers of wide, flat sheets lie on the floor
// (y = 0) at three depths and drift sideways in one wind: the back layer slow, the front layer fast (parallax). A sheet
// is a `puff` stretched long along the wind. Toon bands, all opaque so overlaps add no tone: back light, middle dark,
// front light with a pale core; a solid base sheet under the back and the middle layers keeps the background from
// showing between sheets. The top edge is broken by lobes of many heights; about half of them rise and sink slowly as
// they cross. Every sheet has its own size, height and gap (a fixed pseudo-random draw per slot), so no cluster repeats
// inside the view. Timing: slow and continuous, nothing pops. Intro: a prewarm places every sheet where (and at the age)
// the loop would have it, so the first frame matches the steady loop. Loop: each slot launches one sheet per period and
// the sheets move a whole period's travel, so the loop repeats exactly. Placement: sheets sit where invisible carriers
// die (sub emitters on death; a carrier flies from the source to its spot in about a quarter second, during the intro
// or off screen). Numbers are art, tuned by eye on the factory renders; none is a target.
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

/** The toon bands: light fog (back and front), dark fog (the middle band and the base under it), a pale core on the
 * front sheets. Everything is opaque, so overlapping sheets of one band add no new tone. */
const LIGHT = '#c2cde0';
const DARK = '#8b9ab4';
const CORE = '#e6ecf4';

/** A layer: sheets of height `h` (centre `y` above the floor) and `long` x h long at depth `z`, drifting at `v` m/s,
 * about `gap` metres apart. Per sheet: size x [0.75, 0.75 + `spread`], height +-`jy` x h, launch time +-0.3 slot (a
 * fixed draw). `core`: the pale inner band, `coreH` x the sheet height. `swell`: the share of sheets that rise and sink
 * (grow and shrink) slowly as they cross. */
type Layer = {
  id: string; z: number; y: number; h: number; long: number; v: number; gap: number; jy: number; spread: number;
  body: string; core?: string; coreH: number; swell: number;
};

const LAYERS: Layer[] = [
  { id: 'back', z: -3, y: 0.24, h: 0.62, long: 5, v: 0.28, gap: 1.1, jy: 0.25, spread: 0.55, body: LIGHT, coreH: 0, swell: 0 },
  { id: 'wisp', z: -2.9, y: 0.42, h: 0.5, long: 1.9, v: 0.3, gap: 1.1, jy: 0.55, spread: 0.85, body: LIGHT, coreH: 0, swell: 0.5 },
  { id: 'mid', z: -0.5, y: 0.1, h: 0.95, long: 4.5, v: 0.34, gap: 1.2, jy: 0.2, spread: 0.55, body: DARK, coreH: 0, swell: 0 },
  { id: 'front', z: 2, y: 0.02, h: 1.3, long: 4, v: 0.42, gap: 1.3, jy: 0.1, spread: 0.55, body: LIGHT, core: CORE, coreH: 0.4, swell: 0 },
];

/** Solid base sheets under the puffs, so no background shows between them: a wide flat `disc` (stretched to `length`)
 * whose top sits at `top` above the floor and which reaches `height` down, at depth `z`, drawn right before the layer
 * it backs. */
const BASES = [
  { id: 'base_back', z: -3.1, top: 0.24, height: 1.0, length: 13, color: LIGHT, before: 'back' },
  { id: 'base_mid', z: -0.6, top: 0.1, height: 1.8, length: 9, color: DARK, before: 'mid' },
];
/** A base barely creeps (so its stretched sprite keeps its length); the copy relaunched each period covers the same spot. */
const CREEP = 0.0005;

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
const sheet = (id: string, o: { size: number; length: number; v: number; life: number; color: string; max: number; swell?: Emitter['sizeOverLifetime'] }): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: o.max, lifetime: o.life, speed: 0, size: o.size,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [o.v, 0, 0],
  colorOverLifetime: bandsAt([[0, o.color, 1]]),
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
  const bodies: Emitter[] = [];
  const cores: Emitter[] = [];
  for (let s = 0; s < m; s++) {
    const f = 0.75 + L.spread * rand();
    const y = FLOOR + L.y + (rand() * 2 - 1) * L.jy * L.h;
    const time = Math.round(((s + (rand() * 0.6 - 0.3)) * T + P) % P / STEP) * STEP;
    const size = L.h * f;
    const length = size * L.long;
    // A swelling lobe rises to 1.6x and sinks back about three times as it crosses, from its own phase.
    const swells = rand() < L.swell;
    const ph = rand();
    const grow = (t: number) => 1 + 0.3 * (1 - Math.cos(2 * Math.PI * (3 * t + ph)));
    /** The swell over the rest of a life that starts at age `a0` (prewarm copies are born mid-crossing). */
    const swellFrom = (a0: number): Emitter['sizeOverLifetime'] =>
      swells ? Array.from({ length: 25 }, (_, k): [number, number] => [k / 24, grow((a0 + (k / 24) * (life - a0)) / life)]) : undefined;
    const ids = [`${L.id}_${s}_body`];
    bodies.push(sheet(ids[0]!, { size, length, v: L.v, life, color: L.body, max, swell: swellFrom(0) }));
    if (L.core) {
      ids.push(`${L.id}_${s}_core`);
      cores.push(sheet(ids[1]!, { size: size * L.coreH, length: length * 0.85, v: L.v, life, color: L.core, max }));
    }
    // Loop: this slot's sheet launches at `time` every period, at the left edge.
    carriers.push(carrier(`${L.id}_${s}_go`, 'loop', [xStart, y, L.z], time, ids));
    // Intro prewarm: the copies launched one, two... periods before the loop start, where they would be now. A swelling
    // copy gets its own sheet that starts at the age the loop copy would have there, so its swell matches too.
    for (let q = 1; ; q++) {
      const x = xStart + L.v * (q * P - time - INTRO);
      if (x > xEnd) break;
      let pids = ids;
      if (swells) {
        const a0 = Math.max(0, (x - xStart) / L.v);
        const id = `${L.id}_${s}_p${q}_body`;
        bodies.push(sheet(id, { size, length, v: L.v, life: life - a0, color: L.body, max: 1, swell: swellFrom(a0) }));
        pids = [id, ...ids.slice(1)];
      }
      carriers.push(carrier(`${L.id}_${s}_p${q}`, 'intro', [x, y, L.z], 0, pids));
    }
  }
  // Draw: every body of the layer, then every core, so the cores form one paler inner band.
  return { carriers, sheets: [...bodies, ...cores] };
}

const built = LAYERS.map((L, i) => layer(L, 7 + i * 101));

/** A base sheet: one opaque flat disc that stays put, relaunched every period on the same spot (the copies match). */
function base(B: (typeof BASES)[number]): { carriers: Emitter[]; sheet: Emitter } {
  const size = B.height / 0.9; // the `disc` mask fills 0.9 of its sprite
  const to = [B.length / 2, FLOOR + B.top - B.height / 2, B.z] as const; // the sprite's head: it trails to the left
  const sheetE: Emitter = {
    id: B.id, sub: true, anchor: 'source', loop: false, maxParticles: 3, lifetime: P + 1, speed: 0, size,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [CREEP, 0, 0],
    colorOverLifetime: bandsAt([[0, B.color, 1]]),
    render: { mode: 'stretched', stretch: (B.length / 0.9 - size) / CREEP, texture: 'disc', blend: 'alpha', intensity: 1 },
  };
  return { carriers: [carrier(`${B.id}_in`, 'intro', to, 0, [B.id]), carrier(`${B.id}_go`, 'loop', to, 0, [B.id])], sheet: sheetE };
}
const bases = BASES.map(base);

// Carriers first (a sub listed before its parents draws its fresh particles one frame in the start colour), then the
// sheets back to front, each base right before the layer it backs.
const emitters: Emitter[] = [
  ...bases.flatMap((b) => b.carriers),
  ...built.flatMap((b) => b.carriers),
  ...LAYERS.flatMap((L, i) => [...BASES.filter((B) => B.before === L.id).map((B) => bases[BASES.indexOf(B)]!.sheet), ...built[i]!.sheets]),
];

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
