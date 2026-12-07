// environment_loop/geyser, toon (water; idle): a small sinter mound at the placement point with a pool and a dark vent
// in the middle. Between eruptions a thin steam of flat lobed puffs (shade behind, pale front) breathes out of the
// vent. Once per loop cycle the pool swells (anticipation), then the vent pops with a hard white ring and a foam burst,
// and a column of water shoots up in three flat bands (blue outer, light blue, white core) with drops arcing out of
// its top; the column falls back, a billow of steam rolls up and the vent settles to its idle breath. Intro: the vent
// coughs its first steam with a scale pop; outro: a last small spurt and a sigh. Every loop layer is a steady stream or
// a burst at a fixed time of the loop cycle, so the loop has no seam. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const W: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];
/** Sinter rock: outline, mound, rim. Element-neutral. */
const ROCK = ['#1c1a20', '#6a6470', '#a39caa'] as const;

/** Idle tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.3;
const LOOP_END = 3.3;
const END = 4;
const PERIOD = LOOP_END - INTRO;
const OUTRO = END - LOOP_END;

/** Eruption timing inside each loop cycle (s from the loop start): the pool swells, then the vent blows. */
const SWELL = 0.8;
const BLOW = 1.1;
/** Column: launch speed and gravity; a drop is back at the vent after 2 V / G. */
const V = 5.2;
const G = 9.8;
const AIR = (2 * V) / G;

const SOLID = { file: 'textures/toon/solid.png' } as const;
const R = 0.55;
const R_FOOT = 0.7;
const DEPTH = 0.16;

const blue = mute(W[2], 0.15);
const light = mute(W[3], 0.1);
const gradients: Record<string, Gradient> = {
  glow: [{ t: 0, color: W[2], a: 0 }, { t: 0.3, color: W[2], a: 0.035 }, { t: 0.7, color: W[2], a: 0.035 }, { t: 1, color: W[2], a: 0 }],
  mound_line: bandsAt([[0, ROCK[0], 1]]),
  mound: bandsAt([[0, ROCK[1], 1]]),
  rim: bandsAt([[0, ROCK[2], 1]]),
  pool: bandsAt([[0, mute(W[1], 0.15), 1]]),
  vent: bandsAt([[0, W[0], 1]]),
  swell: bandsAt([[0, blue, 1], [0.6, light, 1]]),
  pop: bandsAt([[0, W[4], 1], [0.4, light, 1]]),
  foam: bandsAt([[0, W[4], 1], [0.55, light, 1]]),
  col_back: bandsAt([[0, blue, 1]]),
  col: bandsAt([[0, light, 1]]),
  col_core: bandsAt([[0, W[4], 1]]),
  drops: bandsAt([[0, W[4], 1], [0.4, light, 1], [0.8, blue, 1]]),
  shade: bandsAt([[0, mute(W[2], 0.5), 0.85], [0.7, mute(W[2], 0.5), 0.6]]),
  steam: bandsAt([[0, mute(W[3], 0.3), 0.95], [0.7, mute(W[3], 0.45), 0.75]]),
};

/** A static part that holds for a whole loop cycle (one particle per cycle) and, from the last cycle, the outro. */
const still = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'render'>): Emitter[] => [
  {
    id: `${id}_in`, phase: 'intro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: INTRO + 0.02, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  },
  {
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: PERIOD + OUTRO, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  },
];
const flat = (texture: 'disc' | 'ring_hard', order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** The mound: a low cone under the pool, wider at its foot (turned upside down, so it hangs from the rim). */
const mound = (grow: number, order: number) => ({
  mode: 'mesh' as const,
  mesh: { procedural: 'cone' as const, radiusBottom: R + grow, radiusTop: R_FOOT + grow, height: DEPTH + grow, segments: 40 },
  texture: SOLID, blend: 'alpha' as const, intensity: 1, order,
});
const FLIP: Emitter['rotation3d'] = [[180, 180], [0, 0], [0, 0]];

/** Steam: flat lobed puffs pop out small, swell as they rise and shrink away on top. */
const PUFF_SIZE: [number, number][] = [[0, 0.2], [0.15, 0.75], [0.6, 1.05], [0.85, 1.1], [1, 0.25]];
const puffs = (id: string, phase: Emitter['phase'], o: Partial<Emitter>): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 16,
  lifetime: [1.2, 1.4], speed: 0, size: [0.2, 0.26], rate: 0, bursts: [],
  shape: { type: 'cone', angle: 0, radius: 0.08 }, space: 'world', velocity: [0, 0.6, 0], rotation: [0, 360],
  noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.5, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: PUFF_SIZE,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 6 },
  ...o,
});

/** Bursts every `step` s from `from` for `n` steps, `count` each. */
const train = (from: number, step: number, n: number, count: number) =>
  Array.from({ length: n }, (_, i) => ({ time: Math.round((from + i * step) * 1000) / 1000, count }));

/** The column: stretched drops shot straight up in a short train of bursts; three widths, back to front. */
const COL_SIZE: [number, number][] = [[0, 0.5], [0.08, 1.2], [0.25, 1], [1, 0.6]];
const column = (id: string, size: number, order: number, o: Partial<Emitter> = {}): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 90,
  lifetime: AIR * 0.92, speed: 0, size, rate: 0, bursts: train(BLOW, 0.025, 22, 2),
  shape: { type: 'cone', angle: 0, radius: 0.03 }, space: 'world', velocity: [0, V, 0], gravity: G,
  colorOverLifetime: [], sizeOverLifetime: COL_SIZE,
  render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order },
  ...o,
});

const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
    lifetime: 0.6, speed: 0, size: [1.2, 1.25], rate: 6, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -7 },
  },
  // The mound: outline behind, the rock, the pool, the vent hole and the rim ring over the pool's edge.
  ...still('mound_line', { size: 1, rotation3d: FLIP, render: mound(0.03, -6) }),
  ...still('mound', { size: 1, rotation3d: FLIP, render: mound(0, -5) }),
  ...still('pool', { size: R * 2 * 0.98, render: flat('disc', -4) }),
  ...still('vent', { size: 0.22, render: flat('disc', -3) }),
  ...still('rim', { size: R * 2 * 1.14, render: flat('ring_hard', -1) }),
  {
    // Anticipation: the pool swells up around the vent.
    id: 'swell', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: BLOW - SWELL + 0.05, speed: 0, size: R * 2 * 0.8, rate: 0, bursts: [{ time: SWELL, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.25], [0.6, 0.75], [0.85, 0.7], [1, 0.95]],
    render: flat('disc', -2),
  },
  {
    // The blow: a hard white ring flicks out over the pool.
    id: 'pop', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: 0.3, speed: 0, size: R * 2 * 1.1, rate: 0, bursts: [{ time: BLOW, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.25, 0.75], [1, 1.05]],
    render: flat('ring_hard', 0),
  },
  {
    // Foam boiling out at the foot of the column.
    id: 'foam', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: [0.45, 0.6], speed: [0.3, 0.7], size: [0.16, 0.22], rate: 0, bursts: [{ time: BLOW, count: 8 }, { time: BLOW + 0.12, count: 6 }, { time: BLOW + 0.26, count: 4 }],
    shape: { type: 'cone', angle: 80, radius: 0.08 }, space: 'world', velocity: [0, 0.3, 0], gravity: 1.5, rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.4, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  // The column.
  column('col_back', 0.24, 2),
  column('col', 0.16, 3),
  column('col_core', 0.08, 4, { lifetime: AIR * 0.6 }),
  {
    // Drops thrown out of the column's top, arcing down around the mound.
    id: 'drops', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
    lifetime: [AIR * 0.95, AIR], speed: [0.4, 0.9], size: [0.06, 0.09], rate: 0, bursts: train(BLOW + 0.05, 0.05, 6, 4),
    shape: { type: 'cone', angle: 90, radius: 0.02 }, space: 'world', velocity: [0, V * 0.95, 0], gravity: G,
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  },
  // Idle breath: thin steam, shade lobes behind, pale lobes in front.
  puffs('shade', 'loop', { rate: 1.8, size: [0.22, 0.28], bursts: [{ time: 0, count: 1 }], render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 6 } }),
  puffs('steam', 'loop', { rate: 2.2, size: [0.16, 0.22], velocity: [0, 0.65, 0], bursts: [{ time: 0, count: 1 }], render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 7 } }),
  // After the blow: a billow of steam rolls up the falling column.
  puffs('billow_shade', 'loop', {
    lifetime: [1.0, 1.3], size: [0.3, 0.38], velocity: [0, 1.1, 0], shape: { type: 'sphere', radius: 0.18 },
    bursts: [{ time: BLOW + 0.15, count: 3 }, { time: BLOW + 0.3, count: 3 }, { time: BLOW + 0.45, count: 2 }],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 6 },
  }),
  puffs('billow', 'loop', {
    lifetime: [0.9, 1.2], size: [0.22, 0.3], velocity: [0, 1.15, 0], shape: { type: 'sphere', radius: 0.15 },
    bursts: [{ time: BLOW + 0.17, count: 3 }, { time: BLOW + 0.32, count: 3 }, { time: BLOW + 0.47, count: 2 }],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 7 },
  }),
  // Intro: the vent coughs its first steam with a scale pop.
  puffs('first_shade', 'intro', { lifetime: [0.4, 0.9], size: [0.3, 0.36], velocity: [0, 1.2, 0], bursts: [{ time: 0, count: 3 }],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.35, 1], [0.8, 1.05], [1, 0.25]], render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 6 } }),
  puffs('first', 'intro', { lifetime: [0.4, 0.9], size: [0.22, 0.28], velocity: [0, 1.2, 0], bursts: [{ time: 0.02, count: 3 }],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.35, 1], [0.8, 1.05], [1, 0.25]], render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 7 } }),
  // Outro: a last small spurt and a sigh of steam.
  column('spurt_back', 0.16, 2, { phase: 'outro', loop: false, velocity: [0, V * 0.5, 0], lifetime: AIR * 0.45, bursts: train(0.05, 0.03, 6, 1) }),
  column('spurt', 0.09, 3, { phase: 'outro', loop: false, velocity: [0, V * 0.5, 0], lifetime: AIR * 0.45, bursts: train(0.05, 0.03, 6, 1) }),
  puffs('sigh', 'outro', { lifetime: [0.55, 0.65], size: [0.2, 0.26], bursts: [{ time: 0.1, count: 2 }], render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 7 } }),
];

const GRADIENT_OF: Record<string, string> = {
  mound_line_in: 'mound_line', mound_in: 'mound', pool_in: 'pool', vent_in: 'vent', rim_in: 'rim',
  billow_shade: 'shade', billow: 'steam', first_shade: 'shade', first: 'steam', sigh: 'steam',
  spurt_back: 'col_back', spurt: 'col',
};
const all: Record<string, Gradient> = Object.fromEntries(emitters.map((e) => [e.id, gradients[GRADIENT_OF[e.id] ?? e.id]!]));

/** Light over the loop cycle (0..1): a faint idle level that flares with the blow; same value at both ends. */
const b = BLOW / PERIOD;
const s = SWELL / PERIOD;
const pulse: [number, number][] = [[0, 0.35], [s, 0.35], [b, 0.6], [b + 0.03, 1.4], [b + 0.15, 0.9], [b + 0.3, 0.4], [1, 0.35]];

export default defineEffect({
  id: 'environment_loop/geyser',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: all } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: all[e.id]! })),
  lights: [
    { id: 'wake', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.5, 0.45], [1, 0.35]], range: 1.0 },
    { id: 'pulse', anchor: 'source', phase: 'loop', color: 'element', intensity: pulse, range: 1.0 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.35], [0.3, 0.6], [1, 0.1]], range: 1.0 },
  ],
  rigView: 'elevated',
});
