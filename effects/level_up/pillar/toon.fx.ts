// level_up/pillar, toon (holy, arcane): a big reward burst on a unit (game changer). Anticipation: a ring on the ground
// pinches in while motes are drawn to the feet and a squat drum of light presses down (the squash). Impact: a star flash
// at the feet, a fat ring pops out along the ground, and a banded column of light shoots up past its height and settles
// (stretch), with a halo crown popping at its top and light streaks racing up beside it. Linger: the column sinks back
// into a wide squat drum (squash) and is gone, while stars and crescent feathers/ribbons spray out of the top and drift
// down, a low ground glow fades last. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

/** A held full-alpha cell of `disc`: a flat solid fill for meshes (the cell lies wholly inside the disc). */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Column of light: a slightly tapered cylinder side from the ground up (base at the unit's feet). */
const column = (r: number, h: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom: r, radiusTop: r * 0.5, height: h, segments: 40 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1,
});
/** Squat drum: the squash pose of the column. */
const drum = (r: number, h: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom: r, radiusTop: r * 0.55, height: h, segments: 40 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1,
});
const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});

/** Column scale over its life: shoots up past its height (stretch), settles, holds, then sinks into the ground. */
const COLUMN_POP: [number, number][] = [[0, 0.15], [0.08, 1.2], [0.18, 0.95], [0.26, 1], [0.7, 1], [0.85, 0.55], [1, 0]];

const look = (p: Palette): Record<string, Gradient> => ({
  gather: bandsAt([[0, p[2], 0], [0.15, p[2], 1], [0.6, p[3], 1]]),
  motes: bandsAt([[0, p[3], 0], [0.15, p[4], 1], [0.7, p[3], 1]]),
  press: bandsAt([[0, p[2], 0.9], [0.5, p[3], 1]]),
  glow: bandsAt([[0, p[3], 0.22], [0.3, p[2], 0.12], [0.65, p[2], 0.06]]),
  ring_pop_back: bandsAt([[0, p[1], 1], [0.45, p[1], 0.7], [0.75, p[1], 0.3]]),
  ring_pop: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 0.8], [0.75, p[2], 0.35]]),
  col_outer: bandsAt([[0, p[3], 0.95], [0.12, p[2], 0.9], [0.7, p[1], 0.85]]),
  col_mid: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.7, p[2], 1]]),
  col_core: bandsAt([[0, p[4], 1], [0.7, p[3], 1]]),
  streaks: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.7]]),
  crown: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.7]]),
  flash: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
  squash: bandsAt([[0, p[3], 1], [0.3, mix(p[3], GREY), 1], [0.65, mix(p[2], GREY), 0.75]]),
  residue: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.7]]),
  stars: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 0.8]]),
  feathers: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.8, p[2], 0.7]]),
});

const T_HIT = 0.35;
/** Halfway from `a` to `b` in sRGB: the landing puffs stay duller than the column. */
function mix(a: string, b: string): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round((h(a, i) + h(b, i)) / 2).toString(16).padStart(2, '0')).join('');
}
const GREY = '#b4b0ba';

// Draw order: ground layers first, then the column (outer to core), then streaks, sparkles and the flash on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Anticipation: a ring pinches in on the ground; motes are pulled down to the feet; a squat drum presses down.
  em({
    id: 'gather', phase: 'anticipation', lifetime: T_HIT, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1], [0.85, 0.3], [1, 0.22]],
    render: flatRing(1.45, 1.6),
  }),
  em({
    id: 'motes', phase: 'anticipation', lifetime: [0.28, 0.33], size: [0.08, 0.12], speed: [-4.5, -3.5], maxParticles: 20,
    bursts: [{ time: 0, count: 16 }], shape: { type: 'sphere', radius: 1.4 }, space: 'local',
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'press', phase: 'anticipation', lifetime: 0.17, size: 1, textureSheet: SOLID, bursts: [{ time: 0.18, count: 1 }],
    sizeOverLifetime: [[0, 0.5], [0.5, 1.05], [1, 0.75]],
    render: { ...drum(0.62, 0.22), cull: 'none' },
  }),
  // Impact on the ground: a low glow that dies last, a fat ring that pops out with a dark-gold back band.
  em({
    id: 'glow', phase: 'impact', lifetime: 1.1, size: 2.2,
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [1, 0.8]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring_pop_back', phase: 'impact', lifetime: 0.5, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.25], [0.2, 0.95], [0.45, 1.08], [1, 1.15]],
    render: flatRing(1.12, 1.5),
  }),
  em({
    id: 'ring_pop', phase: 'impact', lifetime: 0.5, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.25], [0.2, 0.95], [0.45, 1.08], [1, 1.15]],
    render: flatRing(1.18, 1.42),
  }),
  // The column: three nested hard bands (outer gold, mid pale, white core) that shoot up, settle, then sink.
  em({
    id: 'col_outer', phase: 'impact', lifetime: 1.15, size: 1, textureSheet: SOLID,
    sizeOverLifetime: COLUMN_POP,
    render: column(0.62, 2.15),
  }),
  em({
    id: 'col_mid', phase: 'impact', lifetime: 1.1, size: 1, textureSheet: SOLID,
    sizeOverLifetime: COLUMN_POP,
    render: column(0.42, 2.25),
  }),
  em({
    id: 'col_core', phase: 'impact', lifetime: 1.0, size: 1, textureSheet: SOLID,
    sizeOverLifetime: COLUMN_POP,
    render: column(0.18, 2.35),
  }),
  // Streaks race up beside the column.
  em({
    id: 'streaks', phase: 'impact', lifetime: [0.4, 0.6], size: [0.1, 0.16], speed: 0, maxParticles: 30,
    bursts: [{ time: 0, count: 14 }, { time: 0.12, count: 8 }], shape: { type: 'circle', radius: 0.85 }, space: 'world',
    velocity: [0, 5, 0], gravity: 4,
    sizeOverLifetime: [[0, 0.6], [0.15, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Halo crown: a ring rides up with the column top and pops wide.
  em({
    id: 'crown', phase: 'impact', lifetime: 0.6, size: 1, textureSheet: SOLID, space: 'world',
    velocity: [0, 3.6, 0], gravity: 9,
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.5, 1], [1, 1.25]],
    render: flatRing(0.55, 0.72),
  }),
  // Linger: as the column sinks home, a ring of pale lobed puffs squashes out along the ground (the landing), and a
  // few small sparkles keep rising off the unit while everything else falls.
  em({
    id: 'squash', phase: 'linger', lifetime: [0.45, 0.6], size: [0.42, 0.55], speed: [1.6, 2.1], maxParticles: 12,
    bursts: [{ time: 0.08, count: 9 }], shape: { type: 'circle', radius: 0.45 }, space: 'world', velocity: [0, 0.35, 0],
    rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.55, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'residue', phase: 'linger', lifetime: [0.6, 0.8], size: [0.08, 0.13], speed: 0, maxParticles: 16, rate: 12,
    shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0, 1.1, 0], rotation: [-20, 20],
    sizeOverLifetime: [[0, 0], [0.2, 1.1], [0.5, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Stars and crescents (feathers / ribbons) spray out of the top and drift down.
  em({
    id: 'stars', phase: 'impact', lifetime: [1.1, 1.6], size: [0.14, 0.24], speed: [0.9, 1.9], maxParticles: 30,
    bursts: [{ time: 0.1, count: 18 }, { time: 0.3, count: 6 }], shape: { type: 'sphere', radius: 0.35 }, space: 'world',
    velocity: [0, 2.2, 0], gravity: 2.6, rotation: [-25, 25],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    sizeOverLifetime: [[0, 0.3], [0.1, 1.25], [0.25, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'feathers', phase: 'impact', lifetime: [1.4, 1.8], size: [0.2, 0.3], speed: [0.7, 1.4], maxParticles: 16,
    bursts: [{ time: 0.15, count: 10 }], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
    velocity: [0, 2.0, 0], gravity: 1.6, rotation: [0, 360],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.3, 1], [0.85, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // The flash at the feet: the hottest value, on top of everything.
  em({
    id: 'flash', phase: 'impact', lifetime: 0.22, size: 2.6, space: 'local',
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [0.6, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const ELEMENTS = { holy: look(HOLY), arcane: look(ARCANE) };

export default defineEffect({
  id: 'level_up/pillar',
  style: 'toon',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_HIT },
    { name: 'impact', start: T_HIT, end: 1.2 },
    { name: 'linger', start: 1.2, end: 2.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.holy[e.id]! }) as Emitter),
  rigView: 'elevated',
});
