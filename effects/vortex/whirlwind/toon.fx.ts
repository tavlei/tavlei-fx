// vortex/whirlwind, toon (fire, wind): a spinning funnel that holds its place. Intro: the funnel twists up past full
// size and settles; loop: a funnel (narrow at the ground, wide at the top) of three hard-clipped noise bands that scroll
// around and up it (dark outer shell, saturated band, pale streaks; both faces drawn, so the back of the funnel turns
// the other way and the spin reads), a dark lobed dust skirt at its foot, flat rings sweeping up it and debris stars
// drifting up around it; outro: the funnel shrinks into its axis and lets off a few puffs. The scroll moves the noise a
// whole tile per loop cycle, so the loop has no seam. Numbers are art, tuned by eye on the factory renders; none is a
// target.
// Full-alpha base: a mesh samples its texture over the whole uv square, so the base is one 1/8 x 1/8 cell from the
// middle of `disc` (a textureSheet frame held still), which lies fully inside the disc; the noise node and dissolve cut
// the bands.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.3;
const PERIOD = 2;
const LOOP_END = INTRO + PERIOD;
const END = LOOP_END + 0.5;
/** Noise scroll per second (uv): x * PERIOD and y * PERIOD are whole numbers, so the bands repeat every loop cycle. */
const SPIN: [number, number] = [1 / PERIOD, 1 / PERIOD];

/** Hard bands: scrolling noise (a whole-number scale, so it tiles around the funnel), cut at `thr` with no soft edge. */
const band = (thr: number, seed: number, speed = 1, scale = 4): MaterialStack => ({
  nodes: [
    { node: 'noise', scale, scroll: [SPIN[0] * speed, SPIN[1]], octaves: 1, seed },
    { node: 'dissolve', from: thr, to: thr, edge: 0, edgeColor: '#000000' },
  ],
});
const materials: Record<string, MaterialStack> = {
  shell: band(0.4, 3, 1, 3),
  mid: band(0.52, 7, 2),
  streak: band(0.66, 11, 2, 5),
};

const look = (p: Palette): Record<string, Gradient> => ({
  skirt: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
  shell_up: bandsAt([[0, p[1], 1]]),
  shell_down: bandsAt([[0, p[1], 1]]),
  mid_up: bandsAt([[0, p[2], 1]]),
  mid_down: bandsAt([[0, p[2], 1]]),
  streak_up: bandsAt([[0, p[3], 1]]),
  streak_down: bandsAt([[0, p[3], 1]]),
  rings: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  debris: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  puffs: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]),
  twist_up: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  twist_down: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  sink_up: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  sink_down: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.wind!;

/** The funnel is two cone meshes meeting at the anchor (y = 0 local): an upper cone widening up, and a lower one,
 * flipped, narrowing down to the ground. Radii (m) at the joint, the top and the foot. */
const JOINT = 0.5;
const upper = { procedural: 'cone' as const, radiusBottom: JOINT, radiusTop: 1, height: 1.35, segments: 40 };
const lower = { procedural: 'cone' as const, radiusBottom: JOINT, radiusTop: 0.16, height: 1.05, segments: 40 };
/** A full-alpha base cell (frame 27 of 8 x 8 over `disc`), held for the particle's life. */
const solid = { cols: 8, rows: 8, mode: 'fps' as const, fps: 0.001, startFrame: 27 };
/** Funnel layers: one particle per loop cycle (plus a few frames of overlap), size 1 so mesh metres are kept. */
const cycle = {
  anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, loop: true, rate: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0, lifetime: PERIOD + 0.05, size: 1,
};
const still: [number, number][] = [[0, 1], [1, 1]];
const funnel = (id: string, material: string, scale: number, down: boolean): Omit<Emitter, 'colorOverLifetime'> => ({
  id, phase: 'loop', ...cycle, size: scale, sizeOverLifetime: still, textureSheet: solid,
  ...(down ? { rotation3d: [180, 0, 0] as [number, number, number] } : {}),
  render: { mode: 'mesh', mesh: down ? lower : upper, texture: 'disc', blend: 'alpha', intensity: 1, material, cull: 'none' },
});

// Draw order (one order, emitter order): dust skirt, funnel shell, middle band, streaks, rings, debris on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Dust skirt at the foot: dark lobed puffs pushed out along the ground and shrinking out.
    id: 'skirt', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 10, bursts: [{ time: 0, count: 4 }],
    maxParticles: 10, lifetime: [0.6, 0.7], speed: [0.6, 1], size: [0.4, 0.5], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.2 }, velocity: [0, -1.2, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.7, 1.05], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  funnel('shell_up', 'shell', 1.06, false),
  funnel('shell_down', 'shell', 1.06, true),
  funnel('mid_up', 'mid', 1, false),
  funnel('mid_down', 'mid', 1, true),
  funnel('streak_up', 'streak', 0.94, false),
  funnel('streak_down', 'streak', 0.94, true),
  {
    // Flat rings sweeping up the funnel, widening with it.
    id: 'rings', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 3 / PERIOD * 2, bursts: [],
    maxParticles: 4, lifetime: 0.6, speed: 0, size: 0.5, shape: { type: 'point' }, velocity: [0, 3.2, 0],
    sizeOverLifetime: [[0, 0.6], [0.5, 2.6], [1, 4]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Debris stars (embers, leaves by tint) drifting up around the funnel.
    id: 'debris', phase: 'loop', anchor: 'source', space: 'local', loop: true, rate: 8, bursts: [], maxParticles: 8,
    lifetime: [0.6, 0.8], speed: [0.3, 0.6], size: [0.12, 0.16], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.9 }, velocity: [0, 1.4, 0],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // Intro: the funnel twists up out of the ground past full size and settles into the loop funnel.
  ...(['twist_up', 'twist_down'] as const).map((id) => ({
    ...funnel(id, 'mid', 1, id === 'twist_down'), phase: 'intro' as const, loop: false, maxParticles: 1, lifetime: INTRO + 0.03,
    sizeOverLifetime: [[0, 0.1], [0.6, 1.12], [0.85, 0.97], [1, 1]] as [number, number][],
  })),
  // Outro: the funnel shrinks into its axis.
  ...(['sink_up', 'sink_down'] as const).map((id) => ({
    ...funnel(id, 'shell', 1.06, id === 'sink_down'), phase: 'outro' as const, loop: false, maxParticles: 1, lifetime: 0.3,
    sizeOverLifetime: [[0, 1], [0.3, 0.85], [1, 0]] as [number, number][],
  })),
  {
    // Outro: a few dark puffs where the funnel was.
    id: 'puffs', phase: 'outro', anchor: 'source', space: 'local', loop: false, rate: 0, bursts: [{ time: 0.05, count: 5 }],
    maxParticles: 6, lifetime: [0.4, 0.45], speed: [0.4, 0.8], size: [0.42, 0.52], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 0.5, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'vortex/whirlwind',
  style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  materials,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
