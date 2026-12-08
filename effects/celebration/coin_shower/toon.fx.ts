// celebration/coin_shower, toon (neutral; damage tier): a fountain of gold coins at the ground. Anticipation: a gold
// bulb swells at the spout. Pop: a white four-point flash over a dark amber backing star, a fat silver ring snaps out,
// silver spark streaks shoot up, and coins fountain up one after another, fanned wide. Each coin is three flat bands
// (dark amber outline, light gold rim, saturated gold face), scale-pops at birth, arcs under gravity, bounces on the
// ground (y = 0) and pops away into a white sparkle over a dark backing star, coin by coin. Most coins flash a white
// glint near the top of their arc. Coins are fixed in the source (seeded jitter), so the bands of one coin share one
// path. Neutral element: the silver accents use the neutral ramp; the coins stay gold (a coin is gold). Numbers are
// art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Coin gold, dark to light: outline, face, rim, warm highlight. */
const GOLD = ['#5c2a06', '#e8921a', '#ffd23f', '#fff3c4'] as const;
/** taxonomy/element.yaml neutral ramp, dark to light: the silver accents. */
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
const G = 17;
const BOUNCE = { plane: 'ground' as const, bounce: 0.8, dampen: 0.5, lifetimeLoss: 0 };

type V3 = [number, number, number];
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'ring_hard' | 'streak', stretch?: number): Emitter['render'] =>
  ({ mode: stretch ? 'stretched' : 'billboard', ...(stretch ? { stretch } : {}), texture, blend: 'alpha', intensity: 1 });

/** Deterministic jitter (LCG), so every coin is fixed in the source. */
let s = 11;
const rnd = (a: number, b: number) => {
  s = (s * 1103515245 + 12345) % 2147483648;
  return a + (b - a) * (s / 2147483648);
};

type Coin = { id: string; birth: number; v: V3; death: number; size: number; glint: number | null };
/** The fountain: coins leave the spout in left/right pairs over 0.48 s after the pop, fanned out (a golden-ratio walk
 * over the fan width, so neighbours in time land apart; each pair mirrored, so the fan stays centred), the later ones
 * lower, so the early coins fall at the sides while the late ones still rise in the middle. */
const COUNT = 24;
const COINS: Coin[] = Array.from({ length: COUNT }, (_, i) => {
  const j = Math.floor(i / 2);
  const side = (i % 2 ? 1 : -1) * (0.15 + 0.85 * ((j * 0.618034 + 0.3) % 1)); // -1..1 across the fan
  const late = j / (COUNT / 2 - 1);
  return {
    id: `coin_${i}`,
    birth: late * 0.48 + (i % 2) * 0.02,
    v: [side * rnd(1.35, 1.55), rnd(7.2, 8.2) - late * 1.6, rnd(-0.9, 0.9)] as V3,
    death: 1.3 + (((i * 7) % COUNT) / COUNT) * 0.28,
    size: rnd(0.25, 0.3),
    glint: i % 3 !== 1 ? rnd(0.2, 0.32) : null,
  };
});
// Pop-away times (after the pop, set above): staggered over frames 10 and 11 (absolute t 1.44..1.72), shuffled against
// launch order, so the last sparkle is gone before the last frame.

function coin(c: Coin): Emitter[] {
  const life = c.death - c.birth;
  const fly = {
    phase: 'impact' as const, lifetime: life, bursts: [{ time: c.birth, count: 1 }], velocity: c.v, gravity: G, collision: BOUNCE,
  };
  // Scale pop at birth (0.4 -> 1.35 -> 1 over ~0.1 s), hold, then a last swell and snap to nothing.
  const p = (sec: number) => Math.min(sec / life, 0.99);
  const size: [number, number][] = [[0, 0.4], [p(0.05), 1.35], [p(0.11), 1], [0.93, 1], [0.965, 1.15], [1, 0]];
  const out: Emitter[] = [
    em({ id: `${c.id}_outline`, ...fly, size: c.size, colorOverLifetime: bandsAt([[0, GOLD[0], 1]]), sizeOverLifetime: size, render: sprite('disc') }),
    em({ id: `${c.id}_rim`, ...fly, size: c.size * 0.8, colorOverLifetime: bandsAt([[0, GOLD[2], 1]]), sizeOverLifetime: size, render: sprite('disc') }),
    em({
      id: `${c.id}_face`, ...fly, size: c.size * 0.56, colorOverLifetime: bandsAt([[0, GOLD[1], 1]]), sizeOverLifetime: size, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'sparkle_back' }, { trigger: 'death', emitter: 'sparkle' }],
    }),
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
  // Pop ring: a fat silver ring snaps out at the spout, steps down a band and goes.
  em({
    id: 'ring', phase: 'impact', lifetime: 0.3, size: 1.15,
    colorOverLifetime: bandsAt([[0, N[2], 1], [0.45, N[1], 1]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.9], [1, 1.1]],
    render: sprite('ring_hard'),
  }),
  ...COINS.flatMap(coin),
  // Pop-away sparkles: each coin snaps into a small silver star.
  em({
    id: 'sparkle_back', sub: true, lifetime: 0.17, size: 0.42, maxParticles: COUNT + 2, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, GOLD[0], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0]],
    render: sprite('star'),
  }),
  em({
    id: 'sparkle', sub: true, lifetime: 0.17, size: 0.32, maxParticles: COUNT + 2, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.55, N[3], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0]],
    render: sprite('star'),
  }),
  // Spout sparks: silver streaks shot up with the coins in a few spurts, each gone before its coins top out.
  em({
    id: 'pop_sparks', phase: 'impact', lifetime: [0.22, 0.3], size: [0.1, 0.13], maxParticles: 20, bursts: [{ time: 0, count: 8 }, { time: 0.14, count: 3 }, { time: 0.28, count: 3 }, { time: 0.42, count: 2 }],
    speed: [1, 2.4], shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 7, 0], gravity: 6,
    colorOverLifetime: bandsAt([[0, N[4], 1], [0.55, N[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: sprite('streak', 0.05),
  }),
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
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'mobile' },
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
