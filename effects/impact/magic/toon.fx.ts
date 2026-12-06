// impact/magic, toon: a spell hit (damage intensity). A banded four-point star flash pops past full size over a hard
// disc burst; a fat element-coloured ring snaps out with a thinner echo ring pulsing out inside it; sparkle stars fly out and
// hang; a few small lobed wisps rise and outlive the rest. One look, recoloured per element from its taxonomy ramp
// (arcane, fire, lightning, ice, dark, holy, plus neutral); dark inverts the value order (a near-black core with a
// bright lilac rim), as its "inverted glow" flavour asks.
// Light-background read: every primary shape is alpha-blended with the element's darkest stop as an outline band behind
// it; the only additive layer is a small low glow. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter's colour from one ramp. `invert`: dark's inverted glow (dark bodies, light outline and rim). */
const look = (p: Palette, invert = false): Record<string, Gradient> => {
  const ink = invert ? p[3] : p[0];
  const hot = invert ? p[0] : p[4];
  const warm = invert ? p[1] : p[3];
  return {
    glow: [{ t: 0, color: p[2], a: invert ? 0.2 : 0.35 }, { t: 1, color: p[1], a: 0 }],
    wisps: bandsAt([[0, p[2], 0.8], [0.45, p[1], 0.7], [0.8, p[0], 0.45]]),
    ring_outline: bandsAt([[0, ink, 1], [0.6, ink, 0.6]]),
    ring: bandsAt([[0, warm, 1], [0.3, p[2], 1], [0.7, p[1], 0.85]]),
    runes: bandsAt([[0, warm, 1], [0.5, p[2], 0.9]]),
    burst_outline: bandsAt([[0, ink, 1]]),
    burst: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
    flash_outline: bandsAt([[0, ink, 1]]),
    flash: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    sparkles: bandsAt([[0, hot, 1], [0.35, warm, 1], [0.75, p[2], 1]]),
  };
};

const ELEMENTS: Record<string, Record<string, Gradient>> = Object.fromEntries(
  Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]),
);
const BASE = ELEMENTS.arcane!;
const once = { loop: false, rate: 0, speed: 0 } as const;

const emitters: Emitter[] = [
  {
    // Low glow inside the hitbox: additive, one beat.
    id: 'glow', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.18, size: 1.6, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  },
  {
    // Wisps: small lobed puffs that open after the hit and rise slowly; the last layer to go.
    id: 'wisps', phase: 'dissipation', anchor: 'target', ...once, maxParticles: 5,
    lifetime: [0.4, 0.5], speed: [0.9, 1.3], size: [0.4, 0.52], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.85], [1, 0.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Fat ring, outline band first: snaps out fast, then slows and drops a band.
    id: 'ring_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 2.2, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.3, size: 2.04, bursts: [{ time: 0.02, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Inner echo ring: thinner and later than the main ring, it pulses out inside it (a sigil beat).
    id: 'runes', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.26, size: 1.2, bursts: [{ time: 0.09, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 0.9], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Burst disc behind the star: the saturated mid band of the element, outlined; pops and shrinks.
    id: 'burst_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.14, size: 1.25, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'burst', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.14, size: 1.1, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.25, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Star flash with an outline: the brightest value of the effect, ~3 frames.
    id: 'flash_outline', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 2.1, bursts: [{ time: 0, count: 1 }], rotation: 8,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.12, size: 1.85, bursts: [{ time: 0, count: 1 }], rotation: 8,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.25], [0.55, 1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparkle field: four-point stars thrown out radially; they pop, drift, slow under a little lift and shrink away.
    id: 'sparkles', phase: 'impact', anchor: 'target', ...once, maxParticles: 12,
    lifetime: [0.35, 0.5], speed: [2.4, 3.6], size: [0.3, 0.44], bursts: [{ time: 0.02, count: 10 }], rotation: [-25, 25],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.4, 0], gravity: 3,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.4, 0.95], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'impact/magic',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.65,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.65 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
