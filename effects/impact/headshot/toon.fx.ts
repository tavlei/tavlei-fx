// impact/headshot, toon: a tight, precise hit (damage intensity, small footprint). A small upright star and a white core pop
// at the contact point, four diagonal hit-marker ticks (an X) shoot out from it, a crisp thin ring (a stood-up
// ring mesh with a dark outline ring under it, never a hairline) snaps out around them, a short burst of fine needle
// streaks flies off, and a few grit chips and two small dust puffs are the quiet residue. Smaller and sharper than
// impact/spark (no ring fill, no twinkles) and impact/critical (no rays, no fat ring). Short hit-stop.
// Light-background read: core, ticks and ring sit on darker outline bands; the only additive layer is a tiny glow.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** A ring mesh stood up to face the camera (a mesh ring lies flat in XZ), filled with a held full-alpha cell of `disc`. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const thinRing = (inner: number, outer: number): Emitter['render'] => ({
  mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1,
  cull: 'none',
});
const RING_GROW: [number, number][] = [[0, 0.45], [0.25, 1], [1, 1.22]];

/** Hit-marker tick: a stretched streak flying out along one diagonal. It stays hidden until its tail has left the core
 * (a stretched quad grows back from its head), then shows as a short dash moving out. */
const TICK_V = 7; // per axis, m/s
const ticks = (p: Palette, back: boolean): Emitter[] =>
  ([[1, 1], [-1, 1], [1, -1], [-1, -1]] as const).map(([x, y]) =>
    em({
      id: `tick${back ? '_back' : ''}_${x > 0 ? 'r' : 'l'}${y > 0 ? 'u' : 'd'}`,
      phase: 'impact', lifetime: 0.12, size: back ? 0.24 : 0.17, space: 'world', velocity: [x * TICK_V, y * TICK_V, 0],
      colorOverLifetime: back
        ? bandsAt([[0, p[0], 0], [0.08, p[0], 1], [0.68, p[1], 0.9]])
        : bandsAt([[0, p[4], 0], [0.08, p[3], 1], [0.5, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, ...(back ? {} : { order: 1 }) },
    }),
  );

const build = (p: Palette): Emitter[] => [
  // Residue: two small dust puffs that open after the hit and drift up, quieter than everything else.
  em({
    id: 'dust', phase: 'dissipation', lifetime: [0.26, 0.32], size: [0.3, 0.38], maxParticles: 4,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world', speed: [0.3, 0.5],
    velocity: [0, 0.4, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[1], 0.55], [0.5, p[1], 0.38], [0.8, p[0], 0.2]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Grit: three small chips knocked loose, falling.
  em({
    id: 'chips', phase: 'impact', lifetime: [0.28, 0.36], size: [0.06, 0.08], maxParticles: 4,
    bursts: [{ time: 0.01, count: 3 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', speed: [1.6, 2.4],
    velocity: [0, 1.6, 0], gravity: 9, rotation3d: [[0, 180], [0, 180], [0, 180]],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.8, p[1], 0.6]]),
    render: { mode: 'mesh', mesh: { procedural: 'quad' }, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Tiny low glow at the contact point.
  em({
    id: 'glow', phase: 'impact', lifetime: 0.1, size: 0.9,
    colorOverLifetime: [{ t: 0, color: p[3], a: 0.3 }, { t: 1, color: p[2], a: 0 }],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.6 },
  }),
  // Crisp thin ring: snaps out around the ticks, holds a frame, fades over three frames.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.17, size: 0.82, bursts: [{ time: 0.012, count: 1 }],
    textureSheet: SOLID, rotation3d: [90, 0, 0],
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.5, p[0], 0.8], [0.75, p[0], 0.4]]),
    sizeOverLifetime: RING_GROW, render: thinRing(0.79, 1.02),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.17, size: 0.82, bursts: [{ time: 0.012, count: 1 }],
    textureSheet: SOLID, rotation3d: [90, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.7]]),
    sizeOverLifetime: RING_GROW, render: thinRing(0.83, 0.98),
  }),
  ...ticks(p, true),
  // Fine streaks: a short burst of thin needles, gone by frame 4.
  em({
    id: 'needles', phase: 'impact', lifetime: [0.1, 0.14], size: [0.04, 0.055], speed: [8, 10], maxParticles: 14,
    bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  ...ticks(p, false),
  // Tight flash: a small upright four-point star (the ticks fill its diagonals) over a dark outline star; at full size
  // on frame 1, shrinking on frame 2, gone by frame 3.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.08, size: 1.55,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]),
    sizeOverLifetime: [[0, 0.9], [0.25, 1.1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.08, size: 1.32,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    sizeOverLifetime: [[0, 0.9], [0.25, 1.1], [1, 0.15]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Core: a small white dot on the star, the brightest value, pops then shrinks away by frame 3.
  em({
    id: 'core', phase: 'impact', lifetime: 0.1, size: 0.3,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]]),
    sizeOverLifetime: [[0, 1.35], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
];

const BASE = build(PHYSICAL);
const grads = Object.fromEntries(BASE.map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/headshot',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.45,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'dissipation', start: 0.08, end: 0.45 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads } },
  emitters: BASE,
  feel: { hitstop: { seconds: 0.05 } },
});
