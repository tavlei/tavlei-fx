// world_ui/waypoint, toon (holy, neutral; idle): "go here". A stack of three flat arrowheads hangs over the spot,
// pointing down at a small target ring on the ground; the arrowheads get smaller and darker upward. Once per loop the
// stack lifts (anticipation), a light runs down it (top, middle, bottom arrowhead flash in turn), and it taps down onto
// the spot (the peak): the target ring snaps wide with a pale flash, a ring ripples out along the ground and fades in
// bands, and short rays (holy) / clean sparks (neutral) rise off the ring; then everything settles and holds. Each
// arrowhead is three flat bands (dark outline shell, muted body, thin pale core sliver). Idle tier: small and muted.
// The loop is seamless: every piece lives one period and is reborn in the same state;
// the tap's ring and rays die before the period ends. Elevated rig view (the target lies flat, the arrows stand up).
// Numbers are art, tuned by eye on the renders; none is a target.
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

/** Loop period (s): one lift-and-tap per period. */
const P = 1.8;
/** Frame k (1..12) of the rig sheet as a fraction of the period (frameTime = duration * (i + 0.5) / 12). */
const F = (k: number) => (k - 0.5) / 12;
/** The tap lands on frame 5. */
const T_TAP = F(5);

/** Stack scale about the spot (so it also moves the arrowheads up and down): lifts, taps down past rest, settles,
 * then drifts up a little through the hold. */
const STACK: Curve = [[0, 1], [F(1), 1], [F(2), 1.07], [F(3), 1.06], [F(4), 1.0], [T_TAP, 0.92], [F(6), 1.02], [F(7), 1], [F(9.5), 1.025], [1, 1]];
/** Target ring scale: squeezes as the light runs down, snaps wide on the tap, settles. */
const TARGET: Curve = [[0, 1], [F(3), 1], [F(4.3), 0.86], [T_TAP, 1.24], [F(6), 0.96], [F(7), 1], [1, 1]];

const roles = (p: Palette, holy: boolean) => ({
  ink: holy ? mute(p[1], 0.35) : p[1],
  body: holy ? mute(p[2], 0.35) : p[2],
  hi: holy ? mute(p[3], 0.25) : p[3],
  core: p[4],
});
type Roles = ReturnType<typeof roles>;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies wholly inside the disc, so a mesh is one colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>) => ({
  mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** Arrowhead standing over the spot, pointing down at it: a four-segment crescent whose outer edge is `top` m above the
 * spot and whose point is `top - len` m above it, spanning `arc` degrees; turned upright (+X to +Y) to face the camera. */
const arrow = (top: number, len: number, arc: number) => ({
  textureSheet: FLAT, rotation3d: [90, 90, 0] as [number, number, number],
  render: meshRender({ procedural: 'crescent', radius: top, width: len, arc, segments: 4 }),
});
/** Flat ring around the spot. */
const ring = (inner: number, outer: number) => ({ textureSheet: FLAT, render: meshRender({ procedural: 'ring', inner, outer, segments: 48 }) });

type Piece = { id: string; colour: (c: Roles) => Gradient; curve: Curve; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'> };
/** One persistent piece: one particle per period, reborn in the same state (seamless). */
const persist = (d: Piece): Emitter => ({
  anchor: 'source', phase: 'loop', loop: true, maxParticles: 2, lifetime: P, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', sizeOverLifetime: d.curve,
  colorOverLifetime: [], ...d.em, id: d.id,
});
/** Colour `base` with a `flash` band from frame `a` to frame `b`. */
const flashing = (base: string, flash: string, a: number, b: number, alpha = 1): Gradient =>
  bandsAt([[0, base, alpha], [F(a), flash, alpha], [F(b), base, alpha]]);

/** Arrowheads bottom to top: outer edge height, length, arcs (outline, fill, shine), when the running light reaches it (frame). */
// Each arc is 2 * asin(width / (2 * radius)) in degrees. Store the angles directly
// so the mesh parameters are identical across runtimes.
const ARROWS = [
  { top: 0.8, len: 0.4, outline: 47.230349423666745, fill: 40.97463022944533, shine: 20.9513633927798, at: 4.6 }, // 0.56 m wide
  { top: 1.22, len: 0.33, outline: 25.436638593724958, fill: 20.777715630939227, shine: 10.607640116510366, at: 3.7 }, // 0.44 m wide
  { top: 1.58, len: 0.27, outline: 15.810865110253529, fill: 11.988698604441819, shine: 6.1021116577323316, at: 2.8 }, // 0.33 m wide
];
const PAD = 0.045;
/** Upper arrowheads are a step darker per level (the one nearest the spot holds the highest value). */
function dim(a: string, b: string, level: number): string {
  const h = (x: string, i: number) => parseInt(x.slice(1 + 2 * i, 3 + 2 * i), 16);
  const k = 0.3 * level;
  return '#' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, '0')).join('');
} // outline shell thickness (m)

// Back to front: target ring (outline, body), then each arrowhead's outline, body and core.
const PIECES: Piece[] = [
  { id: 'target_ink', curve: TARGET, colour: (c) => bandsAt([[0, c.ink, 1]]), em: { size: 1, ...ring(0.29, 0.51) } },
  { id: 'target', curve: TARGET, colour: (c) => flashing(c.body, c.core, 4.6, 5.6), em: { size: 1, ...ring(0.33, 0.47) } },
  ...ARROWS.flatMap((a, i): Piece[] => [
    {
      id: `arrow_ink${i}`, curve: STACK, colour: (c) => bandsAt([[0, c.ink, 1]]),
      em: { size: 1, ...arrow(a.top + PAD, a.len + 2.2 * PAD, a.outline) },
    },
    {
      id: `arrow${i}`, curve: STACK, colour: (c) => flashing(i === 0 ? c.body : dim(c.body, c.ink, i), c.hi, a.at, a.at + 0.9),
      em: { size: 1, ...arrow(a.top, a.len, a.fill) },
    },
    {
      id: `arrow_core${i}`, curve: STACK, colour: (c) => flashing(i === 0 ? c.hi : dim(c.hi, c.body, i), c.core, a.at, a.at + 0.9),
      em: { size: 1, ...arrow(a.top - 0.03, a.len * 0.42, a.shine) },
    },
  ]),
];

const TAP_AT = T_TAP * P - 0.02;
const extras: Emitter[] = [
  {
    // On the tap a ring runs out along the ground from the target and fades in bands over three frames.
    id: 'ripple', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.45, speed: 0, size: 1, rate: 0,
    bursts: [{ time: TAP_AT, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.35, 1.9], [1, 2.5]], ...ring(0.4, 0.47),
  },
  {
    // Rays (holy) / clean sparks (neutral): short streaks rise off the target on the tap, and a few more mid-hold.
    id: 'rays', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.4, 0.5], speed: 0,
    size: [0.09, 0.11], rate: 0, bursts: [{ time: TAP_AT, count: 7 }, { time: F(9) * P, count: 3 }],
    shape: { type: 'circle', radius: 0.4 }, space: 'local', velocity: [0, 1.9, 0], gravity: 2, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette, holy: boolean): Record<string, Gradient> => {
  const c = roles(p, holy);
  return {
    ...Object.fromEntries(PIECES.map((d) => [d.id, d.colour(c)])),
    ripple: bandsAt([[0, c.core, 1], [0.3, c.hi, 0.9], [0.65, c.body, 0.5]]),
    rays: bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.body, 0.7]]),
  };
};

const ELEMENTS = { holy: look(HOLY, true), neutral: look(SLATE, false) };
const emitters: Emitter[] = [...PIECES.map(persist), ...extras];

export default defineEffect({
  id: 'world_ui/waypoint',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.holy[e.id]! })),
  rigView: 'elevated',
});
