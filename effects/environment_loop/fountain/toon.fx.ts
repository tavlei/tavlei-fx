// environment_loop/fountain, toon (water; idle): a small stone basin at the placement point with a jet of water
// rising from its middle and falling back in. The basin is a stone bowl with a darker outline and a pale lip ring; the
// water is a flat blue disc. The jet is a column of stretched drops in three flat bands (blue outer, light blue, white
// core) that rises, slows at the top and splits into a crown of drops arcing out and down; each drop lands with a tiny
// hard ring on the water. Rings ripple steadily out from the jet's foot, where a little foam bobs. Intro: the jet
// gushes up past its loop height (scale pop) and settles; outro: the pressure drops, the jet sinks in short sputters
// and the last rings spread on a calm pool. Every loop layer is a steady stream or one particle per loop cycle, so the
// loop has no seam. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const W: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];
/** Stone of the basin: outline, wall, lip. Element-neutral. */
const STONE = ['#1a1a22', '#55535f', '#8f8b9a'] as const;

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

const INTRO = 0.35;
const LOOP_END = 3.35;
const END = 4.1;
const PERIOD = LOOP_END - INTRO;
const OUTRO = END - LOOP_END;

const SOLID = { file: 'textures/toon/solid.png' } as const;

/** Basin radius at the water line (m), at its foot, and its depth. */
const R = 0.5;
const R_FOOT = 0.34;
const DEPTH = 0.3;

/** Jet: launch speed (m/s) and gravity; a drop rises JET_V^2 / 2G and is back at the water after 2 JET_V / G. */
const JET_V = 3.6;
const G = 9.8;
const AIR = (2 * JET_V) / G;

const blue = mute(W[2], 0.15);
const light = mute(W[3], 0.1);
const gradients: Record<string, Gradient> = {
  glow: [{ t: 0, color: W[2], a: 0 }, { t: 0.3, color: W[2], a: 0.04 }, { t: 0.7, color: W[2], a: 0.04 }, { t: 1, color: W[2], a: 0 }],
  basin_line: bandsAt([[0, STONE[0], 1]]),
  basin: bandsAt([[0, STONE[1], 1]]),
  lip: bandsAt([[0, STONE[2], 1]]),
  pool: bandsAt([[0, mute(W[1], 0.15), 1]]),
  ripple: bandsAt([[0, W[4], 1], [0.35, light, 1], [0.75, blue, 1]]),
  jet_back: bandsAt([[0, blue, 1]]),
  jet: bandsAt([[0, light, 1]]),
  jet_core: bandsAt([[0, W[4], 1]]),
  crown: bandsAt([[0, W[4], 1], [0.45, light, 1]]),
  splash: bandsAt([[0, W[4], 1], [0.5, light, 1]]),
  foam: bandsAt([[0, W[4], 1], [0.6, light, 1]]),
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

/** The basin hangs from the water line: a cone turned upside down, wide at the top. */
const bowl = (grow: number, order: number) => ({
  mode: 'mesh' as const,
  mesh: { procedural: 'cone' as const, radiusBottom: R + grow, radiusTop: R_FOOT + grow, height: DEPTH + grow, segments: 40 },
  texture: SOLID, blend: 'alpha' as const, intensity: 1, order,
});
const FLIP: Emitter['rotation3d'] = [[180, 180], [0, 0], [0, 0]];

/** The jet: one stream of stretched drops shot straight up; three widths, back to front. */
const JET_SIZE: [number, number][] = [[0, 0.8], [0.4, 1], [0.6, 0.9], [1, 0.55]];
const jet = (id: string, size: number, order: number, phase: Emitter['phase'], o: Partial<Emitter> = {}): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 40,
  lifetime: AIR * 0.96, speed: 0, size, rate: 45, bursts: [{ time: 0, count: 4 }],
  shape: { type: 'point' }, space: 'world', velocity: [0, JET_V, 0], gravity: G,
  colorOverLifetime: [], sizeOverLifetime: JET_SIZE,
  render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1, order },
  ...o,
});

/** The crown: drops that leave the jet at a slant, arc out and land in the pool (death: a tiny ring). */
const crown = (id: string, phase: Emitter['phase'], o: Partial<Emitter> = {}): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 40,
  lifetime: [AIR * 0.97, AIR], speed: [0.3, 0.62], size: [0.055, 0.08], rate: 30, bursts: [],
  shape: { type: 'cone', angle: 90, radius: 0.01 }, space: 'world', velocity: [0, JET_V, 0], gravity: G,
  colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.6], [0.35, 1], [1, 0.8]],
  subEmitters: [{ trigger: 'death', emitter: 'splash' }],
  render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  ...o,
});

const ripple = (id: string, phase: Emitter['phase'], o: Partial<Emitter> = {}): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 4,
  lifetime: 1.0, speed: 0, size: R * 2 * 0.85, rate: 1.5, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.15], [0.12, 0.35], [1, 1]],
  render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  ...o,
});

const emitters: Emitter[] = [
  {
    // A faint cool glow over the pool: the only soft layer.
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
    lifetime: 0.6, speed: 0, size: [1.2, 1.25], rate: 6, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -6 },
  },
  // The basin: outline behind, the stone wall, the pool, the lip ring over the pool's edge.
  ...still('basin_line', { size: 1, rotation3d: FLIP, render: bowl(0.03, -5) }),
  ...still('basin', { size: 1, rotation3d: FLIP, render: bowl(0, -4) }),
  ...still('pool', { size: R * 2 * 0.98, render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 } }),
  ripple('ripple', 'loop'),
  ripple('ripple_out', 'outro', { rate: 0, bursts: [{ time: 0, count: 1 }], lifetime: OUTRO + 0.02, sizeOverLifetime: [[0, 0.35], [1, 1]] }),
  ...still('lip', { size: R * 2 * 1.16, render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -2 } }),
  {
    // Foam bobbing at the foot of the jet.
    id: 'foam', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.35, 0.45], speed: [0.05, 0.15], size: [0.12, 0.16], rate: 14, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'cone', angle: 60, radius: 0.06 }, space: 'world', rotation: [0, 360], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.7, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  // The jet.
  jet('jet_back', 0.15, 2, 'loop'),
  jet('jet', 0.1, 3, 'loop'),
  jet('jet_core', 0.05, 5, 'loop', { lifetime: AIR * 0.6 }),
  crown('crown', 'loop'),
  // Intro: the jet gushes up past its loop height (scale pop) and settles.
  jet('gush_back', 0.2, 2, 'intro', { velocity: [0, JET_V * 1.2, 0], lifetime: AIR, rate: 60, bursts: [{ time: 0, count: 6 }], sizeOverLifetime: [[0, 0.5], [0.15, 1.25], [0.5, 1], [1, 0.6]] }),
  jet('gush', 0.13, 3, 'intro', { velocity: [0, JET_V * 1.2, 0], lifetime: AIR, rate: 60, bursts: [{ time: 0, count: 6 }], sizeOverLifetime: [[0, 0.5], [0.15, 1.25], [0.5, 1], [1, 0.6]] }),
  jet('gush_core', 0.06, 5, 'intro', { velocity: [0, JET_V * 1.2, 0], lifetime: AIR * 0.7, rate: 60, bursts: [{ time: 0, count: 6 }] }),
  // Outro: the pressure drops; short, lower sputters, the last drops arcing out.
  jet('sputter_back', 0.13, 2, 'outro', { velocity: [0, JET_V * 0.7, 0], lifetime: AIR * 0.7, rate: 0, bursts: [{ time: 0, count: 6 }, { time: 0.1, count: 5 }, { time: 0.2, count: 4 }, { time: 0.3, count: 2 }] }),
  jet('sputter', 0.08, 3, 'outro', { velocity: [0, JET_V * 0.7, 0], lifetime: AIR * 0.7, rate: 0, bursts: [{ time: 0, count: 6 }, { time: 0.1, count: 5 }, { time: 0.2, count: 4 }, { time: 0.3, count: 2 }] }),
  crown('crown_out', 'outro', { rate: 0, velocity: [0, JET_V * 0.7, 0], lifetime: [AIR * 0.68, AIR * 0.7], bursts: [{ time: 0, count: 6 }, { time: 0.12, count: 4 }] }),
  {
    // Where a crown drop lands: a tiny hard ring on the water.
    id: 'splash', sub: true, anchor: 'source', loop: false, maxParticles: 40,
    lifetime: 0.22, speed: 0, size: 0.13, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 0.9], [1, 1.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 0 },
  },
];

const GRADIENT_OF: Record<string, string> = {
  basin_line_in: 'basin_line', basin_in: 'basin', pool_in: 'pool', lip_in: 'lip', ripple_out: 'ripple',
  gush_back: 'jet_back', gush: 'jet', gush_core: 'jet_core', sputter_back: 'jet_back', sputter: 'jet', crown_out: 'crown',
};
const all: Record<string, Gradient> = Object.fromEntries(emitters.map((e) => [e.id, gradients[GRADIENT_OF[e.id] ?? e.id]!]));

/** Light: a faint shimmer, same value at both ends of the loop. */
const shimmer: [number, number][] = [[0, 0.6], [0.2, 0.5], [0.4, 0.62], [0.6, 0.52], [0.8, 0.64], [1, 0.6]];

export default defineEffect({
  id: 'environment_loop/fountain',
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
    { id: 'gush', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [0.4, 0.9], [1, 0.6]], range: 0.9 },
    { id: 'shimmer', anchor: 'source', phase: 'loop', color: 'element', intensity: shimmer, range: 0.9 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 0.6], [0.5, 0.35], [1, 0.2]], range: 0.9 },
  ],
  rigView: 'elevated',
});
