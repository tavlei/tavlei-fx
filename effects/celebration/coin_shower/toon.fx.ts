// celebration/coin_shower, toon (neutral; damage tier): a fountain of gold coins at the ground. Anticipation: a gold
// bulb swells at the spout. Pop: a white four-point flash over a dark amber backing star, a fat gold ring snaps out,
// chunky outlined star sparks shoot up in spurts, and coins fountain up one after another, fanned wide. Each coin is three
// flat bands (dark amber outline, light gold rim, saturated gold face), flips in stepped cel poses (face, tilted,
// edge-on), scale-pops at birth, arcs under gravity, bounces on the ground (y = 0) and pops away into a white sparkle
// over a dark backing star, coin by coin. Most coins flash a white glint near the top of their arc. Coins are fixed in
// the source (seeded jitter), so the bands of one coin share one path. Neutral element: the white accents use the
// neutral ramp; the coins stay gold (a coin is gold). Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Coin gold, dark to light: outline, face, rim, warm highlight. */
const GOLD = ['#5c2a06', '#e8921a', '#ffd23f', '#fff3c4'] as const;
/** taxonomy/element.yaml neutral ramp, dark to light: the white accents (glints, sparkles). */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const POP = 0.14;
const END = 2.0;
const G = 24;
const BOUNCE = { plane: 'ground' as const, bounce: 0.8, dampen: 0.5, lifetimeLoss: 0 };

type V3 = [number, number, number];
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'ring_hard', stretch?: number): Emitter['render'] =>
  ({ mode: stretch ? 'stretched' : 'billboard', ...(stretch ? { stretch } : {}), texture, blend: 'alpha', intensity: 1 });

/** Deterministic jitter (LCG), so every coin is fixed in the source. */
let s = 11;
const rnd = (a: number, b: number) => {
  s = (s * 1103515245 + 12345) % 2147483648;
  return a + (b - a) * (s / 2147483648);
};

type Coin = { id: string; birth: number; v: V3; death: number; size: number; glint: number | null; spin: number | null };
/** The fountain: coins leave the spout one after another over 0.6 s after the pop, spread over the whole fan, each
 * with its own jitter in launch time, speed and angle (a golden-ratio walk over the fan width, so neighbours in time
 * land apart). The mean sideways speed is taken out afterwards, so the shower stays centred on the anchor without
 * mirrored pairs; the later coins go lower, so the early ones fall at the sides while the late ones still rise in the
 * middle. Launch speeds vary widely, so the coins top out at different heights. Only three coins flip: each flipping
 * coin costs four mesh batches on the web. */
const N_COINS = 22;
const FLIPPERS = new Set([2, 9, 15]);
const COINS: Coin[] = Array.from({ length: N_COINS }, (_, i) => {
  const late = i / (N_COINS - 1);
  const side = ((i * 0.618034 + 0.2) % 1) * 2 - 1; // -1..1, the middle filled too
  return {
    id: `coin_${i}`,
    birth: Math.max(0, late * 0.6 + rnd(-0.035, 0.035)),
    v: [side * rnd(1.2, 1.65), rnd(6.4, 10) - late * 1.8, rnd(-0.9, 0.9)] as V3,
    death: 0, // set below
    size: rnd(0.22, 0.34),
    glint: i % 3 !== 1 ? rnd(0.2, 0.32) : null,
    spin: FLIPPERS.has(i) ? rnd(0, 5) : null,
  };
});
const meanVx = COINS.reduce((m, c) => m + c.v[0], 0) / N_COINS;
for (const c of COINS) c.v[0] -= meanVx;
const COUNT = COINS.length;
/** Pop-away times (after the pop): each coin pops after it has landed and hopped (first landing at 2 vy / G, the hop
 * about 0.4 of that), spread evenly over frames 8-11 (absolute t 1.19..1.72) in the order the coins settle, never before
 * the coin has landed once, so the pile empties coin by coin and the last sparkle is gone before the last frame. */
const settle = COINS.map((c) => c.birth + (2 * c.v[1] / G) * 1.45);
[...COINS.keys()].sort((a, b) => settle[a]! - settle[b]!).forEach((i, rank) => {
  const c = COINS[i]!;
  const land = c.birth + (2 * c.v[1]) / G + 0.06;
  c.death = Math.min(1.58, Math.max(1.05 + (rank / (COUNT - 1)) * 0.53, land));
});

/** Coin flip, stepped like a cel cycle: face (held two steps), tilted, edge-on, tilted, one pose per `FLIP_STEP` s, out
 * of step per coin (`spin`). The step does not divide the 1/6 s frame spacing, so no coin blinks on alternate frames. */
const FLIP_STEP = 0.06;
const POSES = ['face', 'face', 'tilt', 'edge', 'tilt'] as const;
type Pose = (typeof POSES)[number];
const TILT = { tilt: 42, edge: 64 } as const;

/** Piecewise-linear curve value at `u`. */
function at(curve: [number, number][], u: number): number {
  for (let i = 1; i < curve.length; i++) {
    const [u0, v0] = curve[i - 1]!;
    const [u1, v1] = curve[i]!;
    if (u <= u1) return u1 === u0 ? v1 : v0 + ((v1 - v0) * (u - u0)) / (u1 - u0);
  }
  return curve[curve.length - 1]![1];
}
/** `base` while the coin shows `pose`, 0 otherwise, with hard steps (a 0.001 ramp) at each pose change. */
function poseCurve(base: [number, number][], life: number, spin: number, pose: Pose): [number, number][] {
  const cuts = [0];
  for (let k = Math.floor(spin) + 1; ; k++) {
    const u = ((k - spin) * FLIP_STEP) / life;
    if (u >= 1) break;
    cuts.push(u);
  }
  cuts.push(1);
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i]!;
    const b = cuts[i + 1]!;
    const show = POSES[(Math.floor(spin) + i) % POSES.length] === pose;
    const end = b === 1 ? 1 : Math.max(a, b - 0.001);
    const inner = base.filter(([u]) => u > a && u < end).map(([u]) => u);
    for (const u of [a, ...inner, end]) out.push([u, show ? at(base, u) : 0]);
  }
  return out;
}

function coin(c: Coin): Emitter[] {
  const life = c.death - c.birth;
  const fly = {
    phase: 'impact' as const, lifetime: life, bursts: [{ time: c.birth, count: 1 }], velocity: c.v, gravity: G, collision: BOUNCE,
  };
  // Scale pop at birth (0.4 -> 1.35 -> 1 over ~0.1 s), hold, then a last swell and snap to nothing.
  const p = (sec: number) => Math.min(sec / life, 0.99);
  const size: [number, number][] = [[0, 0.4], [p(0.05), 1.35], [p(0.11), 1], [0.93, 1], [0.965, 1.15], [1, 0]];
  const spin = c.spin;
  const pose = (q: Pose) => (spin === null ? size : poseCurve(size, life, spin, q));
  // A tilted pose: flat quads turned about x, drawn as concentric ellipses (outline and rim). Edge-on is still a fat
  // ellipse (about 0.4 of the width), never a sliver.
  const tilted = (q: 'tilt' | 'edge') => {
    const look = { rotation3d: [TILT[q], 0, 0] as V3, sizeOverLifetime: pose(q) };
    const flat = { mode: 'mesh' as const, mesh: { procedural: 'quad' as const }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const };
    const bands: [string, string, number][] = [['outline', GOLD[0], 1], [q === 'tilt' ? 'rim' : 'edge', q === 'tilt' ? GOLD[2] : GOLD[1], 0.74]];
    return bands.map(([name, col, k]) =>
      em({ id: `${c.id}_${q}_${name}`, ...fly, ...look, size: c.size * k, colorOverLifetime: bandsAt([[0, col, 1]]), render: flat }));
  };
  const facePose = pose('face');
  const out: Emitter[] = [
    em({ id: `${c.id}_outline`, ...fly, size: c.size, colorOverLifetime: bandsAt([[0, GOLD[0], 1]]), sizeOverLifetime: facePose, render: sprite('disc') }),
    em({ id: `${c.id}_rim`, ...fly, size: c.size * 0.8, colorOverLifetime: bandsAt([[0, GOLD[2], 1]]), sizeOverLifetime: facePose, render: sprite('disc') }),
    em({
      id: `${c.id}_face`, ...fly, size: c.size * 0.56, colorOverLifetime: bandsAt([[0, GOLD[1], 1]]), sizeOverLifetime: facePose, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'sparkle_back' }, { trigger: 'death', emitter: 'sparkle' }],
    }),
    ...(spin === null ? [] : [...tilted('tilt'), ...tilted('edge')]),
  ];
  if (c.glint !== null) {
    // Glint: a white four-point star over a dark amber backing star pops on the coin near the top of its arc.
    const g0 = c.glint;
    const flare: [number, number][] = [[0, 0], [g0, 0], [g0 + 0.025, 1.3], [g0 + 0.06, 1], [g0 + 0.1, 0], [1, 0]];
    out.push(
      em({ id: `${c.id}_glint_back`, ...fly, size: c.size * 1.75, rotation: 12, colorOverLifetime: bandsAt([[0, GOLD[0], 1]]), sizeOverLifetime: flare, render: sprite('star') }),
      em({ id: `${c.id}_glint`, ...fly, size: c.size * 1.4, rotation: 12, colorOverLifetime: bandsAt([[0, N[4], 1]]), sizeOverLifetime: flare, render: sprite('star') }),
    );
  }
  return out;
}

/** Spout sparks: a few chunky four-point stars (cream, cooling to light gold, one value below the flash core) over dark
 * amber backing stars, on fixed paths so each pair shares one path, fanned up, shot in spurts with the coins. */
const SPARKS = [-34, -18, -5, 9, 22, 36].map((deg, i) => ({ deg, speed: 7 - Math.abs(deg) * 0.03, spurts: [0, ...[0.18, 0.36].filter((_, k) => (i + k) % 2 === 0)] }));
const sparks: Emitter[] = SPARKS.flatMap((st, i) => {
  const r = (st.deg * Math.PI) / 180;
  const base = {
    phase: 'impact' as const, lifetime: 0.3, bursts: st.spurts.map((time) => ({ time, count: 1 })), maxParticles: 3, rotation: st.deg * 0.5,
    velocity: [Math.sin(r) * st.speed, Math.cos(r) * st.speed, 0] as V3, gravity: 10, sizeOverLifetime: [[0, 0.5], [0.15, 1.25], [0.3, 1], [0.75, 0.8], [1, 0]] as [number, number][],
  };
  return [
    em({ id: `spark_${i}_back`, ...base, size: 0.34, colorOverLifetime: bandsAt([[0, GOLD[0], 1]]), render: sprite('star') }),
    em({ id: `spark_${i}`, ...base, size: 0.25, colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.45, GOLD[2], 1]]), render: sprite('star') }),
  ];
});

// Draw order is emitter order (one order): bulb, ring, coins, sparks, flash on top.
const emitters: Emitter[] = [
  // Anticipation: a gold bulb swells at the spout, then bursts with the pop.
  em({
    id: 'bulb_back', phase: 'anticipation', lifetime: POP + 0.03, size: 0.66,
    colorOverLifetime: bandsAt([[0, GOLD[0], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.65, 0.8], [0.85, 1.25], [1, 0.3]],
    render: sprite('disc'),
  }),
  em({
    id: 'bulb', phase: 'anticipation', lifetime: POP + 0.03, size: 0.54,
    colorOverLifetime: bandsAt([[0, GOLD[1], 1], [0.5, GOLD[2], 1], [0.8, GOLD[3], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.65, 0.8], [0.85, 1.25], [1, 0.3]],
    render: sprite('disc'),
  }),
  // Pop ring: a fat gold ring (cream, then light gold, then gold) on a dark amber outer edge snaps out at the spout.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.3, size: 1.2,
    colorOverLifetime: bandsAt([[0, GOLD[0], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.9], [1, 1.1]],
    render: sprite('ring_hard'),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.3, size: 1.1,
    colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.3, GOLD[2], 1], [0.65, GOLD[1], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.9], [1, 1.1]],
    render: sprite('ring_hard'),
  }),
  ...COINS.flatMap(coin),
  // Pop-away sparkles: each coin snaps into a white star over a dark amber one.
  em({
    id: 'sparkle_back', sub: true, lifetime: 0.17, size: 0.5, maxParticles: COUNT + 2, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, GOLD[0], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0]],
    render: sprite('star'),
  }),
  em({
    id: 'sparkle', sub: true, lifetime: 0.17, size: 0.34, maxParticles: COUNT + 2, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.45, GOLD[3], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0]],
    render: sprite('star'),
  }),
  // Spout sparks: chunky outlined stars shot up with the coins in a few spurts, each gone before its coins top out.
  ...sparks,
  // Pop flash: a white four-point star over a dark amber backing star, popped past full size, gone first.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.16, size: 0.95,
    colorOverLifetime: bandsAt([[0, GOLD[0], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.2]],
    render: sprite('star'),
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.16, size: 0.72,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.5, GOLD[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.2]],
    render: sprite('star'),
  }),
];

export default defineEffect({
  id: 'celebration/coin_shower',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: POP },
    { name: 'impact', start: POP, end: 0.6 },
    { name: 'linger', start: 0.6, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
