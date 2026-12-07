// muzzle/minigun, toon: the firing flash of a minigun at the barrel cluster (basic intensity, physical), pointing at
// `to`. A loop: it spins up (intro), fires a steady flickering stream (loop) and winds down (outro). Silhouette: a
// LOOPING, FLICKERING STREAM, small four-point stars that pop one per shot from three barrels in turn (each barrel a
// little above or below the axis, its star its own size and turn, so the flash flickers and twists), over a
// stream of hot streaks shot forward and a steady haze of smoke rolling off the barrels. Layers:
// - star_a/b/c/d: an outlined flash per barrel, alternating a four-point star and an eight-point burst, each turned
//   its own way (dark shell, near-white core), ~4 steps each, shots 0.04 s
//   apart, so one or two turned stars overlap (one loop period = 12 shots, so the seam repeats the same pattern);
// - stream: hot streaks shot down the firing line (no outline: sparks);
// - casings: brass casings kicked up and back, tumbling down;
// - haze: a steady bed of short-lived puffs in two flat grey bands over a dark outline shell around the barrels, the same spread every frame, with no
//   drifting trail (prewarmed in the intro and kept up through the outro, so the seam holds); in the outro two last stars fire over a short puff and the haze drifts
//   off.
// Smoke is low value and saturation, so the stars stay the hottest thing; the only additive layer is a small glow per
// shot. One look, recoloured per element (physical: warm amber; neutral: cool slate). Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Smoke = readonly [string, string, string];
/** taxonomy/element.yaml ramps, dark to light, with the smoke greys that go with each (low saturation). */
const RAMPS: Record<string, { p: Palette; smoke: Smoke }> = {
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#4a443f', '#6e6760', '#9a928a'] },
  neutral: { p: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'], smoke: ['#3e4654', '#606b7c', '#8f9aab'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, smoke: s }: { p: Palette; smoke: Smoke }): Record<string, Gradient> => {
  // Smoke: two flat opaque bands (warm grey, then dark grey) over a dark outline shell; no soft alpha.
  const haze = bandsAt([[0, s[2], 1], [0.45, s[1], 1]]);
  const hazeO = bandsAt([[0, p[0], 1]]);
  const g: Record<string, Gradient> = {
    haze_in: haze, haze, haze_out: haze,
    haze_o_in: hazeO, haze_o: hazeO, haze_o_out: hazeO,
    casings_in: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    casings: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    stream_in: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    stream: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    glow_in: [{ t: 0, color: p[2], a: 0.25 }, { t: 1, color: p[1], a: 0 }],
    glow: [{ t: 0, color: p[2], a: 0.25 }, { t: 1, color: p[1], a: 0 }],
  };
  for (const id of ['star_in', 'star_a', 'star_b', 'star_c', 'star_d', 'star_out']) {
    g[`${id}_outline`] = bandsAt([[0, p[0], 1]]);
    g[id] = bandsAt([[0, p[4], 1], [0.6, p[3], 1]]);
  }
  return g;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.physical!;
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

const INTRO = 0.03;
const SHOT = 0.04; // seconds between shots
const PERIOD = 12 * SHOT; // one loop period: 12 shots, 4 per barrel
const OUTRO = 0.08;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + OUTRO;
const POP: [number, number][] = [[0, 0.8], [0.35, 1.15], [1, 0.35]];

type Phase = 'intro' | 'loop' | 'outro';
/** One barrel's outlined star: fires at `times` (phase-relative), `dy` off the axis, turned by `rot` degrees. */
type Tex = 'star' | 'flash' | 'spark';
const star = (id: string, phase: Phase, times: number[], size: number, rot: number, dy: number, tex: Tex = 'star'): Emitter[] =>
  [[`${id}_outline`, 1.27], [id, 1]].map(([eid, k]) => ({
    id: eid as string, phase, ...at, loop: phase === 'loop', rate: 0, maxParticles: 4, speed: 0,
    bursts: times.map((time) => ({ time, count: 1 })),
    lifetime: 0.075, size: size * (k as number), rotation: rot, velocity: [1.5, dy * 6, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1, order: 1 },
  }) as Emitter);
/** Barrel k of 4 fires shots k, k + 4, k + 8 of the 12 in a period. */
const shots = (barrel: number) => [0, 1, 2].map((j) => (barrel + 4 * j) * SHOT);

/** Haze puff; `life` lets a burst start the bed with puffs that die at staggered times (prewarm). */
const haze = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[],
  life: [number, number] = [0.2, 0.26]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 20, bursts,
  lifetime: life, speed: [0.1, 0.3], size: [0.4, 0.55], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [0.9, 0.35, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.75], [0.25, 1], [0.7, 1.1], [1, 0]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
});
/** Dark outline shell of a haze layer: the same puffs a size larger, drawn under every other layer. */
const shell = (e: Emitter): Emitter => {
  const sz = e.size as [number, number];
  return { ...e, id: e.id.replace('haze', 'haze_o'), size: [sz[0] * 1.22, sz[1] * 1.22], render: { ...e.render, order: -1 } } as Emitter;
};
const stream = (id: string, phase: Phase, rate: number): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 8, bursts: [],
  lifetime: [0.07, 0.09], speed: [0.2, 0.4], size: [0.05, 0.06], shape: { type: 'sphere', radius: 0.05 },
  space: 'local', velocity: [11, 0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0]],
  render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
});
const casings = (id: string, phase: Phase, rate: number): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 18, bursts: [],
  lifetime: [0.24, 0.3], speed: [0.2, 0.5], size: 0.07, shape: { type: 'point' }, space: 'local',
  velocity: [-1.4, 3.2, 0], gravity: 16, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0]],
  render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
});
const glow = (id: string, phase: Phase, times: number[]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate: 0, maxParticles: 2, speed: 0,
  bursts: times.map((time) => ({ time, count: 1 })), lifetime: 0.045, size: 0.7,
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 1]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
});

// Draw order: glow, haze, casings, stream; order 1 the stars.
const emitters: Emitter[] = [
  // Intro (one step): the first shot, and the haze bed started at once with puffs that die at staggered times, so
  // the first frame already looks like the loop.
  glow('glow_in', 'intro', [0]),
  // The bed is seeded at its loop size: puffs born already grown on a wider sphere (as if mid-life), so frame 1 holds
  // the same smoke bank as frame 12 (no spin-up at the seam).
  ...((e: Emitter) => [shell(e), e])({ ...haze('haze_in', 'intro', 0, [{ time: 0, count: 14 }], [0.06, 0.25]), maxParticles: 14,
    shape: { type: 'sphere', radius: 0.36 }, size: [0.44, 0.56], speed: [0.2, 0.4],
    sizeOverLifetime: [[0, 1.0], [0.6, 1.1], [1, 0]] }),
  casings('casings_in', 'intro', 50),
  stream('stream_in', 'intro', 40),
  ...star('star_in', 'intro', [0], 0.88, -10, 0.03, 'flash'),
  // Loop: one shot every SHOT seconds from four barrels in turn, each barrel its own size and turn, so the star
  // changes size and angle every shot.
  glow('glow', 'loop', Array.from({ length: 12 }, (_, i) => i * SHOT)),
  ...[haze('haze', 'loop', 55, [])].flatMap((e) => [shell(e), e]),
  casings('casings', 'loop', 50),
  stream('stream', 'loop', 40),
  ...star('star_a', 'loop', shots(0), 0.78, -8, 0.05, 'star'),
  ...star('star_b', 'loop', shots(1), 0.62, 35, -0.05, 'flash'),
  ...star('star_c', 'loop', shots(2), 0.92, 14, 0.02, 'star'),
  ...star('star_d', 'loop', shots(3), 0.7, -25, -0.03, 'flash'),
  // Outro (wind-down, short): a last shot and a fresh bed of haze, so the last frame still matches the first.
  ...star('star_out', 'outro', [0], 0.66, 35, 0, 'flash'),
  ...[haze('haze_out', 'outro', 55, [])].flatMap((e) => [shell(e), e]),
];

export default defineEffect({
  id: 'muzzle/minigun',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
