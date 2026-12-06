// projectile/needle, toon: a volley of four thin fast needles in a steady stagger thrown from `from` at `to` (damage intensity).
// Anticipation: a fan of outlined needles snaps out at the hand, points toward the target, with a glint on the hand.
// Travel: the needles leave one after another on almost parallel straight lines: each is a long pointed sliver (a
// stretched disc: dark outline band, saturated body, a short near-white core at its point), no trail; outlined
// four-point glints flash on them in turn as they fly. Impact (its own: no ring, no fireball): each needle thunks in
// with a small outlined glint and element bits (physical: sparks; ice: shards; poison: drips), stays stuck in the
// target as a short stub at its own tilt, and the last one sets off a small lobed pop with a lopsided splash of slivers. Linger: the stubs shrink away and a few
// flat puffs (physical dust, ice frost, poison gas) drift up. One look, recoloured per element.
// Light-background read: every shape is alpha with the ramp's darkest stop as its outline band; the only additive layer
// is a small glow at the hand. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { reachSteps, STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

// Timeline (seconds).
const ANTIC = 0.16;
const TRAVEL = 0.28;
const IMPACT_END = 0.62;
const DURATION = 1.0;
/** Rig throw (spec/render-rig.json from -> to): the needles fly world-space lines sized to it. */
const THROW = 2;
/** Flight time of each needle (s). */
const FLIGHT = 0.26;

/**
 * The needles: `dy` is where it lands off `to` (m, + above), `dx` how far past it (m: stuck deeper or shallower),
 * `at` the launch time into the travel phase (s, a steady 0.05 s stagger: one needle leaves the hand per
 * ~0.6 render frame, so hand + air always shows the four), `glint` the share of its flight where its
 * glint flashes, `tilt` the angle (degrees) its stub sticks out at once it is in, `life` how long the stub stays.
 */
const NEEDLES = [
  { dy: 0.36, dx: -0.14, at: 0, glint: 0.3, tilt: 22, life: 0.42 },
  { dy: -0.34, dx: 0.14, at: 0.05, glint: 0.55, tilt: -30, life: 0.3 },
  { dy: 0.22, dx: 0.02, at: 0.1, glint: 0.25, tilt: 38, life: 0.36 },
  { dy: -0.22, dx: -0.06, at: 0.15, glint: 0.45, tilt: -14, life: 0.26 },
] as const;
/** Anticipation fan, one per needle (same index): angles (degrees) of the loaded needles that snap out at the hand,
 * pointing at the target, each on its needle's side of the line, splayed wide so a fan needle never hides a flying
 * one; each stays full until its needle leaves, so the volley visibly moves from hand to air one by one. */
const FAN = [34, -30, 22, -18] as const;
/** The last needle's splash: direction (degrees, 180 = back toward the thrower) and length (m) of each short sliver;
 * lopsided on purpose (three back-up, one back-down, one forward-up), so the pop never reads as a symmetric badge. */
const SPLASH = [[148, 0.22], [172, 0.16], [126, 0.13], [205, 0.15], [64, 0.1]] as const;

/** Velocity that lands a needle `dy` off `to` after `life` s (death fires after reachSteps(life) steps). */
function lineOf(dy: number, life: number, dx = 0): [number, number, number] {
  const T = reachSteps(life) * STEP;
  return [(THROW + dx) / T, dy / T, 0];
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    glow: bandsAt([[0, p[2], 0.05], [0.7, p[2], 0.02]]),
    // Linger puffs: dust, frost or gas, flat and thinning; physical's are the dull brown band.
    puffs: el === 'physical'
      ? bandsAt([[0, p[1], 0.6], [0.45, p[1], 0.45], [0.8, p[1], 0.22]])
      : bandsAt([[0, p[3], 0.6], [0.45, p[2], 0.45], [0.8, p[2], 0.22]]),
    clink_back: bandsAt([[0, p[0], 1]]),
    clink: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    hand_back: bandsAt([[0, p[0], 1]]),
    hand: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    pop_back: bandsAt([[0, p[0], 1]]),
    pop: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
    fl_sparks: only(el, ['physical'], bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]])),
    fl_shards: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
    fl_drips: only(el, ['poison'], bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]])),
  };
  SPLASH.forEach((_, j) => {
    out[`splash_back_${j}`] = bandsAt([[0, p[0], 1]]);
    out[`splash_${j}`] = bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]);
  });
  NEEDLES.forEach((_, i) => {
    out[`needle_outline_${i}`] = bandsAt([[0, p[0], 1]]);
    out[`needle_${i}`] = bandsAt([[0, p[2], 1]]);
    out[`needle_hot_${i}`] = bandsAt([[0, p[4], 1]]);
    out[`glint_back_${i}`] = bandsAt([[0, p[0], 1]]);
    out[`glint_${i}`] = bandsAt([[0, p[4], 1]]);
    out[`stub_outline_${i}`] = bandsAt([[0, p[0], 1], [0.75, p[0], 0.6]]);
    out[`stub_${i}`] = bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[2], 0.6]]);
  });
  FAN.forEach((_, i) => {
    out[`fan_outline_${i}`] = bandsAt([[0, p[0], 1]]);
    out[`fan_${i}`] = bandsAt([[0, p[2], 1], [0.5, p[3], 1]]);
  });
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** One needle band: a world-space straight line from the hand at `to` (aimed, so +X points at it). */
function needleBand(i: number, id: string, extra: Partial<Emitter> & Pick<Emitter, 'size' | 'render'>): Emitter {
  const n = NEEDLES[i]!;
  return {
    id, phase: 'travel', anchor: 'source', aim: true, ...once(n.at), lifetime: FLIGHT,
    shape: { type: 'point' }, space: 'world', velocity: lineOf(n.dy, FLIGHT, n.dx), colorOverLifetime: [],
    ...extra,
  };
}
/** A needle band: a pointed sliver `len` m long and `w` m wide (a stretched disc; stretch from its speed). */
function sliver(i: number, id: string, w: number, len: number, extra: Partial<Emitter> = {}): Emitter {
  const v = lineOf(NEEDLES[i]!.dy, FLIGHT, NEEDLES[i]!.dx);
  const speed = Math.hypot(v[0], v[1]);
  return needleBand(i, id, {
    size: w, sizeOverLifetime: [[0, 0.6], [0.08, 1.1], [0.2, 1], [1, 1]],
    render: { mode: 'stretched', stretch: (len - w) / speed, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    ...extra,
  });
}
/** A glint riding a needle: an outlined four-point star that flashes for a few frames round `glint` of the flight. */
function glint(i: number, id: string, size: number): Emitter {
  const g = NEEDLES[i]!.glint;
  return needleBand(i, id, {
    size, rotation: 0,
    sizeOverLifetime: [[0, 0], [g - 0.01, 0], [g, 0.5], [g + 0.07, 1.2], [g + 0.2, 0.7], [g + 0.3, 0], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  });
}
/** Each needle's death: a stub stuck in the target, a small glint, element bits. */
const hitSubs = (i: number) => [`stub_outline_${i}`, `stub_${i}`, 'clink_back', 'clink', 'fl_sparks', 'fl_shards', 'fl_drips']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));
/** Sub emitter base (spawns at the dying needle's point). */
const sub = { sub: true, anchor: 'target' as const, loop: false, rate: 0, space: 'world' as const, colorOverLifetime: [] };

// Draw order: glow, puffs and stretched stubs and fan at order 0 (behind), the needles at order 1, the glints, clinks and
// the pop at order 2 (stars and flash bursts over everything).
const emitters: Emitter[] = [
  {
    id: 'glow', phase: 'anticipation', anchor: 'source', ...once(0), lifetime: 0.24, size: 0.8,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.6, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.8 },
  },
  {
    // Linger: a few flat puffs drifting up off the target.
    id: 'puffs', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.38, 0.46], speed: [0.2, 0.4], size: [0.26, 0.34], bursts: [{ time: 0.1, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.22 }, space: 'world', velocity: [-0.2, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // A stub stuck in the target per needle, each at its own tilt (scattered, not a ladder): still for a beat, then it
  // shrinks away, each at its own time.
  ...NEEDLES.flatMap((n, i): Emitter[] => {
    const t = (n.tilt * Math.PI) / 180;
    const base = { ...sub, maxParticles: 2, lifetime: n.life, speed: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' as const }, velocity: [0.05 * Math.cos(t), 0.05 * Math.sin(t), 0] as [number, number, number],
      sizeOverLifetime: [[0, 1.15], [0.1, 1], [0.65, 1], [1, 0.15]] as [number, number][] };
    const len = 0.36 + 0.05 * (i % 2);
    return [
      { id: `stub_outline_${i}`, ...base, size: 0.095, render: { mode: 'stretched', stretch: (len + 0.04 - 0.095) / 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } },
      { id: `stub_${i}`, ...base, size: 0.055, render: { mode: 'stretched', stretch: (len - 0.055) / 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } },
    ];
  }),
  // Anticipation: a fan of outlined needles snaps out at the hand, points toward the target; each goes as its needle flies.
  ...FAN.flatMap((a, i): Emitter[] => {
    const r = (a * Math.PI) / 180;
    const drift: [number, number, number] = [0.2 * Math.cos(r), 0.2 * Math.sin(r), 0];
    const t0 = 0.006 * i;
    const life = ANTIC + NEEDLES[i]!.at - t0 + 0.005;
    const base = { phase: 'anticipation' as const, anchor: 'source' as const, aim: true, ...once(t0),
      lifetime: life, shape: { type: 'point' as const }, space: 'world' as const, velocity: drift,
      colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.03 / life, 1.15], [0.06 / life, 1], [1, 1]] as [number, number][] };
    return [
      { id: `fan_outline_${i}`, ...base, size: 0.095, render: { mode: 'stretched', stretch: 3.2, texture: 'disc', blend: 'alpha', intensity: 1 } },
      { id: `fan_${i}`, ...base, size: 0.055, render: { mode: 'stretched', stretch: 2.9, texture: 'disc', blend: 'alpha', intensity: 1 } },
    ];
  }),
  // The needles (order 1): outline sliver, body sliver, short hot point at the front.
  ...NEEDLES.flatMap((_, i) => [
    sliver(i, `needle_outline_${i}`, 0.095, 0.98),
    sliver(i, `needle_${i}`, 0.055, 0.9),
    sliver(i, `needle_hot_${i}`, 0.024, 0.34, { subEmitters: hitSubs(i) }),
  ]),
  {
    // Flavour, physical: hot metal sparks kicked back off each hit, falling.
    id: 'fl_sparks', ...sub, maxParticles: 30, lifetime: [0.14, 0.22], speed: [2, 3.2], size: [0.045, 0.06],
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [-1.4, 0.9, 0], gravity: 9,
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, ice: frost shards chipped off each hit, tumbling down.
    id: 'fl_shards', ...sub, maxParticles: 30, lifetime: [0.2, 0.28], speed: [1.4, 2.2], size: [0.09, 0.12],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [-1, 1, 0], gravity: 7,
    rotation: [0, 360], sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Flavour, poison: drips flicked off each hit, falling.
    id: 'fl_drips', ...sub, maxParticles: 30, lifetime: [0.24, 0.32], speed: [0.6, 1.2], size: [0.08, 0.1],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [-0.4, 0.6, 0], gravity: 8,
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.7, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Glints on the needles in flight (order 2).
  ...NEEDLES.flatMap((_, i) => [glint(i, `glint_back_${i}`, 0.4), glint(i, `glint_${i}`, 0.3)]),
  {
    // The glint at the hand as the fan snaps out.
    id: 'hand_back', phase: 'anticipation', anchor: 'source', ...once(0.04), lifetime: 0.12, size: 0.5,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.35, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'hand', phase: 'anticipation', anchor: 'source', ...once(0.04), lifetime: 0.12, size: 0.38,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.35, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Each needle's thunk: a small outlined glint at the point, gone in ~3 frames.
    id: 'clink_back', ...sub, maxParticles: 8, lifetime: 0.09, speed: 0, size: 0.32, rotation: 45,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'clink', ...sub, maxParticles: 8, lifetime: 0.09, speed: 0, size: 0.24, rotation: 45,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
  // The last needle's pop: a small lobed puff-shaped burst (outlined, tilted off-axis so no lobe lines up with the
  // frame) with a lopsided splash of short slivers kicked back up and down the way the needles came; the element bits
  // come from that needle's own hit. Not a ring, not a cross: no symmetric rays.
  ...SPLASH.flatMap(([a, len], j): Emitter[] => (['splash_back', 'splash'] as const).map((kind): Emitter => {
    const r = (a * Math.PI) / 180;
    const w = kind === 'splash' ? 0.05 : 0.09;
    const l = kind === 'splash' ? len : len + 0.04;
    const v = 1.6 + 0.3 * j;
    return {
      id: `${kind}_${j}`, phase: 'impact', anchor: 'target', ...once(0.13), lifetime: 0.13, size: w,
      shape: { type: 'point' }, space: 'world', velocity: [v * Math.cos(r), v * Math.sin(r), 0], colorOverLifetime: [],
      sizeOverLifetime: [[0, 0.6], [0.25, 1.1], [0.6, 0.9], [1, 0]],
      render: { mode: 'stretched', stretch: (l - w) / v, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
    };
  })),
  {
    id: 'pop_back', phase: 'impact', anchor: 'target', ...once(0.13), lifetime: 0.11, size: 0.5, rotation: 17,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.3, 1.1], [0.65, 0.85], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'pop', phase: 'impact', anchor: 'target', ...once(0.13), lifetime: 0.11, size: 0.38, rotation: 17,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.3, 1.1], [0.65, 0.85], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
];

export default defineEffect({
  id: 'projectile/needle',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: ANTIC + TRAVEL },
    { name: 'impact', start: ANTIC + TRAVEL, end: IMPACT_END },
    { name: 'linger', start: IMPACT_END, end: DURATION },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
