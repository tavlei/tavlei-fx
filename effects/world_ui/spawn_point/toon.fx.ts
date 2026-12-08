// world_ui/spawn_point, toon (neutral; idle): a round pad lying on the ground that marks where units come in. The pad is
// flat slate bands (a dark outline shell, a mid body, a pale rim line) with four short pale arcs round a four-point star
// in the middle, the brightest value. Once per loop the star gathers small (anticipation), pops past its size with a
// one-frame white flash while the rim flashes and a pale cyan pulse ring runs out from the rim and fades in bands; a
// wave of clean cyan star specks rises off the pad on the pulse and a smaller second wave halfway, each popping in and
// shrinking out, all gone before the loop ends. A faint two-step cyan halo under the pad is the idle tier's soft read.
// Seamless: every persistent piece lives exactly one period and is reborn in the same state, and every speck and the
// pulse ring die before the period ends. Elevated rig view (it lies flat). Numbers are art, tuned by eye on the renders;
// none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Neutral as a cool slate ramp (not pure grey): dark slate outline, mid body, near-white core. */
const SLATE: Palette = ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'];
const c = {
  ink: SLATE[0], body: SLATE[1], mid: SLATE[2], hi: SLATE[3], core: SLATE[4],
  /** The one hue accent (idle: muted): pale cyan for the pulse and the specks, a deeper step for their outros. */
  acc: '#9fd8ee', accDeep: '#4f8fae',
  /** The rim line: a pale cyan-white step, so the pad reads as glowing at its edge. */
  rim: '#a3d3e8',
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (colour: string, a = 1) => bandsAt([[0, colour, a]]);

/** Loop period (s): one slow pulse per period. */
const P = 2.4;
/** Frame k (1..12) of the rig sheet as a fraction of the period (frameTime = duration * (i + 0.5) / 12). */
const F = (k: number) => (k - 0.5) / 12;
/** The pop lands on frame 3; the flash spans that frame only. */
const T_POP = F(3);
const FLASH_ON = F(2.6);
const FLASH_OFF = F(3.5);

/** Pad radius (m): outer edge of the pad body. */
const R = 1.15;

/** Star scale: gathers small over frames 1-2, pops past size on 3, settles on 4, holds, eases back to the gather. */
const STAR: Curve = [
  [0, 0.62], [F(1), 0.55], [F(2), 0.42], [F(2.5), 0.4], [T_POP - 0.012, 1.35], [T_POP + 0.012, 1.35],
  [F(3.7), 0.94], [F(4), 1], [F(10), 1], [F(11), 0.86], [F(12), 0.68], [1, 0.62],
];
/** Pad and arcs: a small breath with the pop. Same value at 0 and 1. */
const PAD: Curve = [[0, 1], [F(2), 0.98], [F(2.5), 0.97], [T_POP, 1.04], [F(4), 1], [1, 1]];
const ARCS: Curve = [[0, 1], [F(2), 0.93], [F(2.5), 0.9], [T_POP, 1.1], [F(3.7), 0.98], [F(4), 1], [1, 1]];

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>, order?: number): Emitter['render'] => ({
  mode: 'mesh', mesh, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none',
  ...(order === undefined ? {} : { order }),
});
const ring = (inner: number, outer: number, order?: number) =>
  meshRender({ procedural: 'ring', inner, outer, segments: 96 }, order);
const flatSprite = (texture: 'disc' | 'star', order?: number): Emitter['render'] => ({
  mode: 'horizontal', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }),
});

/** One persistent piece: one particle per period, reborn in the same state (seamless). */
const persist = (id: string, render: Emitter['render'], colour: Gradient, size: Curve, extra: Partial<Emitter> = {}): Emitter => ({
  id, anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', sizeOverLifetime: size,
  ...(render.mode === 'mesh' ? { textureSheet: FLAT } : {}), colorOverLifetime: colour, render, ...extra,
});
const flashing = (base: string, hot: string, a = 1): Gradient =>
  bandsAt([[0, base, a], [FLASH_ON, hot, a], [FLASH_OFF, base, a]]);

const arc = (i: number): Emitter => persist(`arc${i}`, meshRender({ procedural: 'crescent', radius: R * 0.74, width: R * 0.09, arc: 46, segments: 14 }),
  flashing(c.hi, c.core), ARCS, { rotation3d: [0, 45 + 90 * i, 0] });

// Back to front: halo (two faint steps), pad outline shell, body, rim line, the four arcs, star outline and star.
const pad: Emitter[] = [
  persist('halo_out', flatSprite('disc', -2), flat(c.acc, 0.022), PAD, { size: R * 2.9 }),
  persist('halo_in', flatSprite('disc', -2), flat(c.acc, 0.05), PAD, { size: R * 2.5 }),
  persist('pad_ink', ring(0, R * 1.06, -1), flat(c.ink, 0.95), PAD),
  persist('pad', ring(0, R, -1), flat(c.body), PAD),
  persist('rim', ring(R * 0.86, R * 0.94), flashing(c.rim, c.core), PAD),
  ...[0, 1, 2, 3].map(arc),
  persist('star_ink', flatSprite('star', 1), flat(c.ink), STAR, { size: R * 0.9 }),
  persist('star', flatSprite('star', 1), flashing(c.core, '#ffffff'), STAR, { size: R * 0.72 }),
];

/** The pulse ring runs out from the rim on the pop, only ever growing, and fades in bands; gone by frame 6. */
const pulse: Emitter = {
  id: 'pulse', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: (F(5.7) - T_POP) * P + 0.02,
  speed: 0, size: 1, rate: 0, bursts: [{ time: (T_POP - 0.01) * P, count: 1 }], shape: { type: 'point' },
  space: 'local', sizeOverLifetime: [[0, 1], [0.35, 1.22], [1, 1.42]], textureSheet: FLAT,
  colorOverLifetime: bandsAt([[0, c.core, 1], [0.22, c.acc, 1], [0.6, c.accDeep, 0.85]]),
  render: ring(R * 0.92, R * 1.04, -1),
};

/** Specks: unseen seeds fly out over the pad and fire one rising star speck each where they stop. */
const SEED = 0.05;
type Spot = { x: number; z: number; t: number };
const spots = (n: number, r0: number, r1: number, turn: number, t0: number, dt: number): Spot[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((turn + (360 / n) * i) * Math.PI) / 180;
    const r = i % 2 ? r1 : r0;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, t: t0 + ((i * 3) % n) * dt };
  });
const WAVE1 = spots(8, R * 0.42, R * 0.7, 20, T_POP * P - SEED, 0.025);
const WAVE2 = spots(5, R * 0.5, R * 0.62, 60, F(6.2) * P - SEED, 0.04);
const seeds = (id: string, list: Spot[], speck: string): Emitter[] => list.map((s, i) => ({
  id: `${id}${i}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 1, lifetime: SEED, speed: 0, size: 0.001,
  rate: 0, bursts: [{ time: s.t, count: 1 }], shape: { type: 'point' }, space: 'local',
  velocity: carry([s.x, 0, s.z], SEED), colorOverLifetime: flat(c.core, 0),
  subEmitters: [{ trigger: 'death', emitter: speck }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
}));
const speck = (id: string, life: [number, number], size: [number, number], rise: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 10, lifetime: life, speed: 0, size, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: [0, rise, 0],
  rotation: [-15, 15], sizeOverLifetime: [[0, 0.35], [0.12, 1.3], [0.24, 1], [0.66, 0.9], [0.84, 0.62], [0.87, 0], [1, 0]],
  colorOverLifetime: bandsAt([[0, c.core, 1], [0.24, c.acc, 1], [0.66, c.accDeep, 1]]),
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
});

const emitters: Emitter[] = [
  ...pad.slice(0, 4),
  pulse,
  ...pad.slice(4),
  ...seeds('seed_a', WAVE1, 'speck_a'),
  ...seeds('seed_b', WAVE2, 'speck_b'),
  speck('speck_a', [0.85, 0.95], [0.2, 0.24], 1.35),
  speck('speck_b', [0.75, 0.85], [0.17, 0.2], 1.25),
];

export default defineEffect({
  id: 'world_ui/spawn_point',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
