// cone/spray, toon (fire, ice, poison, water, wind): a wide spray of droplets. Intro: a lobed puff pops at the nozzle
// and the first drops fly; loop: a clear wedge of fat teardrop drops with hard ends, all thrown at one spread speed so
// the fan has a steady outer edge, symmetric about its axis, shrinking out at the reach. Drops come in three bands (a mid band
// behind, a saturated body, small pale drops near the axis), none near-black; a pale plume holds the nozzle, the
// brightest value. Outro: the spray stops and the last drops fly on and shrink out. A wide fan of separate drops
// where cone/breath is rolling billows and cone/flamethrower a narrow jet of tongues. All alpha, hard masks. Forward is
// local +X (aimed at `to`). Numbers are art, tuned by eye on the renders; none is a target.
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

const INTRO = 0.2;
const LOOP_END = 2.2;
const END = 2.75;
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Forward speed and drop life: the fan reaches about FWD * LIFE. */
const FWD = 2.0;
const LIFE = 0.62;
/** Spread speed (one magnitude, random direction): the half-angle of the fan is about atan(SPREAD / FWD). */
const SPREAD = 1.55;
/** Halfway between two sRGB colours. */
function mix(a: string, b: string): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round((h(a, i) + h(b, i)) / 2).toString(16).padStart(2, '0')).join('');
}
const look = (p: Palette): Record<string, Gradient> => ({
  drops_back: bandsAt([[0, p[2], 0], [0.08, p[2], 1], [0.7, mix(p[1], p[2]), 1]]),
  drops: bandsAt([[0, p[3], 0], [0.08, p[3], 1], [0.5, p[2], 1]]),
  drops_hot: bandsAt([[0, p[4], 0], [0.08, p[4], 1], [0.5, p[3], 1]]),
  plume_back: bandsAt([[0, p[2], 1]]),
  plume: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  pop_back: bandsAt([[0, p[2], 1]]),
  pop: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const drop = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
const puff = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
/** Drops: forward with one spread speed in a random direction, no gravity, so the fan is symmetric about its axis. */
const SPRAY = { velocity: [FWD, 0, 0] as [number, number, number], shape: { type: 'sphere' as const, radius: 0.03 } };
const DROP_SIZE: [number, number][] = [[0, 0.35], [0.15, 1], [0.8, 1.05], [1, 0]];
// Draw order (one order, emitter order): dark drops, body drops, pale drops, the nozzle plume on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Mid-dark drops: the back band, a little bigger.
    id: 'drops_back', phase: 'loop', ...at, loop: true, maxParticles: 40, rate: 40, bursts: [{ time: 0, count: 3 }],
    lifetime: [LIFE, LIFE + 0.04], speed: [SPREAD, SPREAD + 0.08], size: [0.52, 0.58], ...SPRAY,
    sizeOverLifetime: DROP_SIZE, render: drop(0.022),
  },
  {
    // Saturated drops: the body of the fan.
    id: 'drops', phase: 'loop', ...at, loop: true, maxParticles: 40, rate: 56, bursts: [{ time: 0, count: 4 }],
    lifetime: [LIFE - 0.04, LIFE], speed: [SPREAD - 0.08, SPREAD], size: [0.44, 0.48], ...SPRAY,
    sizeOverLifetime: DROP_SIZE, render: drop(0.022),
  },
  {
    // Pale small drops near the axis, drawn on top.
    id: 'drops_hot', phase: 'loop', ...at, loop: true, maxParticles: 20, rate: 26, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.4, 0.46], speed: [0.3, 0.6], size: [0.3, 0.34], ...SPRAY,
    sizeOverLifetime: DROP_SIZE, render: drop(0.02),
  },
  {
    // Nozzle plume: a short pale puff stream, outlined, the brightest value; it holds the start of the fan.
    id: 'plume_back', phase: 'loop', ...at, loop: true, maxParticles: 12, rate: 30, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.16, 0.18], speed: [0.1, 0.3], size: [0.36, 0.4], rotation: [0, 360],
    shape: { type: 'point' }, velocity: [2.2, 0.15, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]], render: puff,
  },
  {
    id: 'plume', phase: 'loop', ...at, loop: true, maxParticles: 12, rate: 30, bursts: [{ time: 0, count: 3 }],
    lifetime: [0.14, 0.16], speed: [0.1, 0.3], size: [0.27, 0.3], rotation: [0, 360],
    shape: { type: 'point' }, velocity: [2.2, 0.15, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]], render: puff,
  },
  {
    // Intro: one lobed puff pops at the nozzle (scale pop), outlined.
    id: 'pop_back', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.22, speed: 0, size: 0.8, rotation: 15, shape: { type: 'point' }, velocity: [1.2, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff,
  },
  {
    id: 'pop', phase: 'intro', ...at, loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.22, speed: 0, size: 0.6, rotation: 15, shape: { type: 'point' }, velocity: [1.2, 0, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff,
  },
];

export default defineEffect({
  id: 'cone/spray',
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
