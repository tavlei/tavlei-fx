// explosion/nuke, toon: an ultimate mushroom-cloud blast. The magic explosion's recipe at 2x size plus a rising stem of
// lobed puffs capped by a banded mushroom cap (hot saturated core that cools into smoke), a ground dust bank and
// a second, later ring. Anticipation: motes rush in. Impact: a banded dome, a short star flash (3 frames, not longer), fat ring with echo,
// debris fountain. Linger: the cap and stem smoke rise and outlive everything, fading by alpha.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outer band; the only additive
// layer is a low glow. Smoke fades by alpha and keeps its hue. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark) per element. */
const RAMPS: Record<string, { p: Palette; smoke: readonly [string, string] }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#7a3a22', '#4a2216'] },
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], smoke: ['#8a7058', '#52443a'] },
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
    dust_l: bandsAt([[0, smoke[0], 0.8], [0.5, smoke[1], 0.6], [0.85, smoke[1], 0.3]]),
    dust_r: bandsAt([[0, smoke[0], 0.8], [0.5, smoke[1], 0.6], [0.85, smoke[1], 0.3]]),
    stem_hold: bandsAt([[0, smoke[0], 0.95], [0.5, smoke[1], 0.85], [0.85, smoke[1], 0.45]]),
    stem_linger: bandsAt([[0, smoke[0], 0.95], [0.5, smoke[1], 0.85], [0.85, smoke[1], 0.45]]),
    stem_dissip: bandsAt([[0, smoke[0], 0.95], [0.5, smoke[1], 0.85], [0.85, smoke[1], 0.45]]),
    stem: bandsAt([[0, smoke[0], 0.95], [0.5, smoke[1], 0.85], [0.85, smoke[1], 0.45]]),
    cap: bandsAt([[0, p[2], 0.95], [0.35, smoke[0], 0.9], [0.7, smoke[1], 0.8], [0.9, smoke[1], 0.4]]),
    cap_l: bandsAt([[0, p[2], 0.95], [0.35, smoke[0], 0.9], [0.7, smoke[1], 0.8], [0.9, smoke[1], 0.4]]),
    cap_r: bandsAt([[0, p[2], 0.95], [0.35, smoke[0], 0.9], [0.7, smoke[1], 0.8], [0.9, smoke[1], 0.4]]),
    cap_core: bandsAt([[0, warm, 1], [0.3, p[2], 1], [0.6, p[1], 0.9]]),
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

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r, false)]));
const BASE = ELEMENTS.fire!;
const once = { loop: false, rate: 0, speed: 0 } as const;
const T = 0.13; // impact time (a rig frame lands 2-3 steps after it, on the flash)

const K = 1.05;
/** Scales an emitter's size (and burst radius) so one recipe serves several tiers. */
const scaleE = (e: Emitter): Emitter => ({
  ...e,
  size: typeof e.size === 'number' ? e.size * K : ([e.size[0] * K, e.size[1] * K] as [number, number]),
  shape: e.shape.type === 'sphere' ? { ...e.shape, radius: e.shape.radius * K } : e.shape,
});

// Draw order: emitters that share a texture and blend share a batch, and batches draw in the order of their first
// emitter, so the order below is: ground rune and smoke behind, the dome from the rim in, flash and sparkles on top.
const emitters: Emitter[] = [
  // Dust skirt: wide low puffs rolling out flat along the ground to both sides from the base of the stem.
  ...([['dust_l', -1], ['dust_r', 1]] as const).map(([id, sx]): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...once, maxParticles: 7,
    lifetime: [1.3, 1.6], speed: [0.2, 0.5], size: [0.45, 0.6], bursts: [{ time: 0.03, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.8 * sx, 0.15, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  })),
  // Stem: lobed puffs launched straight up one after another on the same path, so they stack into a column that slows
  // under the cap (gravity). Phases are short, so the column is fed from four phases in turn.
  ...([['stem', 'impact', [0, 0.06, 0.12]], ['stem_hold', 'hold', [0, 0.07, 0.14]], ['stem_linger', 'linger', [0, 0.1, 0.2, 0.3]], ['stem_dissip', 'dissipation', [0, 0.12, 0.24]]] as const).map(
    ([id, phase, times]): Emitter => ({
      id, phase, anchor: 'target', ...once, maxParticles: 8,
      lifetime: [1.6, 1.8], speed: 0, size: [0.5, 0.58], bursts: times.map((time) => ({ time, count: 2 })),
      rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 2.6, 0], gravity: 1.6,
      colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.5], [0.15, 1], [0.8, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    })),
  // Mushroom cap: big banded lobes shot up (centre) and up-and-out (left, right); gravity stops their climb at the top
  // of the stem while the side lobes keep spreading, so they flatten into a wide cap. Hot first, cooling into smoke.
  ...([['cap_l', -0.75], ['cap', 0], ['cap_r', 0.75]] as const).map(([id, vx]): Emitter => ({
    id, phase: 'impact', anchor: 'target', ...once, maxParticles: 4,
    lifetime: [1.6, 1.8], speed: [0.1, 0.3], size: [0.85, 1.0], bursts: [{ time: 0.1, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [vx, 3.0, 0], gravity: 2.4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.8, 1.1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  })),
  {
    // Cap core: hot lobes riding up the middle of the cap, cooling before the cap does.
    id: 'cap_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 4,
    lifetime: [1.1, 1.2], speed: 0, size: [0.7, 0.8], bursts: [{ time: 0.1, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', velocity: [0, 3.0, 0], gravity: 2.4, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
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
    lifetime: 0.16, size: 1.9, bursts: [{ time: 0, count: 1 }], rotation: 6,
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
  id: 'explosion/nuke',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: 2.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'impact', start: T, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.5 },
    { name: 'linger', start: 0.5, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map(scaleE).map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.18 }] },
});
