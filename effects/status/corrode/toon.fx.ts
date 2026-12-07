// status/corrode, toon (poison; basic): an acid damage-over-time on a unit. Loop (from t = 0, no intro, so the f12 -> f1
// seam is continuous): seven overlapping lobed acid spots make one dripping acid patch on the torso, each spot in hard
// bands (dark green outline, saturated green body, a bright lime core, a pale yellow-green heart toward the upper left:
// the brightest value); bubbles swell on the spots and pop (a pale ring on a dark ring a size up), outlined acid drops
// swell under the lower spots and fall, tiny pale sizzle sparks hop off and small outlined fume puffs curl up. Proc
// (each damage tick): a hiss burst on top of the held patch: a small pale star pops on the top spot, lobed fume puffs
// (dark outline, green body, light top) jet up and out and shrink away, and a few acid drops spit out and fall. Outro:
// the spots hold, then shrink away in steps at the very end. Alpha-blended flat bands with dark outer bands, so it reads
// on light and dark backgrounds. Loop spots are held identical short copies (constant size and colour), so the loop has
// no seam. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml poison ramp, dark to light; the outline lifted off near-black, the middle bands muted. */
const P = ['#2a4a10', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'].map((c, i) => (i > 0 && i < 4 ? mute(c, 0.3) : c)) as
  [string, string, string, string, string];
/** Fumes: a duller green body over the dark outline (the gas is duller than the acid, but still green, not grey). */
const FUME = mute('#6ea832', 0.12);
/** Acid bands, dark to light: saturated (unmuted) so the patch is not a dull olive. */
const ACID = ['#2a4a10', '#3f8a12', '#8cd41f', '#e2f87a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a = 1): Gradient => bandsAt([[0, color, a]]);
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const LOOP_END = 1.6;
const END = LOOP_END + 0.45;
const SEED = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const bill = (texture: 'puff' | 'ring_hard' | 'star' | 'disc', order: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order,
});
/** An unseen carrier that flies to `at` and fires `subs` there on death. */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('puff', 0), ...o,
});

// ---- Acid spots: two kinds (size and turn), each spot of a kind shares its band emitters.
type Kind = 'big' | 'small';
const KINDS: Record<Kind, { size: number; rot: number }> = { big: { size: 0.4, rot: 20 }, small: { size: 0.28, rot: 110 } };
type Spot = { kind: Kind; at: Vec3; drop: boolean };
/** Overlapping spots on the front of the torso (source is the waist; chest about +0.3), one dense patch; `drop` marks
 * the spots that drip. */
const SPOTS: Spot[] = [
  { kind: 'big', at: [-0.1, 0.36, 0.2], drop: false },
  { kind: 'small', at: [0.22, 0.44, 0.19], drop: false },
  { kind: 'big', at: [0.14, 0.1, 0.21], drop: true },
  { kind: 'small', at: [-0.28, 0.12, 0.19], drop: true },
  { kind: 'big', at: [-0.1, -0.14, 0.2], drop: true },
  { kind: 'small', at: [0.22, -0.28, 0.19], drop: true },
  { kind: 'small', at: [-0.04, -0.42, 0.18], drop: true },
];
/** The core sits a little toward the upper left of its spot, the heart further (shares of the spot size). */
const CORE_OFF: [number, number] = [-0.06, 0.06];
const HI_OFF: [number, number] = [-0.14, 0.14];
type Mode = 'hold' | 'out';
const MODES: Mode[] = ['hold', 'out'];
const LIFE: Record<Mode, number> = { hold: 0.1, out: END - LOOP_END - SEED - 0.02 };
/** Holds full size past the last sampled frame, then shrinks away in steps. */
const SHRINK: Curve = [[0, 1], [0.88, 1], [0.92, 0.7], [0.96, 0.4], [1, 0]];
const spotBands = (k: Kind, m: Mode): Emitter[] => {
  const K = KINDS[k];
  const band = (part: string, s: number, color: string, order: number): Emitter => em({
    id: `spot_${k}_${part}_${m}`, sub: true, lifetime: LIFE[m], size: K.size * s, maxParticles: m === 'hold' ? 21 : 7,
    bursts: [{ time: 0, count: 1 }], rotation: K.rot, sizeOverLifetime: m === 'out' ? SHRINK : undefined,
    colorOverLifetime: flatC(color), render: bill('puff', order),
  });
  return [
    band('ol', 1.22, ACID[0], 0),
    band('body', 1, ACID[1], 1),
    band('core', 0.62, ACID[2], 2),
    band('hi', 0.3, ACID[3], 3),
  ];
};
const spotSeeds = (s: Spot, i: number): Emitter[] => MODES.flatMap((m) => {
  const timing: Partial<Emitter> = m === 'hold'
    ? { phase: 'loop', loop: true, rate: 20, bursts: [{ time: 0, count: 1 }], maxParticles: 3 }
    : { phase: 'outro', bursts: [{ time: 0, count: 1 }], maxParticles: 1 };
  const sz = KINDS[s.kind].size;
  const off = (o: [number, number], dz: number): Vec3 => [s.at[0] + o[0] * sz, s.at[1] + o[1] * sz, s.at[2] + dz];
  return [
    carrier(`spot${i}_seed_${m}`, s.at, [`spot_${s.kind}_ol_${m}`, `spot_${s.kind}_body_${m}`], timing),
    carrier(`spot${i}_cseed_${m}`, off(CORE_OFF, 0.01), [`spot_${s.kind}_core_${m}`], timing),
    carrier(`spot${i}_hseed_${m}`, off(HI_OFF, 0.02), [`spot_${s.kind}_hi_${m}`], timing),
  ];
});

// ---- Loop: bubbles swell on the spots and pop; sizzle sparks hop off; fume puffs curl up.
/** Bubble: a pale ring rises a little and swells, then pops (overshoot, shrink over several frames); its dark outline
 * ring is born with it (same spot, path, life and size curve). */
const BUBBLE_SIZE: Curve = [[0, 0.2], [0.6, 1], [0.75, 1.15], [0.82, 1.45], [0.9, 0.8], [1, 0]];
const bubbles: Emitter[] = [
  em({
    id: 'bubble_ol', sub: true, lifetime: 0.6, size: 0.15, maxParticles: 12, bursts: [{ time: 0, count: 1 }],
    velocity: [0, 0.12, 0.05], colorOverLifetime: flatC(P[0]), sizeOverLifetime: BUBBLE_SIZE, render: bill('ring_hard', 3),
  }),
  em({
    id: 'bubble', sub: true, lifetime: 0.6, size: 0.12, maxParticles: 12, bursts: [{ time: 0, count: 1 }],
    velocity: [0, 0.12, 0.05], colorOverLifetime: bandsAt([[0, P[3], 1], [0.82, P[4], 1]]),
    sizeOverLifetime: BUBBLE_SIZE, render: bill('ring_hard', 4),
  }),
];
/** Bubble seeds: one per spot, firing a bubble (both rings) every 0.4 s (4 per loop period), offset per spot; the seed
 * starts anywhere in a small ball, so the bubbles land at different places on the spot. */
const bubbleSeeds = SPOTS.map((s, i) => carrier(`bubble_seed${i}`, [s.at[0], s.at[1], s.at[2] + 0.03], ['bubble_ol', 'bubble'], {
  phase: 'loop', loop: true, rate: 2.5, bursts: [{ time: 0.05 * i, count: 1 }], maxParticles: 3, shape: { type: 'sphere', radius: 0.08 },
}));
/** Sizzle: tiny pale sparks hop up off the body and shrink away. */
const sizzle = em({
  id: 'sizzle', phase: 'loop', loop: true, lifetime: [0.25, 0.32], size: [0.07, 0.09], maxParticles: 8, rate: 10, bursts: [{ time: 0, count: 2 }],
  speed: [0.5, 0.9], shape: { type: 'sphere', radius: 0.34 }, velocity: [0, 1.0, 0.2], gravity: 3, rotation: [0, 45],
  colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]), sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.4, 1], [1, 0]],
  render: bill('star', 5),
});
/** Drops: a larger acid drop swells under a dripping spot, falls and shrinks away; a dark outline drop is born with it
 * (same spot, path, life and size curve). */
const DROP_SIZE: Curve = [[0, 0.3], [0.3, 1], [0.75, 1], [0.9, 0.6], [1, 0]];
const drop = (id: string, size: number, g: Gradient, order: number): Emitter => em({
  id, sub: true, lifetime: 0.6, size, maxParticles: 4, bursts: [{ time: 0, count: 1 }], velocity: [0, -0.1, 0.05], gravity: 2.2,
  colorOverLifetime: g, sizeOverLifetime: DROP_SIZE,
  render: { mode: 'stretched', stretch: 0.1, texture: 'disc', blend: 'alpha', intensity: 1, order },
});
const drops: Emitter[] = [drop('drop_ol', 0.15, flatC(ACID[0]), 5), drop('drop', 0.11, bandsAt([[0, ACID[3], 1], [0.4, ACID[2], 1]]), 6)];
/** Drop seeds under the dripping spots, each on its own offset so a drop or two is always falling. */
const dropSeeds = SPOTS.filter((s) => s.drop).map((s, i) => carrier(`drop_seed${i}`,
  [s.at[0], s.at[1] - KINDS[s.kind].size * 0.4, s.at[2] + 0.04], ['drop_ol', 'drop'], {
    phase: 'loop', loop: true, rate: 1.25, bursts: [{ time: 0.16 * i, count: 1 }], maxParticles: 2,
  }));
/** Fume wisps: small lobed puffs curl up off the body, each on a dark outline puff born with it. */
const FUME_SIZE: Curve = [[0, 0.2], [0.2, 1.1], [0.35, 1], [0.7, 1.1], [0.85, 0.6], [1, 0]];
const wisps: Emitter[] = [
  em({
    id: 'wisp_ol', sub: true, lifetime: 0.9, size: 0.22, maxParticles: 8, bursts: [{ time: 0, count: 1 }],
    velocity: [0, 0.55, 0], colorOverLifetime: flatC(P[0]), sizeOverLifetime: FUME_SIZE, render: bill('puff', 0),
  }),
  em({
    id: 'wisp', phase: 'loop', loop: true, lifetime: 0.9, size: 0.16, maxParticles: 8, rate: 5, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 0.55, 0], rotation: [0, 360],
    colorOverLifetime: flatC(FUME), sizeOverLifetime: FUME_SIZE,
    subEmitters: [{ trigger: 'birth', emitter: 'wisp_ol' }], render: bill('puff', 1),
  }),
];

// ---- Proc (each tick): the hiss burst at the biggest spot.
const HISS: Vec3 = SPOTS[0]!.at;
/** Fume jets: lobed puffs thrown up and out on fixed paths, each three nested bands (outline, body, light top). */
const JET_DIRS: Vec3[] = [[-0.9, 1.3, 0.2], [0.2, 1.6, 0.2], [0.9, 1.2, 0.2], [-1.2, 0.5, 0.2], [1.2, 0.4, 0.2]];
const JET_SIZE: Curve = [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.55, 1.1], [0.7, 0.8], [0.85, 0.45], [1, 0]];
const jets: Emitter[] = JET_DIRS.flatMap((v, k) => ([['ol', 1.22, flatC(P[0]), 1], ['body', 1, bandsAt([[0, P[3], 1], [0.15, FUME, 1]]), 2],
  ['top', 0.5, bandsAt([[0, P[4], 1], [0.15, P[2], 1], [0.5, FUME, 1]]), 3]] as const).map(([part, s, g, order]) => em({
  id: `jet${k}_${part}`, sub: true, lifetime: 0.55, size: 0.3 * s * (k > 2 ? 0.8 : 1), maxParticles: 1, bursts: [{ time: 0, count: 1 }],
  velocity: [v[0] * 0.9, v[1] * 0.9, v[2]], gravity: -0.6, rotation: 60 * k, colorOverLifetime: g, sizeOverLifetime: JET_SIZE,
  render: bill('puff', order),
})));
const procParts: Emitter[] = [
  em({
    id: 'hiss_star_back', sub: true, lifetime: 0.2, size: 0.4, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 8,
    colorOverLifetime: flatC(P[0]), sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.55, 0.85], [1, 0]], render: bill('star', 6),
  }),
  em({
    id: 'hiss_star', sub: true, lifetime: 0.2, size: 0.3, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 8,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.55, 0.85], [1, 0]], render: bill('star', 7),
  }),
  em({
    id: 'spit', sub: true, lifetime: [0.4, 0.5], size: [0.07, 0.09], maxParticles: 8, bursts: [{ time: 0, count: 6 }],
    speed: [1.4, 2.0], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 1.2, 0.3], gravity: 6,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, P[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.3, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 5 },
  }),
];

const emitters: Emitter[] = [
  carrier('hiss_seed', HISS, [...jets, ...procParts].map((e) => e.id), { phase: 'proc', bursts: [{ time: 0, count: 1 }], maxParticles: 1 }),
  ...wisps,
  ...SPOTS.flatMap(spotSeeds),
  ...MODES.flatMap((m) => (['big', 'small'] as Kind[]).flatMap((k) => spotBands(k, m))),
  ...jets,
  ...bubbleSeeds,
  ...bubbles,
  ...dropSeeds,
  ...drops,
  sizzle,
  ...procParts,
];

export default defineEffect({
  id: 'status/corrode',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: {} } },
  emitters,
});
