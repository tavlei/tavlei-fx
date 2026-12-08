// level_up/evolve, toon (lightning, nature; game changer): a glowing cocoon of light wraps the unit, then bursts open.
// Anticipation: threads of light race up from the ground and a tall egg-shaped cocoon pops up around the body in three
// flat bands (dark outline, mid body, light core), while bands wind up it and cinch tight (lightning: white ribbons with
// arcs crackling over the shell; nature: green vines, with leaves spiralling in). The cocoon squeezes once, swells and
// bursts. Impact: a near-white six-ray flash over a darker star at the chest, a shock ring snaps out, rays and shell
// shards fly off, lobed puffs squash out along the ground (lightning: big three-band bolts jump out of the burst).
// Linger: a fat star pops in over the head with overshoot and holds, sparks spray up and fall (nature: leaves and
// petals flutter down, spores rise; lightning: a few arcs still crackle round the body), a low ground glow goes last.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Parts above the feet are fired by unseen carriers (`carry`) at their points. The cocoon is three stretched discs
// drifting slowly down: a stretched quad keeps its head at the particle and grows back up, so each band is an upright
// ellipse standing on its carrier point, all three centred on the same height (spec/src/bands.ts).
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'lightning' | 'nature';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);
/** A flavour layer: drawn only for its element, zero alpha for the other. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
type Tex = 'disc' | 'ring_hard' | 'star' | 'crescent' | 'puff' | 'flash' | 'streak';
type File = { file: string };
const B = (texture: Tex | File, order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const LEAF: File = { file: 'textures/toon/leaf.png' };
const SHARD: File = { file: 'textures/toon/shard_a_out.png' };
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core'): File => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });

const HIT = 0.62; // the cocoon bursts
const DUR = 2.4;
const CY = 1.08; // cocoon centre and burst point (chest)
const TOP = 2.28; // the star over the head
const CL = 0.04; // carrier life (two steps)
const DRIFT = 0.05; // stretched quads: a slow drift only sets the axis

/** Absolute times (s, effect clock) to a 0..1 curve over a particle born at `birth` living `life`. */
const abs = (birth: number, life: number, keys: [number, number][]): Curve =>
  keys.map(([t, v]) => [Math.min(1, Math.max(0, (t - birth) / life)), v] as [number, number]);

/** Unseen carrier: flies to `at` and fires `subs` there on death, once per burst time (phase-relative). */
const carrier = (id: string, phase: 'anticipation' | 'impact' | 'linger', times: number[], at: [number, number, number], subs: string[]): Emitter =>
  em({
    id, phase, lifetime: CL, size: 0.01, maxParticles: 4, bursts: times.map((time) => ({ time, count: 1 })),
    velocity: carry(at, CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: B('disc'),
  });

// ---- The cocoon: three upright ellipses (stretched discs) centred on CY.
const COC_BIRTH = 0.06;
const COC_LIFE = HIT - COC_BIRTH + 0.02;
/** Pop up thin and tall, overshoot wide (squash), settle, hold; squeeze, swell, burst. */
const COC_POP = abs(COC_BIRTH, COC_LIFE, [
  [COC_BIRTH, 0.15], [0.13, 1.16], [0.19, 0.94], [0.24, 1.02], [0.29, 1], [0.44, 1], [0.49, 0.86], [0.55, 0.9], [0.6, 1.14], [1, 1.2],
]);
/** Band: width `w`, total height `h` (quad length), centred on CY. */
const cocoonBand = (id: string, w: number, h: number) => ({
  id, w, h, head: CY - h / 2, stretch: (h - w) / DRIFT,
});
const COCOON = [cocoonBand('coc_halo', 1.5, 2.5), cocoonBand('coc_out', 1.18, 2.2), cocoonBand('coc_body', 1.0, 2.04), cocoonBand('coc_core', 0.6, 1.62)];
/** Visible cocoon half-width at height y (the outline disc: 0.9 of the half size, between body and outline). */
const halfW = (y: number) => 0.49 * Math.sqrt(Math.max(0, 1 - ((y - CY) / 0.97) ** 2));

// ---- Wraps: short cylinder bands that race up from the feet to their height (fast in, slow out) and cinch tight.
const WRAPS = [0.32, 0.66, 1.0, 1.34, 1.66].map((y, i) => {
  const birth = 0.08 + i * 0.04;
  const life = HIT + 0.02 - birth;
  const h = 0.13;
  // Rising with gravity g from 0 to the apex y at the end of life: v0 = 2y/T, g = 2y/T^2.
  return {
    id: `wrap${i}`, y, birth, life, v0: (2 * y) / life, g: (2 * y) / (life * life), tilt: i % 2 ? -11 : 11,
    rb: halfW(y) * 1.04, rt: halfW(y + h) * 1.04, h,
  };
});

// ---- Lightning crackle: short two-band arcs on the shell, from three carrier points.
const CRACKLE = [
  { at: [-0.36, 0.62, 0.3] as [number, number, number], deg: 105, shape: 'a' as const, t0: 0.16 },
  { at: [0.34, 1.32, 0.3] as [number, number, number], deg: -55, shape: 'a' as const, t0: 0.2 },
  { at: [-0.12, 1.72, 0.3] as [number, number, number], deg: 25, shape: 'a' as const, t0: 0.25 },
];
const dir = (deg: number): [number, number, number] => [Math.cos((deg * Math.PI) / 180) * DRIFT, Math.sin((deg * Math.PI) / 180) * DRIFT, 0];
/** Big burst bolts: directions out of the chest. */
const BOLTS = [[25, 'a'], [150, 'a'], [215, 'a'], [330, 'a'], [80, 'a']] as const;

const STAR_LIFE = DUR - HIT - 0.14;
const STAR_POP: Curve = [[0, 0.1], [0.05, 1.4], [0.1, 0.86], [0.15, 1.07], [0.2, 1], [0.36, 1], [0.4, 1.12], [0.44, 1], [0.58, 1], [0.62, 1.1], [0.66, 1], [0.78, 1], [0.84, 0.78], [0.92, 0.5], [1, 0]];

const emitters: Emitter[] = [
  // ---- Ground: a low glow that goes last, and a ring that pinches in under the cocoon.
  em({
    id: 'ground_glow', phase: 'impact', lifetime: DUR - HIT - 0.05, size: 2.6,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.08], [0.15, 1], [0.7, 0.9], [1, 0.4]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'gather', phase: 'anticipation', lifetime: HIT, size: 3.2,
    sizeOverLifetime: [[0, 0.3], [0.12, 1.08], [0.2, 1], [0.9, 0.42], [1, 0.35]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'ground_ring', phase: 'impact', lifetime: 0.6, size: 4.2,
    sizeOverLifetime: [[0, 0.15], [0.2, 0.85], [0.6, 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  // ---- Anticipation: light threads race up and in; nature leaves spiral in with them.
  em({
    id: 'threads', phase: 'anticipation', lifetime: [0.3, 0.38], size: [0.09, 0.14], speed: [-1.6, -1.1], maxParticles: 40,
    bursts: [{ time: 0, count: 10 }, { time: 0.1, count: 8 }, { time: 0.22, count: 8 }], shape: { type: 'circle', radius: 1.1 },
    velocity: [0, 5.2, 0], gravity: 5,
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'leaves_in', phase: 'anticipation', lifetime: [0.45, 0.6], size: [0.22, 0.3], speed: [-1.7, -1.2], maxParticles: 24,
    bursts: [{ time: 0, count: 8 }, { time: 0.12, count: 7 }], shape: { type: 'circle', radius: 1.3 }, velocity: [0, 2.8, 0],
    gravity: 2.5, rotation: [0, 360], noise: { strength: 0.8, frequency: 1.4, scrollSpeed: 0.6, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.25, 1], [0.85, 0.8], [1, 0]],
    render: B(LEAF),
  }),
  // ---- The cocoon: carriers set each band's foot so all four stand centred on CY.
  ...COCOON.flatMap((b) => [
    carrier(`${b.id}_c`, 'anticipation', [COC_BIRTH - CL], [0, b.head, 0], [b.id]),
    em({
      id: b.id, sub: true, lifetime: COC_LIFE, size: b.w, velocity: [0, -DRIFT, 0], sizeOverLifetime: COC_POP,
      render: { mode: 'stretched' as const, stretch: b.stretch, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
    }),
  ]),
  // Wraps wind up the shell and cinch.
  ...WRAPS.map((w) => em({
    id: w.id, phase: 'anticipation', lifetime: w.life, size: 1, bursts: [{ time: w.birth, count: 1 }],
    velocity: [0, w.v0, 0], gravity: w.g, rotation3d: [0, 0, w.tilt],
    sizeOverLifetime: abs(w.birth, w.life, [[w.birth, 0.45], [w.birth + 0.07, 1.25], [w.birth + 0.12, 0.94], [w.birth + 0.16, 1],
      [0.44, 1], [0.49, 0.88], [0.55, 0.9], [0.6, 1.12], [HIT + 0.02, 1.18]]),
    render: {
      mode: 'mesh' as const, mesh: { procedural: 'cone' as const, radiusBottom: w.rb, radiusTop: w.rt, height: w.h, segments: 40 },
      texture: 'disc' as const, blend: 'alpha' as const, intensity: 1,
    },
  })),
  // Lightning: arcs crackle over the shell (anticipation) and keep crackling round the body for a while after.
  ...CRACKLE.flatMap((c, i) => [
    carrier(`crk${i}_c`, 'anticipation', [c.t0, c.t0 + 0.1, c.t0 + 0.18, c.t0 + 0.26, c.t0 + 0.32], c.at, [`crk${i}_out`, `crk${i}_body`, `crk${i}_core`]),
    ...(['out', 'body', 'core'] as const).map((layer) => em({
      id: `crk${i}_${layer}`, sub: true, lifetime: 0.1, size: 0.3, maxParticles: 6, velocity: dir(c.deg),
      sizeOverLifetime: [[0, 0.7], [0.25, 1.1], [0.6, 1], [1, 0.8]],
      render: { mode: 'stretched' as const, stretch: (0.8 - 0.3) / DRIFT, texture: boltTex(c.shape, layer), blend: 'alpha' as const, intensity: 1, order: 1 },
    })),
  ]),
  carrier('zap_c', 'linger', [0, 0.1, 0.24, 0.36, 0.52, 0.68, 0.86], [0, CY, 0.2], ['zap_out', 'zap_body', 'zap_core']),
  ...(['out', 'body', 'core'] as const).map((layer) => em({
    id: `zap_${layer}`, sub: true, lifetime: 0.09, size: 0.26, maxParticles: 6, velocity: dir(62),
    sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'stretched' as const, stretch: (0.95 - 0.26) / DRIFT, texture: boltTex('a', layer), blend: 'alpha' as const, intensity: 1, order: 1 },
  })),
  // ---- Impact at the chest: everything fired from one carrier.
  carrier('burst_c', 'impact', [0], [0, CY, 0], [
    'shock_back', 'shock', 'rays', 'shards', 'sparks', 'petals', 'flash_back', 'flash', ...BOLTS.flatMap((_, i) => [`bolt${i}_out`, `bolt${i}_body`, `bolt${i}_core`]),
  ]),
  em({
    id: 'shock_back', sub: true, lifetime: 0.3, size: 3.25,
    sizeOverLifetime: [[0, 0.25], [0.3, 0.8], [0.65, 0.97], [1, 1.04]], render: B('ring_hard'),
  }),
  em({
    id: 'shock', sub: true, lifetime: 0.3, size: 3.0,
    sizeOverLifetime: [[0, 0.25], [0.3, 0.8], [0.65, 0.97], [1, 1.04]], render: B('ring_hard'),
  }),
  em({
    id: 'shards', sub: true, lifetime: [0.6, 0.9], size: [0.26, 0.4], speed: [2.6, 4], maxParticles: 18, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.45 }, gravity: 7, rotation: [0, 360],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    sizeOverLifetime: [[0, 0.5], [0.1, 1.2], [0.22, 1], [0.75, 0.85], [0.88, 0.5], [1, 0]], render: B(SHARD),
  }),
  em({
    id: 'rays', sub: true, lifetime: [0.18, 0.26], size: [0.14, 0.2], speed: [6, 8], maxParticles: 20, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.2 },
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  ...BOLTS.flatMap(([deg, shape], i) =>
    (['out', 'body', 'core'] as const).map((layer) => em({
      id: `bolt${i}_${layer}`, sub: true, lifetime: 0.16, size: 0.42, velocity: dir(deg),
      sizeOverLifetime: [[0, 0.6], [0.2, 1.15], [0.55, 1], [1, 0.85]],
      render: { mode: 'stretched' as const, stretch: (1.45 - 0.42) / DRIFT, texture: boltTex(shape, layer), blend: 'alpha' as const, intensity: 1, order: 1 },
    }))),
  em({
    id: 'sparks', sub: true, lifetime: [0.9, 1.3], size: [0.13, 0.22], speed: [1.4, 2.6], maxParticles: 30, bursts: [{ time: 0, count: 20 }],
    shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 1.5, 0], gravity: 3.6, rotation: [-25, 25],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    sizeOverLifetime: [[0, 0.3], [0.1, 1.25], [0.25, 1], [0.8, 0.8], [1, 0]], render: B('star'),
  }),
  em({
    id: 'petals', sub: true, lifetime: [1.3, 1.7], size: [0.22, 0.32], speed: [0.9, 1.6], maxParticles: 20, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.45 }, velocity: [0, 0.5, 0], gravity: 2, rotation: [0, 360],
    noise: { strength: 0.35, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.25, 1], [0.85, 0.85], [1, 0]], render: B(LEAF),
  }),
  // Lobed puffs squash out along the ground at the burst.
  em({
    id: 'puffs', phase: 'impact', lifetime: [0.5, 0.65], size: [0.45, 0.6], speed: [1.6, 2.2], maxParticles: 12,
    bursts: [{ time: 0.02, count: 10 }], shape: { type: 'circle', radius: 0.45 }, velocity: [0, 0.4, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.12], [0.5, 1], [0.8, 0.7], [1, 0]], render: B('puff'),
  }),
  // Linger: spores (nature) drift up off the unit.
  em({
    id: 'spores', phase: 'linger', lifetime: [0.7, 0.95], size: [0.07, 0.11], speed: 0, maxParticles: 20, rate: 12,
    shape: { type: 'circle', radius: 0.55 }, velocity: [0, 1.0, 0], noise: { strength: 0.4, frequency: 1.5, scrollSpeed: 0.5, octaves: 1 },
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.3, 1], [0.8, 0.8], [1, 0]], render: B('disc'),
  }),
  // Linger: light streaks keep rising off the unit, fewer and fewer.
  em({
    id: 'rise', phase: 'linger', lifetime: [0.5, 0.7], size: [0.1, 0.16], maxParticles: 16, rotation: [-20, 20],
    bursts: [{ time: 0, count: 4 }, { time: 0.12, count: 4 }, { time: 0.26, count: 3 }, { time: 0.42, count: 3 }, { time: 0.6, count: 2 }, { time: 0.8, count: 2 }],
    shape: { type: 'circle', radius: 0.6 }, velocity: [0, 1.4, 0],
    sizeOverLifetime: [[0, 0], [0.15, 1.25], [0.3, 1], [0.8, 0.8], [1, 0]], render: B('star'),
  }),
  // The star over the head: outline, body, core; pops in, holds, steps down and shrinks away.
  carrier('star_c', 'impact', [0.06], [0, TOP, 0], ['star_ring', 'star_out', 'star_body', 'star_core']),
  em({ id: 'star_ring', sub: true, lifetime: 0.4, size: 1.5, sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [0.7, 1], [1, 1.05]], render: B('ring_hard', 1) }),
  em({ id: 'star_out', sub: true, velocity: [0, 0.12, 0], lifetime: STAR_LIFE, size: 1.0, rotation: 0, sizeOverLifetime: STAR_POP, render: B('star', 1) }),
  em({ id: 'star_body', sub: true, velocity: [0, 0.12, 0], lifetime: STAR_LIFE, size: 0.8, rotation: 0, sizeOverLifetime: STAR_POP, render: B('star', 1) }),
  em({ id: 'star_core', sub: true, velocity: [0, 0.12, 0], lifetime: STAR_LIFE, size: 0.42, rotation: 0, sizeOverLifetime: STAR_POP, render: B('star', 1) }),
  // Glints twinkle round the star while it holds.
  carrier('glint_c', 'linger', [0.02, 0.2, 0.4, 0.62], [0, TOP, 0.1], ['glints']),
  em({
    id: 'glints', sub: true, lifetime: [0.25, 0.35], size: [0.12, 0.18], maxParticles: 12, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.6 }, rotation: [-20, 20],
    sizeOverLifetime: [[0, 0.2], [0.25, 1.25], [0.5, 0.9], [1, 0]], render: B('star', 1),
  }),
  // The flash: the hottest value, on top of everything.
  em({ id: 'flash_back', sub: true, lifetime: 0.19, size: 4.0, rotation: 30, sizeOverLifetime: [[0, 0.6], [0.12, 1.2], [0.35, 1], [0.6, 0.75], [0.8, 0.4], [1, 0]], render: B('star', 2) }),
  em({ id: 'flash', sub: true, lifetime: 0.2, size: 3.3, sizeOverLifetime: [[0, 0.6], [0.12, 1.2], [0.35, 1], [0.6, 0.7], [0.8, 0.35], [1, 0]], render: B('flash', 2) }),
];

const look = (el: El): Record<string, Gradient> => {
  const p = RAMPS[el];
  const L = el === 'lightning';
  const g: Record<string, Gradient> = {
    ground_glow: bandsAt([[0, p[2], 0.3], [0.3, p[2], 0.2], [0.65, p[2], 0.1]]),
    gather: bandsAt([[0, p[2], 1], [0.7, p[3], 1]]),
    ground_ring: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.45, p[2], 0.75], [0.72, p[2], 0.4]]),
    threads: bandsAt([[0, p[2], 1], [0.35, p[3], 1], [0.7, p[4], 1]]),
    leaves_in: only(el, 'nature', bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.75, p[3], 1]])),
    coc_halo: bandsAt([[0, p[2], 0.14]]),
    coc_out: bandsAt([[0, p[1], 1]]),
    coc_body: L ? bandsAt([[0, p[2], 1], [0.88, p[3], 1]]) : bandsAt([[0, p[2], 1], [0.88, p[3], 1]]),
    coc_core: L
      ? bandsAt([[0, p[3], 1], [0.35, p[4], 1], [0.45, p[3], 1], [0.72, p[4], 1]])
      : bandsAt([[0, p[3], 1], [0.75, p[4], 1]]),
    shock_back: bandsAt([[0, p[1], 1], [0.65, p[1], 0.6]]),
    shock: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.6]]),
    shards: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]),
    rays: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.75, p[1], 1]]),
    petals: only(el, 'nature', bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.75, p[1], 1]])),
    puffs: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[2], 0.6]]),
    rise: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.75, p[1], 1]]),
    spores: only(el, 'nature', bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]])),
    glints: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    star_ring: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 0.6]]),
    star_out: bandsAt([[0, p[1], 1]]),
    star_body: bandsAt([[0, p[4], 1], [0.08, p[2], 1], [0.78, p[1], 1]]),
    star_core: bandsAt([[0, p[4], 1], [0.78, p[3], 1]]),
    flash_back: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
  };
  WRAPS.forEach((w) => {
    g[w.id] = L ? bandsAt([[0, p[4], 1], [0.85, p[3], 1]]) : bandsAt([[0, p[3], 1], [0.15, p[1], 1], [0.85, p[2], 1]]);
  });
  CRACKLE.forEach((_, i) => {
    g[`crk${i}_out`] = only(el, 'lightning', bandsAt([[0, p[0], 1]]));
    g[`crk${i}_body`] = only(el, 'lightning', bandsAt([[0, p[1], 1]]));
    g[`crk${i}_core`] = only(el, 'lightning', bandsAt([[0, p[4], 1], [0.6, p[3], 1]]));
  });
  g.zap_out = only(el, 'lightning', bandsAt([[0, p[0], 1]]));
  g.zap_body = only(el, 'lightning', bandsAt([[0, p[1], 1]]));
  g.zap_core = only(el, 'lightning', bandsAt([[0, p[4], 1], [0.6, p[3], 1]]));
  BOLTS.forEach((_, i) => {
    g[`bolt${i}_out`] = only(el, 'lightning', bandsAt([[0, p[0], 1]]));
    g[`bolt${i}_body`] = only(el, 'lightning', bandsAt([[0, p[1], 1]]));
    g[`bolt${i}_core`] = only(el, 'lightning', bandsAt([[0, p[4], 1], [0.6, p[3], 1]]));
  });
  for (const e of emitters) if (!(e.id in g)) g[e.id] = HIDDEN;
  return g;
};

const ELEMENTS: Record<El, Record<string, Gradient>> = { lightning: look('lightning'), nature: look('nature') };

export default defineEffect({
  id: 'level_up/evolve',
  style: 'toon',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HIT },
    { name: 'impact', start: HIT, end: 0.85 },
    { name: 'linger', start: 0.85, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [{ id: 'burst_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.5], [0.4, 1], [1, 0]], range: 4 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.lightning[e.id]! })),
});
