// world_ui/selection_ring, toon (holy, neutral; idle): a flat target reticle lying on the ground around the selected
// unit. Four tapered bracket arcs (dark outline shell, muted body) around a thin pale inner line, with four small
// inward pointing ticks outside the gaps. Once per loop the reticle pinches in (anticipation), snaps
// out past its size with a pale flash (the peak) and settles; on the snap a thin ring runs out and fades in bands and a
// few short rays (holy) / clean sparks (neutral) jump up off the arcs; then a pale ring slowly draws in toward the
// unit and fades. Idle tier: small and muted. The loop is seamless: every piece lives exactly one period and is reborn in the same state, and
// the snap's ring and rays die before the period ends. Elevated rig view (it lies flat). Numbers are art, tuned by eye
// on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml holy ramp, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral as a cool slate ramp (not pure grey): dark slate outline, mid body, near-white core. */
const SLATE: Palette = ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'];

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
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

/** Loop period (s): one pinch-and-snap per period. */
const P = 1.6;
/** Frame k (1..12) of the rig sheet as a fraction of the period (frameTime = duration * (i + 0.5) / 12). */
const F = (k: number) => (k - 0.5) / 12;
/** The snap peaks on frame 4, the pinch is on frame 3. */
const T_SNAP = F(4);

/** Reticle scale over one period: still, pinches in, snaps out past its size, settles. Same value at 0 and 1. */
const SNAP: Curve = [[0, 1], [F(2), 1], [F(3), 0.88], [F(3.6), 0.9], [T_SNAP, 1.14], [F(5), 0.97], [F(6), 1], [1, 1]];
/** Colour windows: the pale flash spans the snap frame only. */
const FLASH_ON = F(3.7);
const FLASH_OFF = F(4.6);

/** Element colour roles. */
const roles = (p: Palette, holy: boolean) => ({
  ink: holy ? mute(p[1], 0.35) : p[1],
  body: holy ? mute(p[2], 0.35) : p[2],
  hi: holy ? mute(p[3], 0.25) : p[3],
  core: p[4],
});
type Roles = ReturnType<typeof roles>;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** Ring radius (m) of the reticle. */
const R = 0.92;

const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>) => ({
  mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** Tapered arc lying flat (XZ), centred at `turn` degrees. */
const arc = (radius: number, width: number, deg: number, turn: number) => ({
  textureSheet: FLAT, rotation3d: [0, turn, 0] as [number, number, number],
  render: meshRender({ procedural: 'crescent', radius, width, arc: deg, segments: 28 }),
});
/** Tick: a four-segment crescent is a small arrowhead whose point faces the centre. */
const tick = (radius: number, length: number, deg: number, turn: number) => ({
  textureSheet: FLAT, rotation3d: [0, turn, 0] as [number, number, number],
  render: meshRender({ procedural: 'crescent', radius, width: length, arc: deg, segments: 4 }),
});

type Piece = { id: string; colour: (c: Roles) => Gradient; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'> };
/** One persistent piece: one particle per period, reborn in the same state (seamless). */
const persist = (d: Piece): Emitter => ({
  anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', sizeOverLifetime: SNAP,
  colorOverLifetime: [], ...d.em, id: d.id,
});
/** Body colour with the pale flash on the snap frame. */
const flashing = (base: string, flash: string, a = 1): Gradient =>
  bandsAt([[0, base, a], [FLASH_ON, flash, a], [FLASH_OFF, base, a]]);

const TURNS = [0, 90, 180, 270];
// Back to front: arc outline shells, arc bodies, the thin pale inner line, ticks.
const PIECES: Piece[] = [
  ...TURNS.map((t, i): Piece => ({ id: `arc_ink${i}`, colour: (c) => bandsAt([[0, c.ink, 1]]), em: { size: 1, ...arc(R * 1.08, R * 0.27, 74, t) } })),
  ...TURNS.map((t, i): Piece => ({ id: `arc${i}`, colour: (c) => flashing(c.body, c.hi), em: { size: 1, ...arc(R * 1.045, R * 0.19, 68, t) } })),
  {
    // Thin line just inside the arcs (flashes near-white on the snap): the band that ties the brackets into one reticle.
    id: 'inner', colour: (c) => flashing(c.body, c.core),
    em: { size: 1, textureSheet: FLAT, render: meshRender({ procedural: 'ring', inner: R * 0.79, outer: R * 0.855, segments: 64 }) },
  },
  ...TURNS.map((t, i): Piece => ({ id: `tick${i}`, colour: (c) => flashing(c.ink, c.body), em: { size: 1, ...tick(R * 1.46, R * 0.3, 12, t + 45) } })),
];

const SNAP_AT = T_SNAP * P - 0.02;
const extras: Emitter[] = [
  {
    // On the snap a ring runs out from the arcs and fades in bands over three frames.
    id: 'ripple', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.42, speed: 0, size: 1, rate: 0,
    bursts: [{ time: SNAP_AT, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.35, 1.25], [1, 1.45]], textureSheet: FLAT,
    render: meshRender({ procedural: 'ring', inner: R * 0.98, outer: R * 1.06, segments: 64 }),
  },
  {
    // Residue: after the snap a second pale ring slowly draws in toward the unit and fades (the hold keeps moving).
    id: 'drawin', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.95, speed: 0, size: 1, rate: 0,
    bursts: [{ time: SNAP_AT + 0.1, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.98], [0.3, 0.86], [1, 0.55]], textureSheet: FLAT,
    render: meshRender({ procedural: 'ring', inner: R * 0.74, outer: R * 0.8, segments: 64 }),
  },
  {
    // Rays (holy) / clean sparks (neutral): short streaks jump up off the arcs on the snap.
    id: 'rays', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.4, 0.5], speed: 0,
    size: [0.08, 0.1], rate: 0, bursts: [{ time: SNAP_AT, count: 10 }], shape: { type: 'circle', radius: R * 1.02 },
    space: 'local', velocity: [0, 2.0, 0], gravity: 3, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette, holy: boolean): Record<string, Gradient> => {
  const c = roles(p, holy);
  return {
    ...Object.fromEntries(PIECES.map((d) => [d.id, d.colour(c)])),
    ripple: bandsAt([[0, c.core, 1], [0.3, c.hi, 0.9], [0.65, c.body, 0.55]]),
    drawin: bandsAt([[0, c.hi, 0.85], [0.35, c.body, 0.7], [0.7, c.body, 0.35]]),
    rays: bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.body, 0.7]]),
  };
};

const ELEMENTS = { holy: look(HOLY, true), neutral: look(SLATE, false) };
const emitters: Emitter[] = [...PIECES.map(persist), ...extras];

export default defineEffect({
  id: 'world_ui/selection_ring',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.holy[e.id]! })),
  rigView: 'elevated',
});
