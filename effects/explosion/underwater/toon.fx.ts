// explosion/underwater, toon: a charge goes off under the water surface (water, damage intensity); the target point is
// the surface. Anticipation: a pale flash glows under the surface and a bubble dome swells up out of it in three flat
// bands (dark blue rim, sky-blue body, a near-white cap), wobbling. Impact: the dome bursts: a near-white six-ray flash
// over a dark blue backing star, and a crown splash bursts up round it (a ring of white foam walls over dark blue
// outline lobes, flaring open, fast-in, slowing at the top) with many droplets flung up and out. Hold: a foam ring rolls out flat along the
// surface (white lobes over a dark blue skirt) and the crown tops out and falls back in. Linger and dissipation: droplets
// rain back down, ripple rings spread on the surface and the foam ring settles and fades last.
// Light-background read: white spray never sits on the background alone: every white layer has a dark blue outline band
// behind it; all layers are alpha-blended flat bands, the only additive layer a low glow. Numbers are art, tuned by eye
// on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const RAMPS: Record<string, Palette> = {
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette): Record<string, Gradient> => ({
  ripple: bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.75, p[1], 0.8]]),
  under_glow: [{ t: 0, color: p[3], a: 0.2 }, { t: 1, color: p[2], a: 0 }],
  foam_outline: bandsAt([[0, p[1], 1], [0.7, p[1], 0.85]]),
  foam: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[3], 0.85]]),
  crown_outline: bandsAt([[0, p[1], 1], [0.7, p[1], 0.85]]),
  crown: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 0.9]]),
  dome_outline: bandsAt([[0, p[1], 1]]),
  dome: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  dome_cap: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
  dome_glint: bandsAt([[0, p[4], 1]]),
  spray: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
  drops: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.water!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const baseId = (id: string) => id.replace(/(_\d+)+$/, '');

/** The dome bursts here. */
const T = 0.24;
const DURATION = 2.2;
/** Crown splash: walls round the burst, each a stack of lobes launched one after another. */
const CROWN_N = 8;
/** Each wall is a line of lobes thrown along one ray at fractions of the full launch, so they string out base to tip. */
const CROWN_TIERS = [0.3, 0.55, 0.8, 1];
const CROWN_UP = 3.7;
const CROWN_OUT = 2.3;

/** Flat fan: `n` copies of an emitter thrown along their own horizontal direction (a ring flat on the surface). */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });

/** Bubble: one big bubble swelling up out of the water, wobbling (squash), overshooting, popping at its death. It
 * rises on a fixed path (no randomness), so its rim, body, cap and glint bands move as one; its death fires the burst. */
const BUBBLE_LIFE = T;
const bubbleSize: [number, number][] = [[0, 0.15], [0.35, 0.7], [0.5, 0.62], [0.7, 0.85], [0.85, 1], [1, 1.2]];
const BUBBLE_V = carry([0, 0.42, 0], T);
const bubble = (id: string, size: number, texture: 'disc' | 'crescent', rotation = 0, sub = false): Emitter => ({
  id, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
  lifetime: BUBBLE_LIFE, size, rotation, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', velocity: BUBBLE_V, colorOverLifetime: [], sizeOverLifetime: bubbleSize,
  ...(sub ? { subEmitters: [{ trigger: 'death' as const, emitter: 'flash_back' }, { trigger: 'death' as const, emitter: 'flash' }] } : {}),
  render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order: 1 },
});

// Draw order (order 0, back to front): ripples, under glow, foam outline then foam, crown outline then crown, spray,
// drops; order 1 the dome bands (a mesh batch) and the flash on top of everything.
const emitters: Emitter[] = [
  ...[0, 0.35].map((t, i): Emitter => ({
    // Ripple rings spreading on the surface after the burst (dark blue, so they read on both backgrounds).
    id: `ripple_${i}`, phase: 'hold', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.9, size: 3.4, bursts: [{ time: t, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.4, 0.75], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  })),
  {
    // Under-surface glow before the burst: low, additive.
    id: 'under_glow', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: T + 0.1, size: 2.2, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.8, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  // Foam ring: lobes thrown flat out along the surface, a dark blue skirt under white foam; slows and settles.
  ...fan({
    id: 'foam_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [1.25, 1.35], speed: [0, 0.1], size: [0.72, 0.82], bursts: [{ time: 0.02, count: 1 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.2, 0], gravity: 0.3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.6, 1.35], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, 18, 0.95, 0.5),
  ...fan({
    id: 'foam', phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [1.15, 1.25], speed: [0, 0.1], size: [0.54, 0.62], bursts: [{ time: 0.03, count: 1 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.24, 0], gravity: 0.3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.6, 1.3], [1, 0.45]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, 18, 0.9, 0.5),
  // Crown splash: a ring of lobed walls thrown up and out round the burst (each wall a line of lobes thrown along one
  // ray at different speeds, so it stands from base to tip), flaring open at the top, then falling back in;
  // dark blue outline lobes behind white foam lobes.
  ...CROWN_TIERS.flatMap((k, t) => fan({
    id: `crown_outline_${t}`, phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [0.7, 0.8], speed: [0, 0.1], size: [0.4 + 0.12 * k, 0.48 + 0.12 * k], bursts: [{ time: 0, count: 1 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, CROWN_UP * k, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.6, 1.05], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, CROWN_N, CROWN_OUT * k, t * 0.25)),
  ...CROWN_TIERS.flatMap((k, t) => fan({
    id: `crown_${t}`, phase: 'impact', anchor: 'target', ...once, maxParticles: 2,
    lifetime: [0.62, 0.72], speed: [0, 0.08], size: [0.28 + 0.1 * k, 0.34 + 0.1 * k], bursts: [{ time: 0.01, count: 1 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0, CROWN_UP * k, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.6, 1.0], [1, 0.15]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }, CROWN_N, CROWN_OUT * k, t * 0.25)),
  {
    // Droplets: many spray streaks flung up and out of the crown, arcing over and falling.
    id: 'spray', phase: 'impact', anchor: 'target', ...once, maxParticles: 34,
    lifetime: [0.6, 0.8], speed: [1.4, 2.6], size: [0.09, 0.13], bursts: [{ time: 0, count: 18 }, { time: 0.05, count: 14 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 3.6, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Drops raining back from the top of the column (the linger).
    id: 'drops', phase: 'hold', anchor: 'target', ...once, maxParticles: 16,
    lifetime: [0.5, 0.65], speed: [0.6, 1.4], size: [0.1, 0.14], bursts: [{ time: 0.05, count: 14 }],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0, 1.6, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Bubble dome: rim, body, a pale cap low in the bubble and a glint crescent (order 1, over the column base).
  bubble('dome_outline', 1.3, 'disc'),
  bubble('dome', 1.12, 'disc', 0, true),
  bubble('dome_cap', 0.8, 'crescent', 200),
  bubble('dome_glint', 0.5, 'crescent', 35),
  {
    // Flash: a six-ray star over a darker backing star, near white for one or two frames (the brightest frame).
    id: 'flash_back', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.15, size: 2.6, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'flash', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.15, size: 2.2, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
];

const grad = (g: Record<string, Gradient>, id: string): Gradient => g[baseId(id)]!;

export default defineEffect({
  id: 'explosion/underwater',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.5 },
    { name: 'hold', start: 0.5, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.6 },
    { name: 'dissipation', start: 1.6, end: DURATION },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, grad(g, e.id)])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grad(BASE, e.id) })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 16, seconds: 0.18 }] },
});
