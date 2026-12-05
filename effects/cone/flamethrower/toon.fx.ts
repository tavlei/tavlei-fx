// cone/flamethrower, toon (fire, ice, poison, water, wind): a pressurised jet of flame (frost, acid, water, gale by
// tint). Intro: a flare pops at the nozzle and the first tongues shoot out; loop: long tapered flame tongues leave the
// nozzle fast in a tight bundle and fan out as they fly, so the jet is a narrow spear at the nozzle that flares into a
// wide, ragged cone at the reach; a near-white core runs down the first third of the jet and a yellow band down most of it,
// saturated tongues make the bulk (values step cream, yellow, orange from the axis out; no dark band), and at the reach the tongues break into curling lobed licks
// that cool and shrink out. A flickering four-point flare sits on the nozzle; pale grey wisps (lower value and
// saturation than the flame) lift off the far end. Outro: the jet cuts off: the last tongues fly on and the licks curl up
// and out. Long streaking tongues where cone/breath is rolling billows and cone/spray separate falling drops. All alpha,
// hard masks. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** sRGB hex mix: `t` = 0 gives `a`, 1 gives `b` (used to grey the wisps down). */
function mix(a: string, b: string, t: number): string {
  const c = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}
const GREY = '#8a868e';

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 2.75;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Jet speed (m/s): a tongue crosses the reach (about V * TONGUE) in about a third of a second. */
const V = 3.8;
const TONGUE = 0.36;

const look = (p: Palette): Record<string, Gradient> => ({
  wisps: bandsAt([[0, mix(p[2], GREY, 0.7), 0.75], [0.55, mix(p[1], GREY, 0.7), 0.6]]),
  licks_back: bandsAt([[0, p[2], 1], [0.8, mix(p[1], p[2], 0.5), 1]]),
  licks: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  tongues_back: bandsAt([[0, p[2], 0], [0.1, p[2], 1], [0.7, mix(p[1], p[2], 0.5), 1]]),
  tongues: bandsAt([[0, p[3], 0], [0.1, p[3], 1], [0.6, p[2], 1]]),
  band: bandsAt([[0, p[3], 0], [0.12, p[3], 1], [0.75, mix(p[3], p[2], 0.5), 1]]),
  inner: bandsAt([[0, p[4], 0], [0.1, p[4], 1], [0.4, p[3], 1]]),
  core: bandsAt([[0, p[4], 0], [0.12, p[4], 1]]),
  flare: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  pop_back: bandsAt([[0, p[2], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  tail: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, mix(p[2], GREY, 0.5), 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
const puff = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
/** Tongue width over life: a thin sliver at the nozzle that fattens as it flies, then pinches off at the reach. */
const FLARE_OUT: [number, number][] = [[0, 0.2], [0.25, 0.55], [0.8, 1.55], [1, 0.3]];
const loopEm = { phase: 'loop' as const, ...at, loop: true, bursts: [] as { time: number; count: number }[] };

// Draw order (one order, emitter order): wisps at the back, the curling licks at the reach, tongue outlines, tongues,
// the inner band, the core, the nozzle flare on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Pale grey wisps: hidden in the jet, then lifting off the far end and shrinking out.
    ...loopEm, id: 'wisps', maxParticles: 12, rate: 10,
    lifetime: [0.62, 0.7], speed: [0.3, 0.6], size: [0.36, 0.44], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, velocity: [V * 0.55, 0.8, 0],
    sizeOverLifetime: [[0, 0], [0.55, 0], [0.6, 0.8], [0.85, 1.05], [1, 0]], render: puff,
  },
  {
    // Licks: the tongues break into lobed flame curls at the reach (hidden in the jet), with a dark lobed backing.
    ...loopEm, id: 'licks_back', maxParticles: 24, rate: 34,
    lifetime: [0.44, 0.48], speed: [0.9, 1.3], size: [0.5, 0.56], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, velocity: [V * 0.8, 0.3, 0],
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.56, 0.75], [0.8, 1.05], [0.9, 0], [1, 0]], render: puff,
  },
  {
    ...loopEm, id: 'licks', maxParticles: 24, rate: 34,
    lifetime: [0.42, 0.46], speed: [0.85, 1.25], size: [0.44, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, velocity: [V * 0.8, 0.3, 0],
    sizeOverLifetime: [[0, 0], [0.5, 0], [0.56, 0.75], [0.8, 1.05], [1, 0]], render: puff,
  },
  {
    // Tongue outlines: the same fan a size up in the dark band.
    ...loopEm, id: 'tongues_back', maxParticles: 40, rate: 80, bursts: [{ time: 0, count: 4 }],
    lifetime: [TONGUE, TONGUE + 0.03], speed: [1.5, 2.2], size: [0.6, 0.66],
    shape: { type: 'sphere', radius: 0.02 }, velocity: [V, 0, 0], sizeOverLifetime: FLARE_OUT, render: streak(0.07),
  },
  {
    // Tongues: the bulk of the jet, long tapered streaks, head leading, fanning out with distance.
    ...loopEm, id: 'tongues', maxParticles: 40, rate: 80, bursts: [{ time: 0, count: 4 }],
    lifetime: [TONGUE - 0.02, TONGUE + 0.01], speed: [1.45, 2.15], size: [0.54, 0.6],
    shape: { type: 'sphere', radius: 0.02 }, velocity: [V, 0, 0], sizeOverLifetime: FLARE_OUT, render: streak(0.07),
  },
  {
    // Yellow band: pale-saturated tongues down the middle of the jet, most of its length, so the values step
    // cream (core) to yellow to orange (tongues) from the axis out.
    ...loopEm, id: 'band', maxParticles: 32, rate: 70, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.27, 0.3], speed: [0.6, 1.0], size: [0.46, 0.52],
    shape: { type: 'sphere', radius: 0.02 }, velocity: [V, 0, 0], sizeOverLifetime: FLARE_OUT, render: streak(0.06),
  },
  {
    // Inner band: pale tongues in the first half of the jet.
    ...loopEm, id: 'inner', maxParticles: 24, rate: 70, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.18, 0.2], speed: [0.4, 0.7], size: [0.4, 0.46],
    shape: { type: 'point' }, velocity: [V, 0, 0], sizeOverLifetime: [[0, 0.35], [0.3, 0.8], [0.8, 1.1], [1, 0.2]],
    render: streak(0.05),
  },
  {
    // Core: a near-white spear out of the nozzle, the brightest value of the jet.
    ...loopEm, id: 'core', maxParticles: 16, rate: 64, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.11, 0.12], speed: 0, size: [0.26, 0.28],
    shape: { type: 'point' }, velocity: [V, 0, 0], sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 0.4]], render: streak(0.045),
  },
  {
    // Nozzle flare: a small four-point star that flickers on twos (a new one every ~0.08 s, random turn and size).
    ...loopEm, id: 'flare', maxParticles: 3, rate: 12, lifetime: [0.08, 0.09], speed: 0, size: [0.3, 0.42],
    rotation: [-25, 25], shape: { type: 'point' }, sizeOverLifetime: [[0, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Intro: a six-ray flare pops at the nozzle past full size for ~3 frames, outlined.
    id: 'pop_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.16, speed: 0, size: 1.0, shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pop', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.16, speed: 0, size: 0.78, shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: the jet cuts off; a last ragged burst of flame curls rolls on from the middle of the jet and cools out.
    id: 'tail', phase: 'outro', ...at, loop: false, maxParticles: 6, rate: 0, bursts: [{ time: 0.02, count: 5 }],
    lifetime: [0.3, 0.4], speed: [0.4, 0.8], size: [0.42, 0.5], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, velocity: [2.2, 0.5, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0]], render: puff,
  },
];

export default defineEffect({
  id: 'cone/flamethrower',
  style: 'toon',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
