// explosion/magic, toon: an arcane blast on the ground (damage intensity). Anticipation: sparkle motes rush in to a
// point while a rune circle opens flat on the ground. Impact: a banded energy dome pops past full size in three flat
// bands (dark rim, saturated mid, near-white core that collapses first), a white star flash, a fat ring with an echo, a
// fountain of tapered magic streaks shooting up and a spray of four-point sparkles. Hold and linger: lobed, flat-banded
// element smoke rolls up and outlives everything while the sparkles hang and the rune circle fades. Dark inverts the
// value order (a near-black dome core with a lilac rim, black smoke), its "inverted glow" flavour.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outer band; the only additive
// layer is a low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element. */
const RAMPS: Record<string, { p: Palette; smoke: readonly [string, string] }> = {
  arcane: { p: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'], smoke: ['#5a3c86', '#33204e'] },
  dark: { p: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'], smoke: ['#2a1a36', '#120a18'] },
  neutral: { p: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'], smoke: ['#5a5a62', '#38383e'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, smoke }: { p: Palette; smoke: readonly [string, string] }, invert = false): Record<string, Gradient> => {
  const ink = invert ? p[3] : p[0];
  const hot = invert ? p[0] : p[4];
  const warm = invert ? p[1] : p[3];
  return {
    motes: bandsAt([[0, p[2], 1], [0.5, warm, 1]]),
    rune: bandsAt([[0, p[2], 0.9], [0.6, p[1], 0.7], [0.85, p[1], 0.35]]),
    rune_star: bandsAt([[0, p[1], 0.85], [0.6, p[0], 0.6], [0.85, p[0], 0.3]]),
    glow: [{ t: 0, color: p[2], a: invert ? 0.15 : 0.3 }, { t: 1, color: p[1], a: 0 }],
    smoke: bandsAt([[0, smoke[0], 0.95], [0.5, smoke[1], 0.85], [0.85, smoke[1], 0.45]]),
    ring_outline: bandsAt([[0, ink, 1], [0.5, ink, 0.55]]),
    ring: bandsAt([[0, warm, 1], [0.4, p[2], 1], [0.75, p[1], 0.8]]),
    echo: bandsAt([[0, p[2], 0.9], [0.5, p[1], 0.6]]),
    streaks: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, p[2], 1]]),
    dome_rim: bandsAt([[0, ink, 1], [0.85, p[1], 0.9]]),
    dome: bandsAt([[0, p[2], 1], [0.85, p[1], 0.85]]),
    dome_core: bandsAt([[0, hot, 1], [0.6, warm, 1], [0.85, warm, 0.7]]),
    flash: bandsAt([[0, invert ? p[0] : p[4], 1], [0.4, hot, 1]]),
    sparkles: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.7, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r, k === 'dark')]));
const BASE = ELEMENTS.arcane!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const T = 0.13; // impact time (a rig frame lands 2-3 steps after it, on the flash)

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter, so the order below is: ground rune and smoke behind, the dome from the rim in, flash and sparkles on top.
const emitters: Emitter[] = [
  {
    // Rune circle flat on the ground: opens in the anticipation, holds, fades last.
    id: 'rune', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.2, size: 2.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.1, 1.05], [0.2, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'rune_star', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 1.2, size: 2.0, bursts: [{ time: 0.02, count: 1 }], rotation: 30,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.1, 1.05], [0.2, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    // Low glow over the blast: additive, smaller than the dome.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 1.5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], velocity: [0, 1, 0],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.35 },
  },
  {
    // Smoke: lobed flat-banded puffs born inside the dome, rolling up out of it; the last layer to go.
    id: 'smoke', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.95, 1.15], speed: [0.4, 0.7], size: [0.7, 0.95], bursts: [{ time: 0.08, count: 6 }, { time: 0.16, count: 3 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 1.2, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.2, 0.85], [0.7, 1.05], [1, 0.45]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Echo ring: thinner and later, follows the main ring out.
    id: 'echo', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 2.3, bursts: [{ time: 0.08, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Fat ring, outline band behind: snaps out with the dome, gone before it.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.26, size: 2.4, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.26, size: 2.24, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.3, 0.85], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Magic fountain: tapered streaks shot up and out, stretched by speed, falling back as they shrink.
    id: 'streaks', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.35, 0.5], speed: [1, 2], size: [0.1, 0.14], bursts: [{ time: 0.02, count: 10 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 4.2, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Energy dome in three flat bands: dark rim, saturated mid, hot core. Each pops past full size; the core collapses
    // first, then the mid, so the dome hollows out from the inside.
    id: 'dome_rim', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.5, size: 2.3, bursts: [{ time: 0, count: 1 }], rotation: 12,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.35, 1.05], [0.7, 0.95], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'dome', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.45, size: 2.0, bursts: [{ time: 0, count: 1 }], rotation: -8,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.35, 1.05], [0.7, 0.9], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'dome_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.36, size: 1.2, bursts: [{ time: 0, count: 1 }], rotation: 25,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.6, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Star flash on top: one or two frames of pure white (pure black for dark), then gone.
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.16, size: 2.5, bursts: [{ time: 0, count: 1 }], rotation: 6,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1.15], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparkle spray: four-point stars thrown out; they pop, hang under a little lift and shrink away.
    id: 'sparkles', phase: 'impact', anchor: 'target', ...once, maxParticles: 14,
    lifetime: [0.5, 0.75], speed: [2, 3], size: [0.32, 0.44], bursts: [{ time: 0.03, count: 9 }], rotation: [-25, 25],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 1.8, 0], gravity: 3,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.45, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Anticipation: sparkle motes rush in from a wide sphere to the blast point (negative speed = inward).
    id: 'motes', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 10,
    lifetime: T, speed: -5, size: [0.14, 0.2], bursts: [{ time: 0, count: 9 }], rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.85 }, space: 'world', velocity: [0, 0.9, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'explosion/magic',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.5 },
    { name: 'linger', start: 0.5, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.18 }] },
});
