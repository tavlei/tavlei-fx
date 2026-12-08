// world_ui/cooldown_ring, toon (neutral; idle): a flat cooldown gauge lying on the ground around a unit. A dark
// track ring holds a dim groove and a thin inner line; eight chunky segments fill it one per frame, each popping in
// past its size as the near-white head of the fill, then settling to the slate body. When the
// ring is full it flashes near-white and pops (the "ready" beat) while a pale-cyan ring runs out and clean sparks jump
// up off the gauge; then the segments step down and drop out in two staggered waves, leaving the empty track for the
// next charge. Idle tier: small, muted slate with one pale-cyan accent. Seamless loop: every segment, the ring and the
// sparks die before the period ends; the track lives exactly one period. Elevated rig view (it lies flat). Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Neutral as a cool slate ramp (not pure grey): dark slate outline, mid body, near-white core. */
const SLATE: Palette = ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s) and the rig's frame length: frame k (1..12) is sampled at T(k). */
const P = 2.4;
const FD = P / 12;
/** Time (s) of frame position `u` (frame k at u = k; fractions are between frames). */
const T = (u: number) => (u - 0.5) * FD;

const c = {
  ink: SLATE[0],
  dim: SLATE[1],
  body: SLATE[2],
  hi: SLATE[3],
  core: SLATE[4],
  /** The one hue accent: a pale, low-saturation cyan on the ready ring and sparks. */
  accent: '#a6dcec',
  accentDeep: '#5e94a8',
};

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>, order = 0) => ({
  mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  ...(order ? { order } : {}),
});

/** Gauge radius (m). */
const R = 1.2;
const N = 8;
const STEP_DEG = 360 / N;

/** A one-shot-per-period loop emitter living frame positions [u0, u1]; curves are given in frame positions. */
const span = (u0: number, u1: number) => {
  const t0 = T(u0), life = T(u1) - t0;
  const at = (u: number) => Math.min(1, Math.max(0, (T(u) - t0) / life));
  return {
    base: { phase: 'loop', loop: true, maxParticles: 2, lifetime: life, rate: 0, bursts: [{ time: t0, count: 1 }] } as const,
    curve: (pts: [number, number][]): Curve => pts.map(([u, v]) => [at(u), v]),
    bands: (stops: [number, string, number][]): Gradient => bandsAt(stops.map(([u, col, a]) => [at(u), col, a])),
  };
};

const look: Record<string, Gradient> = {};
const emitters: Emitter[] = [];
const add = (e: Emitter, g: Gradient) => {
  emitters.push(e);
  look[e.id] = g;
};
const still = { anchor: 'source' as const, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };

// Track: dark outline shell (outlines every segment on both backgrounds), the dim groove the segments fill, and a thin
// inner line. All live exactly one period and are reborn in the same state.
const persist = { phase: 'loop' as const, loop: true, maxParticles: 2, lifetime: P, rate: 0, bursts: [{ time: 0, count: 1 }] };
add({ ...still, ...persist, id: 'track', size: 1, textureSheet: FLAT, render: meshRender({ procedural: 'ring', inner: R * 0.76, outer: R * 1.1, segments: 72 }, -1) },
  bandsAt([[0, c.ink, 1]]));
add({ ...still, ...persist, id: 'groove', size: 1, textureSheet: FLAT, render: meshRender({ procedural: 'ring', inner: R * 0.83, outer: R * 1.02, segments: 72 }, -1) },
  bandsAt([[0, c.dim, 0.8]]));
{
  // The inner line flashes pale with the ready beat.
  const s = span(0.5, 12.5);
  add({ ...still, ...persist, id: 'inner', size: 1, textureSheet: FLAT, render: meshRender({ procedural: 'ring', inner: R * 0.63, outer: R * 0.69, segments: 72 }, -1) },
    s.bands([[0.5, c.dim, 1], [8.6, c.hi, 1], [9.6, c.dim, 1]]));
}

// Segments: segment i pops in on frame i + 1 (head of the fill, near-white, past its size), is pale the next frame,
// then slate body. All flash and pop on frame 9 (ready). Even segments step down (dim, smaller) on frame 10 and are
// gone on 11; odd ones shrink on 11 and are gone on 12.
for (let i = 0; i < N; i++) {
  const ub = i + 0.6;
  const ux = i % 2 === 0 ? 10 : 11;
  const ud = ux + 0.45;
  const s = span(ub, ud);
  // Four bands (engine limit): head, body, ready flash, then dim (even) or body (odd, which leaves a frame later).
  const stops: [number, string, number][] = [[ub, c.core, 1], [i + 1.5, c.body, 1], [8.6, c.core, 1], [9.5, ux === 10 ? c.dim : c.body, 1]];
  const size: [number, number][] = [[ub, 0.5], [i + 1, 1.3], [i + 1.5, 0.95], [i + 2, 1]];
  size.push([8.6, 1], [9, 1.14], [9.5, 0.98], [9.6, 1], [ux - 0.4, 1], [ux, 0.95], [ud, 0.93]);
  add({
    ...still, ...s.base, id: `seg${i}`, size: 1, textureSheet: FLAT, rotation3d: [0, i * STEP_DEG, 0],
    sizeOverLifetime: s.curve(size.filter((p, k, a) => k === 0 || p[0] > a[k - 1]![0])),
    render: meshRender({ procedural: 'crescent', radius: R * 1.04, width: R * 0.26, arc: STEP_DEG - 7, segments: 3 }),
  }, s.bands(stops));
}

{
  // Ready ring: runs out from the gauge on frame 9 and steps down in value and coverage over three frames.
  const s = span(8.6, 11.4);
  add({
    ...still, ...s.base, id: 'ripple', size: 1, textureSheet: FLAT,
    sizeOverLifetime: s.curve([[8.6, 1.1], [9, 1.24], [10, 1.33], [11, 1.4], [11.4, 1.42]]),
    render: meshRender({ procedural: 'ring', inner: R * 0.97, outer: R * 1.06, segments: 72 }),
  }, s.bands([[8.6, c.accent, 1], [9.6, c.accentDeep, 1], [10.6, c.dim, 1]]));
}

// Sparks: unseen seeds fly out to the eight segment centres (symmetric, so the turn sign does not matter) and each
// fires two short streaks that jump up off the gauge on the ready beat.
const SEED = 0.05;
for (let i = 0; i < N; i++) {
  const a = (i * STEP_DEG * Math.PI) / 180;
  add({
    ...still, id: `seed${i}`, phase: 'loop', loop: true, maxParticles: 2, lifetime: SEED, size: 0.001, rate: 0,
    bursts: [{ time: T(8.75) - SEED, count: 1 }], velocity: carry([Math.cos(a) * R * 0.95, 0.02, Math.sin(a) * R * 0.95], SEED),
    subEmitters: [{ trigger: 'death', emitter: 'sparks' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }, bandsAt([[0, c.core, 0]]));
}
add({
  id: 'sparks', sub: true, anchor: 'source', loop: false, maxParticles: 20, lifetime: [0.34, 0.38], speed: [0.6, 0.9],
  size: [0.14, 0.16], rate: 0, bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.05 }, space: 'local',
  velocity: [0, 2.3, 0], gravity: 3.5, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.6], [0.2, 1.15], [0.65, 0.9], [1, 0]],
  render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
}, bandsAt([[0, c.core, 1], [0.35, c.accent, 1], [0.7, c.accentDeep, 0.85]]));

export default defineEffect({
  id: 'world_ui/cooldown_ring',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: look } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: look[e.id]! })),
  rigView: 'elevated',
});
