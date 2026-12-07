// sky_strike/airstrike, toon (fire, physical): a strafing run that carpets a strip of ground (ultimate). Telegraph: a
// dashed line of spot marks ticks in along the ground, and a dark-backed jet streak with a puffy contrail crosses the sky
// from left to right (it grows in and shrinks out inside the view); travel: the jet drops a stick of bombs one after another, each a small dark teardrop that arcs
// forward and down; impact: the bombs land in a line, left to right, each a lobed fireball (dark rim, body, hot core)
// that pops and climbs, so the blasts march along the strip and fill the frame; dark chunks are thrown up and bounce on
// the ground; linger: each fireball cools straight into greyed smoke (no dark-red mud) that rises off the line, a row of
// lobed scorch blots stays under it; dissipation: the smoke thins out over the last three frames, left to right, the
// scorch fades in steps. The fireball lobes carry the darkest band as a rim, so the blasts keep a dark outline.
// The jet is a sub emitter of an unseen carrier thrown from the target to its apex above the left edge (no emitter
// offset in FXIR); the bombs are birth sub emitters of the jet (released along its path), the blasts are death sub
// emitters of the bombs, so every blast sits where its bomb hit. Elevated rig view. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  /** Tint fallback: a cool slate ramp (dark slate, mid body, light core), not pure grey. */
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Flat bands whose last band holds full until `at`, then fades smoothly to nothing at the end of life. */
function cooling(stops: [t: number, color: string, a: number][], at: number): Gradient {
  const g = bandsAt(stops);
  const last = g[g.length - 1]!;
  return [...g.slice(0, -1), { t: at, color: last.color, a: last.a }, { t: 1, color: last.color, a: 0 }];
}
/** Mixes two colours, `k` of the way from `a` to `b` (sRGB). */
function mix(a: string, b: string, k: number): string {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}
const ASH = '#a9a5ae';

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash' | 'streak' | 'crescent';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

/** Jet path: starts at (JX0, JY) above the left edge at JET_AT and flies +x at VJ, roughly over each bomb as it shows. */
const JX0 = -1.8;
const JY = 2.55;
const VJ = 6;
const JET_AT = 0.55;
const JET_LIFE = 0.6;
/** Unseen carrier: thrown from the target with gravity GC, it dies at its apex (JX0, JY) at JET_AT. */
const GC = 140;
const VCY = Math.sqrt(2 * GC * JY);
const TC = VCY / GC;
/** Bombs: ballistic from the target, thrown up at VB0 and pulled back by GB, they land TB later at their spot; hidden
 * until BHIDE of their flight (just under the jet's height), so they read as dropped from the jet. */
const GB = 24;
const TB = 1;
const VB0 = (GB * TB) / 2;
const BHIDE = 0.66;
/** Landing spots along the strip (m), left to right, and their landing times (s): the blasts march left to right. */
const LAND = Array.from({ length: 8 }, (_, i) => -1.2 + (2.4 * i) / 7);
const HIT = LAND.map((_, i) => 1.05 + 0.06 * i);
/** Spot-mark hop (s). */
const SPOT_HOP = 0.08;

/** Mark alpha: in quickly, held, then faded smoothly over the last third of its life. */
const fade = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.04, color, a }, { t: 0.6, color, a }, { t: 0.75, color, a: a * 0.5 }, { t: 0.88, color, a: a * 0.15 },
  { t: 1, color, a: 0 },
];

const look = (p: Palette): Record<string, Gradient> => {
  const smoke = mix(mix(p[2], ASH, 0.5), ASH, 0.5);
  const smokeDark = mix(mix(p[1], ASH, 0.35), ASH, 0.35);
  return {
    ...Object.fromEntries(LAND.map((_, i) => [`spot_carrier${i}`, bandsAt([[0, p[0], 0]])])),
    spot_back: fade(p[0], 0.7),
    spot: fade(p[2], 0.9),
    scorch: bandsAt([[0, mix(p[0], '#3a3a40', 0.4), 0.75], [0.55, mix(p[0], '#3a3a40', 0.4), 0.5], [0.8, mix(p[0], '#3a3a40', 0.4), 0.25]]),
    jet_carrier: bandsAt([[0, p[0], 0]]),
    jet_back: bandsAt([[0, mix(p[0], ASH, 0.25), 1]]),
    jet: bandsAt([[0, mix(p[4], '#ffffff', 0.3), 1]]),
    ...Object.fromEntries(LAND.flatMap((_, i) => [
      [`bomb_back${i}`, bandsAt([[0, p[0], 0], [BHIDE, p[0], 1]])],
      [`bomb${i}`, bandsAt([[0, p[2], 0], [BHIDE, p[3], 1], [0.85, p[2], 1]])],
    ])),
    debris: bandsAt([[0, p[1], 1], [0.35, p[0], 1]]),
    smoke_back: cooling([[0, smokeDark, 1]], 0.62),
    smoke: cooling([[0, smoke, 1], [0.45, mix(smoke, ASH, 0.5), 1]], 0.62),
    fireball_back: cooling([[0, p[0], 1], [0.6, smokeDark, 1]], 0.75),
    fireball: cooling([[0, p[3], 1], [0.25, p[2], 1], [0.6, smoke, 1]], 0.75),
    fireball_core: cooling([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]], 0.7),
    pop: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

const BLASTS = ['scorch', 'debris', 'smoke_back', 'smoke', 'fireball_back', 'fireball', 'fireball_core', 'pop'];
/** Fireball lobes: a cluster that pops, climbs and shrinks out; the rim and core use the same motion, offset in size. */
const lobes = { bursts: [{ time: 0, count: 3 }, { time: 0.05, count: 2 }], shape: { type: 'sphere' as const, radius: 0.18 },
  speed: [0.3, 0.7] as [number, number], velocity: [0, 3.4, 0] as [number, number, number], gravity: 3.4, space: 'world' as const,
  rotation: [0, 360] as [number, number], maxParticles: 48, sub: true };

// Draw order: ground marks first (order -1), then the sky (contrail, jet, bombs), then the blasts back to front.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Telegraph: a dashed line of dark-backed spot marks along the run, ticking in left to right; each holds until its
  // bomb lands and fades out under the blast. Each is the death sub emitter of a quick unseen hop from the target.
  ...LAND.map((x, i) => em({
    id: `spot_carrier${i}`, phase: 'telegraph', lifetime: SPOT_HOP, size: 0.01, space: 'world', maxParticles: 1,
    velocity: [x / SPOT_HOP, (GB * SPOT_HOP) / 2, 0], gravity: GB, bursts: [{ time: 0.035 * i, count: 1 }],
    subEmitters: [{ trigger: 'death', emitter: 'spot_back' }, { trigger: 'death', emitter: 'spot' }], render: sprite('disc'),
  })),
  em({ id: 'spot_back', sub: true, space: 'world', lifetime: 1.3, size: 0.5, maxParticles: 8, rotation: 45, sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.2, 1], [1, 1]], render: flat('star', -1) }),
  em({ id: 'spot', sub: true, space: 'world', lifetime: 1.3, size: 0.36, maxParticles: 8, rotation: 45, sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.2, 1], [1, 1]], render: flat('star', -1) }),
  // Residue: a lobed scorch blot under each blast.
  em({
    id: 'scorch', sub: true, space: 'world', lifetime: 1.3, size: [0.95, 1.15], rotation: [0, 360], maxParticles: 8,
    sizeOverLifetime: [[0, 0.3], [0.1, 1], [0.8, 1], [1, 0.2]], render: flat('puff', -1),
  }),
  // The carrier: unseen, it climbs to the jet's start point and spawns the jet there.
  em({
    id: 'jet_carrier', phase: 'telegraph', lifetime: TC, size: 0.01, space: 'world', velocity: [JX0 / TC, VCY, 0], gravity: GC,
    bursts: [{ time: JET_AT - TC, count: 1 }], maxParticles: 1, subEmitters: [{ trigger: 'death', emitter: 'jet_back' }, { trigger: 'death', emitter: 'jet' }],
    render: sprite('disc'),
  }),
  // The jet: a streak crossing the sky with a tapered contrail (trail): pale core over a grey rim.
  em({
    id: 'jet_back', sub: true, space: 'world', lifetime: JET_LIFE, size: 0.5, velocity: [VJ, 0, 0], maxParticles: 1,
    trail: { lifetime: 0.6, width: [[0, 0.2], [0.5, 1.3], [1, 1.5]], colorOverTrail: bandsAt([[0, '#ffffff', 0.5], [0.4, '#ffffff', 0.8]]), minVertexDistance: 0 },
    sizeOverLifetime: [[0, 0], [0.12, 1], [0.8, 1], [1, 0]], render: streak(0.09),
  }),
  em({
    id: 'jet', sub: true, space: 'world', lifetime: JET_LIFE, size: 0.3, velocity: [VJ, 0, 0], maxParticles: 1,
    trail: { lifetime: 0.6, width: [[0, 0.15], [0.5, 1.1], [1, 1.3]], colorOverTrail: bandsAt([[0, '#ffffff', 0.6], [0.4, '#ffffff', 1]]), minVertexDistance: 0 },
    sizeOverLifetime: [[0, 0], [0.12, 1], [0.8, 1], [1, 0]], render: streak(0.07),
  }),
  // Bombs: one ballistic emitter per spot, hidden until just under the jet, then a dark-backed teardrop falling onto
  // its spot; each spawns a blast where it lands.
  ...LAND.flatMap((x, i) => [
    em({
      id: `bomb_back${i}`, phase: 'telegraph', lifetime: TB, size: 0.2, space: 'world', velocity: [x / TB, VB0, 0], gravity: GB, maxParticles: 1,
      bursts: [{ time: HIT[i]! - TB, count: 1 }], sizeOverLifetime: [[0, 0], [BHIDE - 0.01, 0], [BHIDE, 1], [1, 1]], render: streak(0.02),
    }),
    em({
      id: `bomb${i}`, phase: 'telegraph', lifetime: TB, size: 0.12, space: 'world', velocity: [x / TB, VB0, 0], gravity: GB, maxParticles: 1,
      bursts: [{ time: HIT[i]! - TB, count: 1 }], sizeOverLifetime: [[0, 0], [BHIDE - 0.01, 0], [BHIDE, 1], [1, 1]],
      subEmitters: BLASTS.map((emitter) => ({ trigger: 'death' as const, emitter })), render: streak(0.018),
    }),
  ]),
  // Debris: dark chunks thrown up and out; they fall, bounce on the ground and shrink away.
  em({
    id: 'debris', sub: true, space: 'world', lifetime: [0.62, 0.75], size: [0.16, 0.26], maxParticles: 48,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.1 }, speed: [0.6, 1.1], velocity: [0, 4.2, 0], gravity: 14,
    rotation: [0, 360], collision: { plane: 'ground', bounce: 0.35, dampen: 0.7, lifetimeLoss: 0.15 },
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]], render: sprite('puff'),
  }),
  // Smoke: greyed lobes that rise off each blast after the fire, dark-rimmed; they hold, then thin out (alpha) where they
  // hang instead of shrinking into loose puffs.
  em({
    id: 'smoke_back', sub: true, space: 'world', lifetime: [1.08, 1.15], size: [0.95, 1.15], maxParticles: 24,
    bursts: [{ time: 0.15, count: 2 }], shape: { type: 'sphere', radius: 0.25 }, speed: [0.1, 0.3], velocity: [0, 1.3, 0],
    rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.25, 1], [0.62, 1], [1, 0.7]], render: sprite('puff'),
  }),
  em({
    id: 'smoke', sub: true, space: 'world', lifetime: [1.08, 1.15], size: [0.82, 1.0], maxParticles: 24,
    bursts: [{ time: 0.15, count: 2 }], shape: { type: 'sphere', radius: 0.25 }, speed: [0.1, 0.3], velocity: [0, 1.3, 0],
    rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.25, 1], [0.62, 1], [1, 0.7]], render: sprite('puff'),
  }),
  // Fireball: lobed cluster, dark rim, body, hot core; pops big, climbs, cools to smoke and thins out inside the smoke.
  em({
    id: 'fireball_back', ...lobes, lifetime: [0.62, 0.74], size: [1.12, 1.32],
    sizeOverLifetime: [[0, 0.35], [0.12, 1.15], [0.35, 1], [0.75, 0.8], [1, 0.55]], render: sprite('puff'),
  }),
  em({
    id: 'fireball', ...lobes, lifetime: [0.6, 0.72], size: [0.94, 1.1],
    sizeOverLifetime: [[0, 0.35], [0.12, 1.15], [0.35, 1], [0.75, 0.75], [1, 0.5]], render: sprite('puff'),
  }),
  em({
    id: 'fireball_core', ...lobes, lifetime: [0.4, 0.5], size: [0.56, 0.7],
    sizeOverLifetime: [[0, 0.35], [0.15, 1.1], [0.5, 0.8], [1, 0.5]], render: sprite('puff'),
  }),
  // The hit: a hot round pop at the ground for a few frames, on top.
  em({
    id: 'pop', sub: true, space: 'world', lifetime: 0.14, size: [0.85, 1.0], maxParticles: 8, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.2]], render: sprite('puff', 1),
  }),
];

export default defineEffect({
  id: 'sky_strike/airstrike',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: 2.8,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.5 },
    { name: 'travel', start: 0.5, end: 1.0 },
    { name: 'impact', start: 1.0, end: 1.55 },
    { name: 'linger', start: 1.55, end: 2.2 },
    { name: 'dissipation', start: 2.2, end: 2.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.16, frequency: 24, seconds: 0.6 }] },
});
