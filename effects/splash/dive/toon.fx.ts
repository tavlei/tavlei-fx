// splash/dive, toon (water; basic): a body dives into water, seen from slightly above. Anticipation: a dimple ring
// tightens on the surface while a dark teardrop streak plunges into it. Impact: a small star flash and a flat ring snapping out;
// a tall narrow column (a Worthington jet) shoots up from the hole, a stack of round lobes with a white core band inside
// a light blue body and a dark blue outline shell; a pinched tip drop rides above it. Linger: the column falls back into
// itself (every lobe peaks and lands together, so it squashes down as one shape) and turns a band darker; a second ring
// spreads, round foam lobes sit on the hole and hollow bubbles pop around it. Dissipation: the tip drop lands last, the outer ring steps a band darker, pulls in and thins out,
// the foam shrinks away in steps, the centre lobe last. Alpha-blended flat bands throughout; no additive layers.
// Lobes of one column step share one motion, so the outline shell stays concentric; foam, flash and the diver are placed
// by unseen carriers (spec/src/bands.ts `carry`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml water ramp, dark to light. */
const p: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.2 },
  { name: 'impact', start: 0.2, end: 0.36 },
  { name: 'linger', start: 0.36, end: 1.0 },
  { name: 'dissipation', start: 1.0, end: 1.4 },
];
const CL = 0.034; // carrier life: two steps

const once = { anchor: 'target' as const, loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'world' as const };
type SubOpts = Omit<Emitter, 'sub' | 'anchor' | 'loop' | 'rate' | 'colorOverLifetime' | 'bursts' | 'shape' | 'space' | 'speed'> & Partial<Emitter>;
const sub = (o: SubOpts): Emitter => ({ sub: true, ...once, bursts: [{ time: 0, count: 1 }], colorOverLifetime: [], ...o });
const bb = (texture: 'disc' | 'star' | 'ring_hard', order: number): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, order });
const flat = (order: number): Emitter['render'] => ({ mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order });

/** An unseen carrier born at `time` of `phase` that reaches `to` and fires `subs` there. */
const carrier = (id: string, phase: PhaseName, time: number, to: Vec3, subs: string[]): Emitter => ({
  id, phase, ...once, maxParticles: 1, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry(to, CL),
  colorOverLifetime: [], subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bb('disc', 0),
});

// ---- Diver: a dark teardrop falls from DIVE_H into the hole, landing on the impact start.
const DIVE_H = 1.9;
const DIVE_T = PHASES[0]!.end - CL; // fall time after its carrier fires
const DIVE_V: Vec3 = [0, -DIVE_H / DIVE_T, 0];

// ---- Column: [peak height, size]. Each lobe rises from the hole and lands back on it in 2 * RISE (the tip drop a
// little later), so the column grows and collapses as one stretched shape.
const RISE = 0.3;
const LOBES: [number, number][] = [
  [0.1, 0.6], [0.26, 0.52], [0.42, 0.46], [0.58, 0.41], [0.74, 0.37], [0.9, 0.34], [1.05, 0.31], [1.2, 0.29], [1.34, 0.27],
  [1.47, 0.25],
];
const TIP: [number, number] = [1.82, 0.24];
const TIP_RISE = 0.34;
const LOBE_SIZE: [number, number][] = [[0, 0.35], [0.1, 1.15], [0.2, 1], [0.55, 0.95], [0.85, 0.55], [1, 0.2]];
const CORE = (s: number) => s * 0.55 + 0.03;
const SHELL = 0.09;
const lobe = (id: string, [h]: [number, number], rise: number, order: number, size: number, delay: number): Emitter => {
  const v = (2 * h) / rise;
  return {
    id, phase: 'impact', ...once, maxParticles: 1, lifetime: 2 * rise, size, bursts: [{ time: delay, count: 1 }],
    velocity: [0, v, 0], gravity: v / rise, colorOverLifetime: [], sizeOverLifetime: LOBE_SIZE, render: bb('disc', order),
  };
};
const COLUMN_DELAY = 0.045;

// ---- Foam: [x, y, delay after impact start, size] lobes on the hole.
const FOAM: [number, number, number, number][] = [
  [0, 0.08, 0.04, 0.48], [-0.3, 0.05, 0.06, 0.36], [0.3, 0.06, 0.07, 0.37], [-0.16, 0.2, 0.09, 0.3], [0.17, 0.21, 0.1, 0.29],
  [-0.5, 0.02, 0.08, 0.24], [0.5, 0.03, 0.09, 0.23],
];

const G: Record<string, Gradient> = {
  carrier: hidden,
  diver_back: bandsAt([[0, p[0], 1]]),
  diver: bandsAt([[0, p[2], 1]]),
  lobe_back: bandsAt([[0, p[1], 1]]),
  lobe: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]),
  lobe_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.75, p[3], 0]]),
  tip_back: bandsAt([[0, p[1], 1]]),
  tip: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  dimple_back: bandsAt([[0, p[1], 1]]),
  dimple: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  ring_back: bandsAt([[0, p[1], 1]]),
  ring: bandsAt([[0, p[3], 1], [0.25, p[2], 1]]),
  ring2: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  foam_back: bandsAt([[0, p[1], 1]]),
  foam_shade: bandsAt([[0, p[2], 1], [0.7, p[1], 1]]),
  foam: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
  bubble: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
  flash_back: bandsAt([[0, p[2], 1]]),
  flash: bandsAt([[0, p[4], 1]]),
};

/** Pops in, then shrinks out in hard steps. */
const FOAM_SIZE: [number, number][] = [
  [0, 0.2], [0.08, 1.15], [0.16, 1], [0.62, 0.9], [0.63, 0.72], [0.76, 0.72], [0.77, 0.55], [0.88, 0.55], [0.89, 0.38], [1, 0.38],
];
/** Foam lobe lives: the centre lobe stays last, the side lobes shrink away before it. */
const FOAM_LIFE = [0.99, 0.95, 0.94, 0.9, 0.88, 0.8, 0.78];
const DIMPLE_SIZE: [number, number][] = [[0, 0.5], [0.15, 1.1], [0.3, 1], [1, 0.35]];
const RING2_SIZE: [number, number][] = [[0, 0.1], [0.3, 0.75], [0.62, 1], [0.78, 0.95], [1, 0.5]];
const RING_SIZE: [number, number][] = [[0, 0.15], [0.3, 0.85], [1, 1]];

const emitters: Emitter[] = [
  // Ground (order -1): rings on the surface, under everything. Anticipation: a dimple ring tightens on the entry point.
  {
    id: 'dimple_back', phase: 'anticipation', ...once, maxParticles: 1, lifetime: 0.2, size: 1.0, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: DIMPLE_SIZE, render: flat(-1),
  },
  {
    id: 'dimple', phase: 'anticipation', ...once, maxParticles: 1, lifetime: 0.2, size: 0.9, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: DIMPLE_SIZE, render: flat(-1),
  },
  {
    id: 'ring_back', phase: 'impact', ...once, maxParticles: 1, lifetime: 0.55, size: 1.75, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: RING_SIZE, render: flat(-1),
  },
  {
    id: 'ring', phase: 'impact', ...once, maxParticles: 1, lifetime: 0.55, size: 1.6, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: RING_SIZE, render: flat(-1),
  },
  {
    // Outer ripple: one thin ring, no shell; it steps a band darker, then pulls in and thins out before it goes.
    id: 'ring2', phase: 'impact', ...once, maxParticles: 1, lifetime: 0.78, size: 1.85, bursts: [{ time: 0.14, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: RING2_SIZE, render: flat(-1),
  },
  // Back shells (order 0): diver, column lobes, tip drop and foam.
  sub({ id: 'diver_back', maxParticles: 1, lifetime: DIVE_T, size: 0.34, velocity: DIVE_V, render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1, order: 0 } }),
  ...LOBES.map((l, k) => lobe(`lobe_back_${k}`, l, RISE, 0, l[1] + SHELL, COLUMN_DELAY)),
  lobe('tip_back', TIP, TIP_RISE, 0, TIP[1] + SHELL, COLUMN_DELAY),
  ...FOAM.map(([, , , s], i) => sub({ id: `foam_back_${i}`, maxParticles: 1, lifetime: FOAM_LIFE[i]!, size: s + 0.1, sizeOverLifetime: FOAM_SIZE, render: bb('disc', 0) })),
  // Bodies (order 1).
  sub({ id: 'diver', maxParticles: 1, lifetime: DIVE_T, size: 0.24, velocity: DIVE_V, render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } }),
  ...FOAM.map(([, , , s], i) => sub({ id: `foam_shade_${i}`, maxParticles: 1, lifetime: FOAM_LIFE[i]!, size: s, sizeOverLifetime: FOAM_SIZE, render: bb('disc', 1) })),
  ...LOBES.map((l, k) => lobe(`lobe_${k}`, l, RISE, 1, l[1], COLUMN_DELAY)),
  lobe('tip', TIP, TIP_RISE, 1, TIP[1], COLUMN_DELAY),
  // Top (order 2): column core band, foam tops and bubbles.
  ...LOBES.map((l, k) => lobe(`lobe_core_${k}`, l, RISE, 2, CORE(l[1]), COLUMN_DELAY)),
  ...FOAM.map(([, , , s], i) => sub({ id: `foam_${i}`, maxParticles: 1, lifetime: FOAM_LIFE[i]!, size: s * 0.66, sizeOverLifetime: FOAM_SIZE, render: bb('disc', 2) })),
  {
    id: 'bubble', phase: 'linger', ...once, maxParticles: 16, lifetime: [0.3, 0.42], size: [0.15, 0.2], velocity: [0, 0.6, 0],
    bursts: [{ time: 0.02, count: 2 }, { time: 0.14, count: 2 }, { time: 0.28, count: 2 }, { time: 0.42, count: 2 }],
    shape: { type: 'circle', radius: 0.35 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.18, 1.2], [0.3, 1], [0.85, 1], [1, 1.25]], render: bb('ring_hard', 2),
  },
  // Flash (order 2, last): the brightest moment, one or two frames.
  sub({ id: 'flash_back', maxParticles: 1, lifetime: 0.12, size: 1.3, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.25]], render: bb('star', 2) }),
  sub({ id: 'flash', maxParticles: 1, lifetime: 0.12, size: 1.0, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.25]], render: bb('star', 2) }),
  // Carriers.
  carrier('diver_carrier', 'anticipation', 0, [0, DIVE_H, 0], ['diver_back', 'diver']),
  carrier('flash_carrier', 'impact', 0, [0, 0.16, 0], ['flash_back', 'flash']),
  ...FOAM.map(([x, y, t], i) => carrier(`foam_carrier_${i}`, 'impact', t, [x, y, 0], [`foam_back_${i}`, `foam_shade_${i}`, `foam_${i}`])),
];

const baseId = (id: string) => (/_carrier(_\d+)?$/.test(id) ? 'carrier' : id.replace(/_\d+$/, ''));

export default defineEffect({
  id: 'splash/dive',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.4,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'water',
  elements: { water: { gradients: Object.fromEntries(emitters.map((e) => [e.id, G[baseId(e.id)]!])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: G[baseId(e.id)]! })),
});
