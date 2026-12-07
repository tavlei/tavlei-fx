// impact/headshot, toon: a tight, precise hit (damage intensity), aimed along the shot (local +X yawed from source to
// target). An upright star and a white core pop at the contact point and swell bigger on frame 2 than frame 1; a crisp
// thin ring (a stood-up ring mesh over a dark outline ring) snaps out fast and is gone by frame 4; a short burst of
// fine needles flies off all round; and the head-shot read: a back-spray out of the far side of the head along the
// shot, a cone of fat outlined streaks and outlined chunks that arc down on frames 2-5. Four flat-banded smoke puffs
// open behind the head and drift on along the shot as the residue. Short hit-stop.
// Light-background read: star, ring, spray and chunks sit on dark outline bands; no additive layer.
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

/** Every emitter sits on the target and is aimed: local +X is the shot direction. */
function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', aim: true, loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** A stood-up ring mesh (a mesh ring lies flat in XZ), filled with a held full-alpha cell of `disc`. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const thinRing = (inner: number, outer: number, order: number): Emitter['render'] => ({
  mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1,
  cull: 'none', order,
});
const RING_GROW: [number, number][] = [[0, 0.4], [0.45, 1.05], [1, 1.3]];

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Back-spray rays: [angle from +X in degrees (up is +), speed m/s, width]. Fixed, so each outline sits under its body. */
const SPRAY: [number, number, number][] = [
  [-36, 4.6, 0.13], [-24, 5.9, 0.15], [-13, 5.1, 0.16], [-4, 6.6, 0.18], [5, 5.6, 0.17],
  [14, 6.8, 0.16], [23, 5.3, 0.15], [33, 6.1, 0.14], [44, 4.8, 0.13], [56, 5.4, 0.12],
];
/** Chunks: [angle, speed, size]. */
const CHUNKS: [number, number, number][] = [[-22, 3.2, 0.19], [6, 3.8, 0.15], [28, 3.5, 0.21], [50, 3.0, 0.14]];

const spray = (p: Palette, back: boolean): Emitter[] =>
  SPRAY.map(([deg, v, w], i) =>
    em({
      id: `spray${back ? '_back' : ''}_${i}`, phase: 'impact', lifetime: 0.22, size: back ? w * 1.5 : w,
      bursts: [{ time: 0.005, count: 1 }], velocity: [Math.cos(rad(deg)) * v * 0.8, Math.sin(rad(deg)) * v * 0.8, 0], gravity: 10,
      // Hidden for the first steps, while a stretched tail still reaches back across the contact point.
      colorOverLifetime: back
        ? bandsAt([[0, p[0], 0], [0.12, p[0], 0.9], [0.55, p[1], 0.85], [0.8, p[1], 0.6]])
        : bandsAt([[0, p[4], 0], [0.12, p[4], 1], [0.35, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 1.15], [0.6, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.075, texture: 'streak', blend: 'alpha', intensity: 1, order: back ? 4 : 5 },
    }),
  );

const chunks = (p: Palette, back: boolean): Emitter[] =>
  CHUNKS.map(([deg, v, s], i) =>
    em({
      id: `chunk${back ? '_back' : ''}_${i}`, phase: 'impact', lifetime: 0.24, size: back ? s + 0.07 : s,
      bursts: [{ time: 0.025, count: 1 }], velocity: [Math.cos(rad(deg)) * v, Math.sin(rad(deg)) * v, 0], gravity: 13,
      rotation: 25 * i,
      colorOverLifetime: back
        ? bandsAt([[0, p[0], 1], [0.75, p[0], 0.7]])
        : bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 0.8]]),
      sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: back ? 1 : 2 },
    }),
  );

const STAR_POP: [number, number][] = [[0, 0.5], [0.55, 1.25], [0.8, 0.6], [1, 0]];

const build = (p: Palette): Emitter[] => [
  // Residue: four flat-banded smoke puffs opening behind the head and drifting on along the shot, lower value than all.
  em({
    id: 'smoke', phase: 'dissipation', lifetime: [0.3, 0.36], size: [0.5, 0.66], maxParticles: 5,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.22 }, space: 'world', speed: [0.5, 0.9],
    velocity: [1.3, 0.4, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, '#8a7a6a', 0.85], [0.4, '#6a5c50', 0.7], [0.75, '#4e443c', 0.4]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Crisp thin ring: snaps out fast around the star and is gone by frame 4.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.075, size: 0.72, bursts: [{ time: 0.012, count: 1 }],
    textureSheet: SOLID, rotation3d: [90, 0, 0],
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.75]]),
    sizeOverLifetime: RING_GROW, render: thinRing(0.83, 1.0, 0),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.075, size: 0.72, bursts: [{ time: 0.012, count: 1 }],
    textureSheet: SOLID, rotation3d: [90, 0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.85]]),
    sizeOverLifetime: RING_GROW, render: thinRing(0.865, 0.97, 0),
  }),
  ...spray(p, true),
  ...chunks(p, true),
  // Fine needles: a short burst all round, gone by frame 4.
  em({
    id: 'needles', phase: 'impact', lifetime: [0.09, 0.12], size: [0.04, 0.055], speed: [8, 10], maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
  }),
  ...spray(p, false),
  ...chunks(p, false),
  // Tight flash: an upright four-point star over a dark outline star; smaller on frame 1, biggest on frame 2, gone by 3.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.09, size: 1.3,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.7, p[1], 0.9]]),
    sizeOverLifetime: STAR_POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.09, size: 1.1,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: STAR_POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Core: a white dot on the star, the brightest value, swells with the star and is gone by frame 3.
  em({
    id: 'core', phase: 'impact', lifetime: 0.08, size: 0.32,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1], [0.8, p[3], 1]]),
    sizeOverLifetime: [[0, 0.75], [0.5, 1.15], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 6 },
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
    { name: 'impact', start: 0, end: 0.06 },
    { name: 'dissipation', start: 0.06, end: 0.45 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads } },
  emitters: BASE,
  feel: { hitstop: { seconds: 0.03 } },
});
