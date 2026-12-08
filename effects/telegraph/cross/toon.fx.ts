// telegraph/cross, toon (neutral; idle): a plus-shaped ground marker whose four arms fill outward as time runs out.
// The whole plus pops in as one clean shape (a dark outline under a dark slate body, scale 0.4 -> 1.35 -> 1). A light
// fill then steps out along all four arms on a steady beat, each new fill tile popping in; a small warm diamond at the
// centre kicks on every beat. When the attack lands the filled plus flashes near-white (the brightest moment) and kicks,
// a ring pops out from the centre (0.4 -> 1.35 -> 1) and bold star shards fly down the four arms; the ring lingers and
// darkens while the plus steps out layer by layer (fill, body, outline), the gem and ring last.
//
// Every tile is a procedural ring mesh of four segments (a flat square lying on the ground, turned 45 degrees to the
// arms); tiles overlap so the arm reads as one solid bar. Off-centre tiles are placed by unseen carriers (`carry`,
// spec/src/bands.ts) that share one sub emitter per arm step. Rendered from the elevated rig view. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral, the same ramp as the shipped telegraph/circle, cone and line. */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];
/** Warm accent on the small secondary parts (centre gem, sparks): the only hue against the cool slate. */
const ACCENT = '#eac27c';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const TELEGRAPH = 1.6;
const IMPACT = 1.8;
const END = 2.3;
/** Carrier life: a tile appears CL after its carrier is born. */
const CL = 0.05;
/** Tile pitch along an arm (m) and the arm steps (0 = centre). */
const P = 0.44;
const STEPS = [0, 1, 2, 3] as const;
/** Tile sides (m): dark outline, slate body, light fill. */
const S_BACK = 0.82;
const S_AREA = 0.62;
const S_FILL = 0.5;
/** Arm directions in the ground plane. */
const DIRS: [string, number, number][] = [['e', 1, 0], ['w', -1, 0], ['n', 0, -1], ['s', 0, 1]];

/** The outline pops in all at once (one clean plus); the fill steps outward on a beat. */
const OUT_AT = (k: number) => (k ? 0.02 : 0.02 + CL);
const FILL_AT = (k: number) => 0.16 + k * 0.36;
/** The whole plus shrinks away as one shape, innermost layer first: fill, then body, then outline. */
const DIE_FILL = 2.06;
const DIE_AREA = 2.1;
const DIE_BACK = 2.14;
const SHRINK = 0.15;

/** Solid UVs: the opaque middle of the disc mask (flat mesh fill). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A flat square on the ground (`size` = side, sides along the arms): a horizontal sprite on the opaque disc cell. */
const tile = (order: number): Partial<Emitter> => ({
  textureSheet: FLAT,
  render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order },
});

type Spec = Pick<Emitter, 'id' | 'lifetime'> & Partial<Emitter>;
const em = (o: Spec): Emitter => ({
  phase: 'telegraph', anchor: 'target', loop: false, maxParticles: 4, speed: 0, size: 1, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
} as Emitter);
const asSub = (e: Emitter): Emitter => ({ ...e, phase: undefined, sub: true });

/** Life-relative time of absolute time `t` for a particle born at `born` that lives `life`. */
const rel = (t: number, born: number, life: number) => Math.min(1, Math.max(0, (t - born) / life));

/** Outline/body tiles: big overshoot on spawn, kick on the hit, shrink away over their last frames. */
const BORN = 0.02 + CL;
const outlineSol = (die: number, end: number): Curve => {
  const r = (t: number) => rel(t, BORN, die - BORN);
  return [
    [0, 0.4], [r(BORN + 0.12), 1.35], [r(BORN + 0.22), 0.94], [r(BORN + 0.3), 1],
    [r(TELEGRAPH), 1], [r(TELEGRAPH + 0.05), 1.16], [r(TELEGRAPH + 0.14), 1], [r(die - SHRINK), 1],
    [r(die - SHRINK / 2), (1 + end) / 2], [1, end],
  ];
};
/** Fill tiles: pop in on their beat, kick on the hit, shrink away with their step. */
const fillSol = (k: number): Curve => {
  const born = FILL_AT(k) + (k ? CL : 0);
  const life = DIE_FILL - born;
  const r = (t: number) => rel(t, born, life);
  return [
    [0, 0.4], [r(born + 0.06), 1.28], [r(born + 0.12), 0.94], [r(born + 0.17), 1],
    [r(TELEGRAPH), 1], [r(TELEGRAPH + 0.05), 1.16], [r(TELEGRAPH + 0.14), 1], [r(DIE_FILL - SHRINK), 1],
    [r(DIE_FILL - SHRINK / 2), 0.92], [1, 0.84],
  ];
};
const fillLife = (k: number) => DIE_FILL - FILL_AT(k) - (k ? CL : 0);

/** Tile emitters of one step: the centre step emits directly, the arm steps are sub emitters of the carriers. */
const tilesOf = (k: number): Emitter[] => {
  const out = [
    em({ id: `back_${k}`, lifetime: DIE_BACK - BORN, size: S_BACK, sizeOverLifetime: outlineSol(DIE_BACK, 0.56), bursts: [{ time: BORN, count: 1 }], ...tile(-1) }),
    em({ id: `area_${k}`, lifetime: DIE_AREA - BORN, size: S_AREA, sizeOverLifetime: outlineSol(DIE_AREA, 0.74), bursts: [{ time: BORN, count: 1 }], ...tile(0) }),
    em({ id: `fill_${k}`, lifetime: fillLife(k), size: S_FILL, sizeOverLifetime: fillSol(k), bursts: [{ time: FILL_AT(0), count: 1 }], ...tile(1) }),
  ];
  return k ? out.map((e) => asSub({ ...e, bursts: [{ time: 0, count: 1 }] })) : out;
};

/** Unseen carriers: one per arm and step, for the outline (back + body) and for the fill. */
const carriers: Emitter[] = STEPS.filter((k) => k > 0).flatMap((k) => DIRS.flatMap(([d, x, z]) => [
  em({
    id: `go_${d}${k}`, lifetime: CL, size: 0.01, bursts: [{ time: OUT_AT(k), count: 1 }],
    velocity: carry([x * P * k, 0, z * P * k], CL),
    subEmitters: [{ trigger: 'death', emitter: `back_${k}` }, { trigger: 'death', emitter: `area_${k}` }],
  }),
  em({
    id: `gofill_${d}${k}`, lifetime: CL, size: 0.01, bursts: [{ time: FILL_AT(k), count: 1 }],
    velocity: carry([x * P * k, 0, z * P * k], CL),
    subEmitters: [{ trigger: 'death', emitter: `fill_${k}` }],
  }),
]));

/** The centre gem: a small diamond on a dark diamond, kicking on every fill beat, dying last. */
const GEM_AT = 0.04;
const GEM_LIFE = END - 0.12 - GEM_AT;
const g = (t: number) => rel(t, GEM_AT, GEM_LIFE);
const GEM_SOL: Curve = [
  [0, 0.3], [g(0.11), 1.4], [g(0.18), 0.92], [g(0.24), 1],
  ...STEPS.slice(1).flatMap((k): [number, number][] => {
    const t = FILL_AT(k) + CL;
    return [[g(t), 1], [g(t + 0.05), 1.3], [g(t + 0.12), 1]];
  }),
  [g(TELEGRAPH), 1], [g(TELEGRAPH + 0.05), 1.45], [g(TELEGRAPH + 0.14), 1], [g(END - 0.26), 1], [g(END - 0.19), 0.6], [1, 0.2],
];
const gem = (id: string, size: number, order: number): Emitter => em({
  id, lifetime: GEM_LIFE, size, rotation: 45, bursts: [{ time: GEM_AT, count: 1 }], sizeOverLifetime: GEM_SOL, ...tile(order),
});

const emitters: Emitter[] = [
  ...STEPS.flatMap(tilesOf),
  ...carriers,
  gem('gem_back', 0.54, 2),
  gem('gem', 0.34, 3),
  // The hit: a ring snaps out from the centre past the arm tips (dark under light).
  ...(['ring_back', 'ring'] as const).map((id, i) => em({
    id, phase: 'impact', lifetime: 0.6, size: i ? 2.7 : 2.88, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.12, 1.35], [0.26, 0.95], [0.36, 1], [0.84, 1], [0.92, 0.82], [1, 0.6]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: i ? 5 : 4 },
  })),
  // Bold star shards fly out along the four arms past the tips, pop, then shrink away.
  ...DIRS.map(([d, x, z]) => em({
    id: `spark_${d}`, phase: 'impact', lifetime: [0.34, 0.4], size: [0.32, 0.38], maxParticles: 3, rotation: [0, 72],
    bursts: [{ time: 0.01, count: 1 }, { time: 0.06, count: 1 }], velocity: [x * 4.2, 0.5, z * 4.2],
    shape: { type: 'sphere', radius: 0.05 }, sizeOverLifetime: [[0, 0.4], [0.15, 1.35], [0.3, 1], [0.7, 0.85], [1, 0.25]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
  })),
];

const look = (p: Palette): Record<string, Gradient> => {
  const out: Record<string, Gradient> = {
    gem_back: bandsAt([[0, p[0], 1]]),
    gem: bandsAt([[0, p[4], 1], [g(0.24), ACCENT, 1], [g(TELEGRAPH), p[4], 1], [g(IMPACT + 0.04), ACCENT, 1]]),
    ring_back: bandsAt([[0, p[0], 1]]),
    ring: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.75, p[1], 1]]),
  };
  for (const [d] of DIRS) {
    out[`spark_${d}`] = bandsAt([[0, p[4], 1], [0.3, ACCENT, 1]]);
    for (const k of STEPS.slice(1)) {
      out[`go_${d}${k}`] = bandsAt([[0, p[0], 0]]);
      out[`gofill_${d}${k}`] = bandsAt([[0, p[0], 0]]);
    }
  }
  for (const k of STEPS) {
    const o = (t: number) => rel(t, BORN, DIE_AREA - BORN);
    const fb = FILL_AT(k) + (k ? CL : 0);
    const fl = fillLife(k);
    const f = (t: number) => rel(t, fb, fl);
    out[`back_${k}`] = bandsAt([[0, p[0], 1]]);
    out[`area_${k}`] = bandsAt([[0, p[1], 1], [o(TELEGRAPH), p[2], 1], [o(IMPACT), p[1], 1]]);
    // The charge fill is the light band; only the hit flashes near-white (the brightest moment).
    out[`fill_${k}`] = bandsAt([[0, p[3], 1], [f(TELEGRAPH), p[4], 1], [f(IMPACT), p[2], 1]]);
  }
  return out;
};

const BASE = look(NEUTRAL);

export default defineEffect({
  id: 'telegraph/cross',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: TELEGRAPH },
    { name: 'impact', start: TELEGRAPH, end: IMPACT },
    { name: 'dissipation', start: IMPACT, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
