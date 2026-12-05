// status/bleed, toon (blood): a bleeding unit. Proc (the bleed starts or is re-applied): a blood burst on the body, a
// lobed blob in three bands (dark rim, red body, pale heart) popping past full size under a six-ray flash, with fat
// drops sprayed out sideways that arc down. Loop: beads well up on the body, swell and shrink; red drips run off the
// body under gravity, stretched by speed, small flat splats pop up around a lobed puddle that slowly spreads under the
// unit. A banded red rim (dark outline band under a red band, no fill) marks the host; every 0.45 s a bleed tick pops
// the rim, bursts a small blob on the body and throws a few drops. Outro: the drips stop with a last few drops and the
// puddle fades out by alpha. Unlike status/burn there is no rising motion at all: everything falls. Elevated rig view,
// so the puddle and the splats read. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  blood: ['#1e0408', '#6e0a14', '#b8142a', '#f0506a', '#ffd0d6'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
/** Bleed ticks in the loop (s): a regular beat, the proc burst at 0 being the first; period 0.45 so the loop wraps clean. */
const TICKS = [0.45, 0.9, 1.35];
/** Body rim radius (m) around the rig point, and the tilt that faces the elevated rig camera (35 degrees up). */
const R = 0.48;
const FACE: [number, number, number] = [55, 0, 0];
/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const band = (inner: number, outer: number) =>
  ({ mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: R * inner, outer: R * outer, segments: 40 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const });
/** Loop shell layers: short particles back to back, so the rim holds steady and is gone within a frame of the outro. */
const shell = { phase: 'loop' as const, anchor: 'source' as const, loop: true, maxParticles: 3, lifetime: 0.108, speed: 0, size: 1, rate: 10, bursts: [], shape: { type: 'point' as const }, space: 'local' as const, rotation3d: [FACE[0], 0, 0] as [number, number, number], textureSheet: FLAT };
const steady = (color: string, a = 1): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];
const END = 2.4;
/** The rig plays a status at 1 m over the ground: the ground is this far below the anchor. */
const GROUND = 1;

const look = (p: Palette): Record<string, Gradient> => ({
  pool_rim: bandsAt([[0, p[1], 0.9]]),
  pool: bandsAt([[0, p[2], 0.85]]),
  pool_out_rim: bandsAt([[0, p[1], 0.9]]),
  pool_out: bandsAt([[0, p[2], 0.85], [0.4, p[2], 0.5], [0.75, p[2], 0.22]]),
  rim_out_back: steady(p[1]),
  rim_out: bandsAt([[0, p[2], 1], [0.4, p[2], 0.55], [0.75, p[2], 0.25]]),
  rim_back: steady(p[1]),
  rim: steady(p[2]),
  tick_rim: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  tick_rim_back: bandsAt([[0, p[1], 1]]),
  tick_back: bandsAt([[0, p[1], 1]]),
  tick: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
  tick_drops: bandsAt([[0, p[3], 1], [0.2, p[2], 1]]),
  splat: bandsAt([[0, p[2], 1], [0.4, p[1], 0.85], [0.75, p[1], 0.4]]),
  beads: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.75, p[1], 1]]),
  drips: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 1]]),
  last_drips: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  burst_rim: bandsAt([[0, p[1], 1]]),
  burst: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]),
  burst_heart: bandsAt([[0, p[4], 1], [0.7, p[3], 1]]),
  spray: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]]),
  flash_back: bandsAt([[0, p[1], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.blood!;

type Tex = 'disc' | 'puff' | 'flash';
const sprite = (texture: Tex, order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const capsule = { mode: 'stretched' as const, stretch: 0.05, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 };
/** A drop dies where it lands on the ground. */
const land = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 };
const pop: [number, number][] = [[0, 0.5], [0.15, 1.2], [0.4, 1], [1, 0.3]];

/** Flat layers on the ground: born at the anchor, carried down in one step, stopped by the ground plane. */
const toGround = { velocity: [0, -GROUND / 0.02, 0] as [number, number, number], collision: { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0 } };
/** A lobed flat puddle under the unit that slowly spreads over the loop. */
const pool = (id: string, size: number, rotation: number, order: number): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
  lifetime: LOOP_END + 0.02, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.15], [0.35, 0.8], [1, 1]], rotation, ...toGround,
  render: flat('puff', order),
});

// Draw order: the puddle (-3, -2) and splats (-1) on the ground under everything; the burst body (1) over its rim, its
// heart and the flash (2) on top; else emitter order.
const emitters: Emitter[] = [
  pool('pool_rim', 0.8, 20, -3),
  pool('pool', 0.64, 20, -2),
  {
    // Outro: the puddle fades out in alpha steps, keeping its hue, and shrinks a little.
    id: 'pool_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: END - LOOP_END, speed: 0, size: 0.64, rate: 0, bursts: [{ time: 0, count: 1 }], rotation: 20,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.7]], ...toGround,
    render: flat('puff', -2),
  },
  {
    // The puddle's dark edge goes first (opaque, shrinking under the fill), so only one translucent layer fades.
    id: 'pool_out_rim', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.25, speed: 0, size: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }], rotation: 20,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.8]], ...toGround,
    render: flat('puff', -3),
  },
  // Outro: the host rim lets go over two or three frames: the outline goes first, the red band fades in alpha steps.
  { ...shell, id: 'rim_out_back', phase: 'outro', loop: false, rate: 0, lifetime: 0.2, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], render: band(0.9, 1.06) },
  {
    ...shell, id: 'rim_out', phase: 'outro', loop: false, rate: 0, lifetime: 0.55, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 1.08]], render: band(0.93, 1.02),
  },
  // Host rim: a banded red ring around the body (dark outline band under a red band), facing the camera; no fill.
  { ...shell, id: 'rim_back', colorOverLifetime: [], render: band(0.9, 1.06) },
  { ...shell, id: 'rim', colorOverLifetime: [], render: band(0.93, 1.02) },
  // Ticks: on each beat the rim flashes and pops, a small blob bursts on the body and a few drops spray off.
  {
    ...shell, id: 'tick_rim_back', loop: false, rate: 0, lifetime: 0.22, bursts: TICKS.map((time) => ({ time, count: 1 })),
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.25, 1.14], [1, 1]], render: band(0.86, 1.1),
  },
  {
    ...shell, id: 'tick_rim', loop: false, rate: 0, lifetime: 0.22, bursts: TICKS.map((time) => ({ time, count: 1 })),
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.25, 1.14], [1, 1]], render: band(0.9, 1.04),
  },
  {
    id: 'tick_back', phase: 'loop', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.2, speed: 0, size: 0.46, rate: 0, bursts: TICKS.map((time) => ({ time, count: 1 })), rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: pop, render: sprite('puff', 1),
  },
  {
    id: 'tick', phase: 'loop', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.18, speed: 0, size: 0.36, rate: 0, bursts: TICKS.map((time) => ({ time, count: 1 })), rotation: -20,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: pop, render: sprite('puff', 2),
  },
  {
    id: 'tick_drops', phase: 'loop', anchor: 'source', loop: false, maxParticles: 12,
    lifetime: 0.9, speed: [1.1, 1.6], size: [0.09, 0.12], rate: 0, bursts: TICKS.map((time) => ({ time, count: 3 })),
    shape: { type: 'circle', radius: 0.12 }, space: 'world', velocity: [0, 0.8, 0], gravity: 9, colorOverLifetime: [],
    collision: land, sizeOverLifetime: [[0, 0.5], [0.08, 1.15], [0.3, 1], [1, 0.9]], render: capsule,
  },
  {
    // Splats: small flat discs popping up around the puddle as the drips land, spreading and fading.
    id: 'splat', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
    lifetime: [0.5, 0.6], speed: 0, size: [0.12, 0.18], rate: 6, bursts: [{ time: 0.3, count: 2 }],
    shape: { type: 'sphere', radius: 0.42 }, space: 'world', colorOverLifetime: [], ...toGround,
    sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.4, 1], [1, 0.7]],
    render: flat('disc', -1),
  },
  {
    // Beads: drops well up on the body, swell, then shrink as they run off.
    id: 'beads', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.5, 0.65], speed: 0, size: [0.11, 0.15], rate: 12, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.32 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.4, 1], [0.7, 1.1], [1, 0]],
    render: sprite('disc'),
  },
  {
    // Drips: run off the body and fall, stretched by speed into capsules; they die on the ground and splat.
    id: 'drips', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: 1.2, speed: 0, size: [0.1, 0.13], rate: 7, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.38 }, space: 'world', velocity: [0, -0.3, 0], gravity: 9, colorOverLifetime: [],
    collision: land,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.1], [0.3, 1], [1, 0.9]],
    render: capsule,
  },
  {
    // Outro: a last few drops fall and the bleeding stops.
    id: 'last_drips', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6,
    lifetime: 1.0, speed: 0, size: [0.08, 0.1], rate: 0, bursts: [{ time: 0, count: 2 }, { time: 0.15, count: 1 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, -0.3, 0], gravity: 9, colorOverLifetime: [],
    collision: land,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.1], [0.3, 1], [1, 0.9]],
    render: capsule,
  },
  // Proc: the blood burst. A lobed blob in three bands pops past full size; the heart collapses first.
  {
    id: 'burst_rim', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.28, speed: 0, size: 1.05, rate: 0, bursts: [{ time: 0, count: 1 }], rotation: 15,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: pop, render: sprite('puff'),
  },
  {
    id: 'burst', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.25, speed: 0, size: 0.78, rate: 0, bursts: [{ time: 0, count: 1 }], rotation: -10,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: pop, render: sprite('puff', 1),
  },
  {
    id: 'burst_heart', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.17, speed: 0, size: 0.46, rate: 0, bursts: [{ time: 0, count: 1 }], rotation: 40,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: pop, render: sprite('puff', 2),
  },
  {
    // Spray: fat drops thrown out sideways, arcing down to the ground.
    id: 'spray', phase: 'proc', anchor: 'source', loop: false, maxParticles: 14,
    lifetime: 1.1, speed: [1.5, 2.3], size: [0.12, 0.17], rate: 0, bursts: [{ time: 0.02, count: 10 }],
    shape: { type: 'circle', radius: 0.15 }, space: 'world', velocity: [0, 1.2, 0], gravity: 9, colorOverLifetime: [],
    collision: land,
    sizeOverLifetime: [[0, 0.5], [0.06, 1.15], [0.3, 1], [1, 0.9]],
    render: capsule,
  },
  {
    // Flash outline: the same six rays a little bigger in the dark band, so the flash reads on a light background.
    id: 'flash_back', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.14, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }], rotation: 8,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.4]], render: sprite('flash', 1),
  },
  {
    // Flash: a six-ray burst for one or two frames, the brightest moment.
    id: 'flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.14, speed: 0, size: 1.15, rate: 0, bursts: [{ time: 0, count: 1 }], rotation: 8,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1.15], [1, 0.4]], render: sprite('flash', 2),
  },
];

export default defineEffect({
  id: 'status/bleed',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'blood',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
