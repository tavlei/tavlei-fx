// slash/flurry, toon (physical, wind): a flurry of many tiny fast cuts stacked in a sphere around the target for about
// half a second. A swirl stroke closes in onto the target as the wind-up; then small outlined crescents flick in one after
// another at scattered angles and tilts around the target (each hot for a frame, then a darker afterimage), with small
// star pops and sparks at the core and thin swirl lines whipping round it. A last, larger cut closes the flurry with a
// star flash, and dust (wind: pale wisps) and motes drift off.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};
/** Dust / wisps: the ramp's hue pulled toward grey (outros less saturated than the cuts). */
const SMOKE: Record<string, readonly [string, string]> = {
  physical: ['#9a8572', '#685a4e'],
  wind: ['#a6ccc9', '#6f9a98'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, s: readonly [string, string]): Record<string, Gradient> => ({
  gather_outline: bandsAt([[0, p[0], 0.8]]),
  gather: bandsAt([[0, p[1], 0.9], [0.5, p[2], 1]]),
  outline: bandsAt([[0, p[0], 1], [0.7, p[0], 0.6]]),
  cut: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.45, p[2], 1], [0.7, p[1], 0.85]]),
  swirl: bandsAt([[0, p[2], 0.95], [0.5, p[1], 0.8]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  pops_outline: bandsAt([[0, p[0], 1]]),
  pops: bandsAt([[0, p[4], 1], [0.65, p[3], 1]]),
  dust: bandsAt([[0, s[0], 0.8], [0.35, s[1], 0.6], [0.7, s[1], 0.35]]),
  motes: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.8]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, SMOKE[k]!)]));
const BASE = ELEMENTS.physical!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const crescent = (radius: number, width: number, arc: number) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 40 });

const IMPACT = 0.07;
/** Golden-ratio scatter: a fixed, even spread of angles, radii and tilts for the cuts (no randomness). */
const frac = (x: number) => x - Math.floor(x);
type Cut = { t: number; deg: number; r: number; arc: number; w: number; tilt: number; roll: number; life: number };
const N = 16;
const CUTS: Cut[] = Array.from({ length: N }, (_, i) => {
  const last = i === N - 1;
  return {
    t: 0.026 * i + (last ? 0.04 : 0),
    deg: last ? 150 : (i * 137.5 + 20) % 360,
    r: last ? 0.95 : 0.55 + 0.3 * frac(i * 0.618 + 0.3),
    arc: last ? 110 : 62 + 30 * frac(i * 0.382),
    w: last ? 0.2 : 0.075 + 0.035 * frac(i * 0.7),
    tilt: last ? 0 : (i % 2 ? 1 : -1) * (22 + 40 * frac(i * 0.45)),
    roll: last ? 0 : (i % 3 - 1) * 22,
    life: last ? 0.24 : 0.15,
  };
});
const FINAL = CUTS[N - 1]!.t;

const cuts: Emitter[] = (['outline', 'cut'] as const).flatMap((part) => CUTS.map((c, i): Emitter => {
  const o = part === 'outline';
  return {
    id: `${part}_${i}`, phase: 'impact', anchor: 'target', aim: true, ...once(c.t),
    lifetime: c.life, size: 1, rotation3d: [90 + c.tilt, c.deg, c.roll], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.85], [0.2, 1.06], [0.5, 1], [1, 0.96]],
    render: { mode: 'mesh', mesh: crescent(c.r + (o ? 0.035 : 0), c.w + (o ? (i === N - 1 ? 0.11 : 0.075) : 0), c.arc + (o ? 5 : 0)), texture: 'disc', blend: 'alpha', intensity: 1 },
  };
}));

const bb = (texture: 'star' | 'ring_hard' | 'puff' | 'disc'): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1 });

const emitters: Emitter[] = [
  // Dust / wisps thrown out by the closing cut, the last layer to go.
  {
    id: 'dust', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.45, 0.6], speed: [0.7, 1.1], size: [0.26, 0.36], bursts: [{ time: FINAL + 0.01, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.9], [1, 0.5]],
    render: bb('puff'),
  },
  // Wind-up: one long swirl stroke closing in onto the target.
  ...([['gather_outline', 0.835, 0.13], ['gather', 0.8, 0.065]] as const).map(([id, r, w]): Emitter => ({
    id, phase: 'anticipation', anchor: 'target', aim: true, ...once(0), lifetime: 0.08, size: 1, rotation3d: [90, 120, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 1.15], [1, 0.55]],
    render: { mode: 'mesh', mesh: crescent(r, w, 290), texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  // Swirl lines: thin long arcs whipping round the target at scattered angles while the flurry runs.
  {
    id: 'swirl', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 18, maxParticles: 6, speed: 0,
    bursts: [], lifetime: 0.12, size: 1, rotation3d: [[60, 120], [0, 360], [-20, 20]],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [0.4, 1.05], [1, 1.12]],
    render: { mode: 'mesh', mesh: crescent(1.08, 0.045, 140), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  ...cuts,
  // Sparks spitting off the core all through the flurry.
  {
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 36, maxParticles: 24,
    lifetime: [0.16, 0.26], speed: [1.6, 2.8], size: [0.04, 0.06], bursts: [{ time: FINAL + 0.01, count: 8 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', gravity: 4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Star pops at the core on a few of the cuts, the last one large.
  ...(['pops_outline', 'pops'] as const).map((id): Emitter => ({
    id, phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 3, speed: 0,
    lifetime: 0.07, size: id === 'pops' ? [0.4, 0.5] : [0.5, 0.6], rotation: [0, 90],
    bursts: [0.04, 0.145, 0.25, 0.355].map((time) => ({ time, count: 1 })),
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.4]],
    render: bb('star'),
  })),
  ...(['pops_outline', 'pops'] as const).map((id): Emitter => ({
    id: `${id}_1`, phase: 'impact', anchor: 'target', aim: true, ...once(FINAL + 0.01),
    lifetime: 0.13, size: id === 'pops' ? 1.05 : 1.36, rotation: 30,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.2, 1.2], [0.55, 1], [1, 0.15]],
    render: bb('star'),
  })),
  // Motes (dust grains / carried leaves) drifting off in a slow swirl.
  {
    id: 'motes', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.4, 0.55], speed: [0.9, 1.5], size: [0.06, 0.09], bursts: [{ time: FINAL + 0.02, count: 10 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 0.3, 0],
    noise: { strength: 1.2, frequency: 1.5, scrollSpeed: 0.6, octaves: 1 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/flurry',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: IMPACT },
    { name: 'impact', start: IMPACT, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 30, seconds: 0.45 }], hitstop: { seconds: 0.04 } },
});
