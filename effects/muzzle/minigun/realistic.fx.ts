// muzzle/minigun, realistic (basic, physical): the firing of a rotary minigun at the barrel cluster, pointing at `to`. A
// loop: it fires its first round (intro), keeps up a steady rotating stream (loop) and stops (outro). Three barrels fire
// in turn, one round every 0.04 s, so the flash stutters and twists: each barrel's flash is its own size and tilt (one
// a little up, one down, one level), and every round is a white-hot core in a noise-eroded forward jet with two or three
// short licks at random angles, living about one frame, never a disc. Under it a steady haze of grey-brown smoke
// (textures/procedural/smoke_plume.png on a smoke ramp) is pushed off the barrels and rolls forward and up as one ragged
// mass: small fresh sprites at the muzzle and bigger, thinner ones drifting on, started in the intro already at full
// spread (prewarm) so the loop seam does not pop. A stream of hot metal sparks with brass-amber tails is spat down the
// line and arcs down; brass casings are kicked out down and back, tumble and bounce once. A small heat-haze quad
// shimmers over the barrels. In the outro the last round fires and the haze drifts off and thins out.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml physical ramp, dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Plume brightness -> warm smoke: a dark grey-brown underside and a lit, paler top. */
const SMOKE: Gradient = g([[0, '#2c2723', 1], [0.45, '#4c443d', 1], [1, '#80766d', 1]]);
/** Jet and licks: white-hot root, pale yellow, dull amber, a dusty brown edge as it dies. */
const FLAME = g([[0, P[4], 1], [0.2, P[3], 1], [0.45, '#c98040', 1], [0.8, '#8e5530', 0.75], [1, '#6e4630', 0]]);
const CORE = g([[0, P[4], 1], [0.6, P[4], 0.9], [1, P[3], 0]]);
const SPARK = g([[0, P[4], 1], [0.25, P[3], 1], [0.55, '#d09048', 1], [0.8, '#8a5228', 1], [1, '#6a3e20', 0]]);
const CASING_C = g([[0, '#d8a860', 1], [0.85, '#a87a40', 1], [1, '#a87a40', 0]]);
const CASING = { procedural: 'cone' as const, radiusBottom: 0.3, radiusTop: 0.3, height: 1.4, segments: 6 };
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

const INTRO = 0.03;
const SHOT = 0.04; // seconds between rounds
const PERIOD = 12 * SHOT; // one loop period: 12 rounds, 4 per barrel
const OUTRO = 0.27;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + OUTRO;

type Phase = 'intro' | 'loop' | 'outro';
/** Barrel k of 3 fires rounds k, k + 3, k + 6, k + 9 of the 12 in a period. */
const rounds = (k: number) => [0, 1, 2, 3].map((j) => (k + 3 * j) * SHOT);
/** One barrel's flash: core, forward jet and random licks at `times`, tilted by `tilt` (local up), scaled by `k`. */
const flash = (id: string, phase: Phase, times: number[], tilt: number, k: number, licks: number): Emitter[] => {
  const base = { phase, ...at, loop: phase === 'loop', rate: 0, space: 'local' as const, shape: { type: 'point' as const } };
  return [
    {
      ...base, id: `${id}_jet`, maxParticles: 2, lifetime: [0.05, 0.06], speed: [0.5, 2], size: [0.26 * k, 0.38 * k],
      bursts: times.map((time) => ({ time, count: 1 })), velocity: [12, tilt * 12, 0], colorOverLifetime: FLAME,
      sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
      render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'lick', order: 1 },
    },
    {
      ...base, id: `${id}_licks`, maxParticles: 6, lifetime: [0.04, 0.055], speed: [3, 6], size: [0.13 * k, 0.21 * k],
      bursts: times.map((time) => ({ time, count: licks })), shape: { type: 'sphere', radius: 0.02 },
      velocity: [3.5, tilt * 6, 0], colorOverLifetime: FLAME, sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'lick', order: 1 },
    },
    {
      ...base, id: `${id}_core`, maxParticles: 2, lifetime: 0.05, speed: 0, size: [0.08 * k, 0.1 * k],
      bursts: times.map((time) => ({ time, count: 1 })), velocity: [5, tilt * 5, 0], colorOverLifetime: CORE,
      sizeOverLifetime: [[0, 1], [0.5, 0.9], [1, 0.5]],
      render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
    },
  ];
};

/** Smoke at the muzzle: small fresh plume sprites pushed off the barrels. `life` lets a burst prewarm the bed. */
const haze = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[],
  life: [number, number] = [0.42, 0.55]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 30, bursts,
  lifetime: life, speed: [0.1, 0.4], size: [0.32, 0.48], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [2.1, 0.35, 0], gravity: -0.4,
  colorOverLifetime: white([[0, 0], [0.1, 0.6], [0.55, 0.42], [1, 0]]), sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.6]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
});
/** Smoke rolling on: bigger, thinner sprites drifting forward and up out of the haze. */
const drift = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[],
  life: [number, number] = [0.6, 0.8]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 16, bursts,
  lifetime: life, speed: [0.1, 0.3], size: [0.55, 0.8], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [1.6, 0.6, 0], gravity: -0.5,
  colorOverLifetime: white([[0, 0], [0.15, 0.4], [0.6, 0.28], [1, 0]]), sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 1.5]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'smoke', order: -1 },
});
/** Hot metal sparks spat down the firing line, mixed lengths, arcing down. */
const sparks = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[] = []): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 40, bursts,
  lifetime: [0.16, 0.32], speed: [0.4, 1.8], size: [0.03, 0.05], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: [5.5, 0.6, 0], gravity: 8, colorOverLifetime: SPARK, sizeOverLifetime: [[0, 1], [1, 0.6]],
  render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'alpha', intensity: 1.5 },
});
/** Brass casings kicked out down and back, tumbling and bouncing once. */
const casings = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[] = []): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 24, bursts,
  lifetime: [0.5, 0.65], speed: [0.2, 0.6], size: [0.06, 0.07], rotation3d: [[0, 360], [0, 360], [0, 360]],
  shape: { type: 'point' }, space: 'world', velocity: [-1.3, 1.2, 0.5], gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.4 }, colorOverLifetime: CASING_C,
  render: { mode: 'mesh', mesh: CASING, texture: 'disc', blend: 'alpha', intensity: 1 },
});
/** Heat haze: a subtle shimmering quad over the barrels. */
const shimmer = (id: string, phase: Phase, rate: number, bursts: { time: number; count: number }[]): Emitter => ({
  id, phase, ...at, loop: phase === 'loop', rate, maxParticles: 4, bursts, speed: 0,
  lifetime: 0.45, size: 0.8, shape: { type: 'point' }, space: 'world', velocity: [0.4, 0.3, 0],
  colorOverLifetime: white([[0, 0], [0.2, 0.8], [1, 0]]), sizeOverLifetime: [[0, 0.8], [1, 1.2]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
});

// Draw order: smoke and heat haze (-1); casings and sparks; jets and licks (1); cores (2).
const emitters: Emitter[] = [
  // Intro: the haze bed started at once with sprites that die at staggered times (prewarm), so the first loop frames
  // already hold the steady haze; the first round from barrel A.
  // The prewarm sprites leave at three speeds down the line, so the bed starts as a stream, not a ball.
  { ...haze('haze_in_far', 'intro', 0, [{ time: 0, count: 4 }], [0.3, 0.55]), velocity: [2.6, 0.45, 0] },
  { ...haze('haze_in_mid', 'intro', 0, [{ time: 0, count: 4 }], [0.2, 0.5]), velocity: [1.9, 0.4, 0] },
  { ...haze('haze_in_near', 'intro', 0, [{ time: 0, count: 4 }], [0.08, 0.4]), velocity: [1.2, 0.3, 0] },
  { ...drift('drift_in', 'intro', 0, [{ time: 0, count: 5 }], [0.3, 0.8]), velocity: [1.9, 0.65, 0] },
  shimmer('shimmer_in', 'intro', 0, [{ time: 0, count: 1 }]),
  casings('casings_in', 'intro', 0, [{ time: 0.01, count: 1 }]),
  sparks('sparks_in', 'intro', 0, [{ time: 0, count: 4 }]),
  ...flash('in', 'intro', [0], 0.05, 1, 2),
  // Loop: one round every SHOT from three barrels in turn, each its own size, tilt and lick count.
  haze('haze', 'loop', 24, []),
  drift('drift', 'loop', 9, []),
  shimmer('shimmer', 'loop', 0, [{ time: 0, count: 1 }, { time: 0.24, count: 1 }]),
  casings('casings', 'loop', 25),
  sparks('sparks', 'loop', 100),
  ...flash('a', 'loop', rounds(0), 0.05, 1, 2),
  ...flash('b', 'loop', rounds(1), -0.06, 0.8, 3),
  ...flash('c', 'loop', rounds(2), 0.0, 1.15, 2),
  // Outro: the last round, then the haze stops being fed and drifts off, thinning out.
  ...flash('out', 'outro', [0], 0.05, 1, 2),
  haze('haze_out', 'outro', 0, [{ time: 0, count: 3 }]),
  sparks('sparks_out', 'outro', 0, [{ time: 0, count: 4 }]),
];

export default defineEffect({
  id: 'muzzle/minigun',
  style: 'realistic',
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
  elements: { physical: { gradients: {} } },
  materials: {
    // Flame tongue: a soft blob warped and noise-eroded so its edge is ragged, never a clean ellipse.
    lick: { nodes: [
      { node: 'distortion', strength: 0.22, scale: 1.1, scroll: [0.4, 0] },
      { node: 'noise', scale: 0.5, scroll: [0.3, 0], octaves: 2, seed: 3 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.25, edgeColor: '#7a4a24' },
      { node: 'soft', distance: 0.2 },
    ] },
    // The plume atlas is white: its brightness picks the smoke ramp.
    smoke: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SMOKE }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 4, scroll: [0, 0.6], source: 'noise' }] },
  },
  emitters,
  lights: [{ id: 'flash', anchor: 'source', phase: 'loop', color: '#f2c98a', intensity: [[0, 1.3], [0.25, 1.0], [0.5, 1.3], [0.75, 1.0], [1, 1.3]], range: 0.9 }],
});
