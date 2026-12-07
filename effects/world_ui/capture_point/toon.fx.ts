// world_ui/capture_point, toon (neutral; idle): a flat capture ring on the ground that fills with colour as the point
// is taken. A dark track ring (outline shell + thin pale line) lies round the point; eight tapered arc segments (dark
// outline shell, muted body) light up one after another round the ring, each with a small scale pop. When the last one
// is in, the whole ring snaps out past its size with a pale flash, a thin ring runs out and a few clean sparks jump up;
// then the fill fades out in steps and the loop starts again. Seamless: every piece lives exactly one period and is
// reborn in the same state (the fill is empty on the first and last frame). Idle tier: small and muted. Elevated rig
// view (it lies flat). Numbers are art, tuned by eye on the renders; none is a target.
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

/** Loop period (s). */
const P = 2.4;
const N = 8;
/** Segment i lights at LIT0 + i * STEP (fraction of the period); the last is in at DONE. */
const LIT0 = 0.08, STEP = 0.075;
const DONE = LIT0 + (N - 1) * STEP;
/** The snap (whole ring pops, pale flash) is a hair after the last segment; the fill then holds, fades in steps. */
const T_SNAP = DONE + 0.03;
const FLASH_OFF = T_SNAP + 0.07;
const FADE = [0.8, 0.85, 0.9] as const;

const c = { ink: SLATE[1], body: SLATE[2], hi: SLATE[3], core: SLATE[4], shade: '#1a1f2a' };
/** Captured fill: a clearly lighter, saturated light blue, two value steps above the dark empty track. */
const FILL = '#8fd3ff';

const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>) => ({
  mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});

/** Ring radius (m). */
const R = 0.95;

/** Whole-ring snap on completion: same value at 0 and 1. */
const SNAP: Curve = [[0, 1], [DONE, 1], [T_SNAP, 0.93], [T_SNAP + 0.03, 1.12], [T_SNAP + 0.09, 0.98], [T_SNAP + 0.14, 1], [1, 1]];
/** A segment pops (small overshoot) as it lights, takes the ring snap, then contracts toward the point in steps. */
const segSize = (t: number): Curve => [
  [0, 1], [t - 0.001, 0.8], [t + 0.02, 1], [T_SNAP, 1], [T_SNAP + 0.001, 0.97], [T_SNAP + 0.04, 1],
  [FADE[0], 1], [FADE[1], 0.7], [FADE[2], 0.4], [0.945, 0], [1, 0],
];

const persist = (id: string, size: Curve | undefined, extra: Partial<Emitter> & Pick<Emitter, 'render'>): Emitter => ({
  anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, rate: 0, size: 1,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', textureSheet: FLAT,
  colorOverLifetime: [], ...(size ? { sizeOverLifetime: size } : {}), ...extra, id,
});

const flash = (base: string, hot: string, a = 1): [number, string, number][] =>
  [[T_SNAP - 0.001, hot, a], [FLASH_OFF, base, a]];

const emitters: Emitter[] = [];
const colours: Record<string, Gradient> = {};
const add = (e: Emitter, g: Gradient) => { emitters.push(e); colours[e.id] = g; };

// Back to front: dark track (the segments' outline shell), track body, segment bodies, thin inner line.
add(persist('track_ink', SNAP, { render: meshRender({ procedural: 'ring', inner: R * 0.8, outer: R * 1.2, segments: 64 }) }),
  bandsAt([[0, c.ink, 0.95]]));
add(persist('track', SNAP, { render: meshRender({ procedural: 'ring', inner: R * 0.88, outer: R * 1.12, segments: 64 }) }),
  bandsAt([[0, c.shade, 0.9]]));
const seg = (i: number) => {
  const t = LIT0 + i * STEP;
  const turn = i * (360 / N);
  const arcAt = (radius: number, width: number, deg: number) => ({
    rotation3d: [0, turn, 0] as [number, number, number],
    render: meshRender({ procedural: 'crescent', radius, width, arc: deg, segments: 12 }),
  });
  return { t, arcAt };
};
for (let i = 0; i < N; i++) {
  const { t, arcAt } = seg(i);
  const hot = bandsAt([[0, FILL, 0], [t, FILL, 1], ...flash(FILL, c.core, 1)]);
  add(persist(`seg${i}`, segSize(t), arcAt(R * 1.12, R * 0.27, 40)), hot);
}
add(persist('inner', SNAP, { render: meshRender({ procedural: 'ring', inner: R * 0.72, outer: R * 0.78, segments: 64 }) }),
  bandsAt([[0, c.hi, 0.7], [T_SNAP - 0.001, c.core, 1], [FLASH_OFF, c.hi, 0.7]]));

// The completion: a ring runs out from the track and a few clean sparks jump up off it.
const AT = T_SNAP * P;
add({
  id: 'ripple', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.5, speed: 0, size: 1, rate: 0,
  bursts: [{ time: AT, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  sizeOverLifetime: [[0, 1], [0.35, 1.3], [1, 1.55]], textureSheet: FLAT,
  render: meshRender({ procedural: 'ring', inner: R * 1.12, outer: R * 1.22, segments: 64 }),
}, bandsAt([[0, c.core, 1], [0.3, c.hi, 0.85], [0.6, c.body, 0.5]]));
add({
  id: 'sparks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.45, 0.55], speed: 0,
  size: [0.09, 0.12], rate: 0, bursts: [{ time: AT, count: 10 }], shape: { type: 'circle', radius: R * 1.12 },
  space: 'local', velocity: [0, 1.9, 0], gravity: 3, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.6, 0.9], [1, 0]],
  render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
}, bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.body, 0.7]]));

export default defineEffect({
  id: 'world_ui/capture_point',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: colours } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: colours[e.id]! })),
  rigView: 'elevated',
});
