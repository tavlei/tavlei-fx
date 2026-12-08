// world_ui/cooldown_ring, toon (neutral; idle): a flat cooldown gauge lying on the ground around a unit. A dark
// track ring holds eight dark slots and a thin inner line; the slots fill one per frame, each popping in past its size
// as the near-white head of the fill, then settling to pale slate. When the ring is full it flashes near-white and
// pops on a dark shell (the "ready" beat) while a pale-cyan ring runs out and clean sparks jump up off the gauge; then
// the slots drain back to dark in a three-frame sweep, leaving the empty gauge for the next charge. Idle tier: small,
// muted slate with one pale-cyan accent. Seamless loop: track and slots live exactly one period and are reborn in the
// same state; the flash, ring and sparks die before the period ends. Elevated rig view (it lies flat). Numbers are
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
  /** Empty slot: a step above the track ink, well below the fill. */
  slot: '#3a4456',
  /** Filled slot: pale slate leaning a touch toward the cyan accent. */
  fill: '#a8bccb',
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

// Track: dark outline shell (outlines every slot on both backgrounds) and a thin inner line. Both live exactly one
// period and are reborn in the same state.
const persist = { phase: 'loop' as const, loop: true, maxParticles: 2, lifetime: P, rate: 0, bursts: [{ time: 0, count: 1 }] };
add({ ...still, ...persist, id: 'track', size: 1, textureSheet: FLAT, render: meshRender({ procedural: 'ring', inner: R * 0.76, outer: R * 1.1, segments: 72 }, -1) },
  bandsAt([[0, c.ink, 1]]));
add({ ...still, ...persist, id: 'inner', size: 1, textureSheet: FLAT, render: meshRender({ procedural: 'ring', inner: R * 0.63, outer: R * 0.69, segments: 72 }, -1) },
  bandsAt([[0, c.dim, 1]]));

// Segments: one particle per slot for the whole period, so an empty slot and a filled one have the same shape and
// every gap between them is the same dark notch. Slot i is empty (dark), pops in on frame i + 1 as the near-white head
// of the fill (a small pop past its size, kept inside the dark track so it stays outlined), settles to the pale fill colour, and drains back to empty in a sweep after the ready
// beat: slots 0-2 on frame 10, 3-5 on frame 11, 6-7 on frame 12 (so the last frame is the clean empty gauge).
const drainAt = (i: number) => (i < 3 ? 9.6 : i < 6 ? 10.6 : 11.6);
for (let i = 0; i < N; i++) {
  const ub = i + 0.6;
  const ud = drainAt(i);
  const s = span(0.5, 12.5);
  const stops: [number, string, number][] = [[0.5, c.slot, 1], [ub, c.core, 1], [i + 1.5, c.fill, 1], [ud, c.slot, 1]];
  const size: [number, number][] = [[0.5, 1], [ub, 1], [ub + 0.05, 0.8], [i + 1, 1.065], [i + 1.5, 0.97], [i + 2, 1],
    [ud, 1], [ud + 0.2, 0.92], [ud + 0.6, 1], [12.5, 1]];
  add({
    ...still, ...persist, id: `seg${i}`, size: 1, textureSheet: FLAT, rotation3d: [0, i * STEP_DEG, 0],
    sizeOverLifetime: s.curve(size.filter((p, k, a) => k === 0 || p[0] > a[k - 1]![0])),
    render: meshRender({ procedural: 'crescent', radius: R * 1.04, width: R * 0.25, arc: STEP_DEG - 5, segments: 3 }),
  }, s.bands(stops));
}

{
  // Ready flash, frame 9 only: the full gauge band goes near-white and pops past its size, on its own dark shell so it
  // keeps an outline on a light ground.
  const s = span(8.6, 9.55);
  const pop = s.curve([[8.6, 1.0], [9, 1.12], [9.55, 1.04]]);
  add({ ...still, ...s.base, id: 'flash_ink', size: 1, textureSheet: FLAT, sizeOverLifetime: pop,
    render: meshRender({ procedural: 'ring', inner: R * 0.76, outer: R * 1.11, segments: 72 }) }, bandsAt([[0, c.ink, 1]]));
  add({ ...still, ...s.base, id: 'flash', size: 1, textureSheet: FLAT, sizeOverLifetime: pop,
    render: meshRender({ procedural: 'ring', inner: R * 0.82, outer: R * 1.05, segments: 72 }) }, bandsAt([[0, c.core, 1]]));
}

{
  // Ready ring: runs out from the gauge on frame 9 and steps down in value and coverage over three frames.
  const s = span(8.6, 11.4);
  add({
    ...still, ...s.base, id: 'ripple', size: 1, textureSheet: FLAT,
    sizeOverLifetime: s.curve([[8.6, 1.2], [9, 1.33], [10, 1.4], [11, 1.45], [11.4, 1.46]]),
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
    bursts: [{ time: T(9.2) - SEED, count: 1 }], velocity: carry([Math.cos(a) * R * 0.95, 0.02, Math.sin(a) * R * 0.95], SEED),
    subEmitters: [{ trigger: 'death', emitter: 'sparks' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }, bandsAt([[0, c.core, 0]]));
}
add({
  id: 'sparks', sub: true, anchor: 'source', loop: false, maxParticles: 20, lifetime: [0.3, 0.33], speed: [0.6, 0.9],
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
