// sky_strike/artillery, toon (fire, physical): four heavy shells land one after another (game_changer). Telegraph: at
// each landing spot a dark-backed target ring lies flat on the ground and pulses in steps while its shell is on the
// way (the four rings come in turn, each long before its hit, scattered apart so they never overlap); travel: each shell is a long
// dark-backed tracer that streaks steeply down out of the top of the view onto its ring (one tracer per ring, all four
// in the air together just before the first hit); impact: a six-ray flash, then a huge mushroom: a column of lobed puffs
// climbs out of the hit and a fat lobed cap boils up and spreads on top of it (dark rim, body, hot core), a low dust
// skirt rolls out at the base, dark rock chunks are thrown high and tumble back to bounce on the ground, and a jagged
// two-star crater stays under it; the four mushrooms overlap into a wall that fills the view at the peak; linger: the
// caps cool into greyed smoke and hang; dissipation: every lobe stays opaque and collapses (size to 0) where it
// hangs, the last cap still collapsing on the final frame; the craters, all on one ground line, fade in steps and shrink. The rock chunks fly low around the base, so no dark specks sit over the fireballs.
// Each shell is a ballistic particle thrown from the target to its spot (hidden until it is low enough to be in view);
// its blast layers are death sub emitters, so each mushroom sits where its shell hit. The marks are death sub emitters of
// quick unseen hops to each spot (no emitter offset in FXIR). Elevated rig view. Numbers are art, tuned by eye on the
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
/** Mixes two colours, `k` of the way from `a` to `b` (sRGB). */
function mix(a: string, b: string, k: number): string {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}
const ASH = '#a9a5ae';
const GROUND = '#3a3a40';

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'flash' | 'streak' | 'crescent';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** Flat ground rings: ring meshes in the ground plane filled with a held full-alpha cell of `disc` (as barrage). */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: -1,
});
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });

/** Shells: landing spots (m) and hit times (s). */
const SHELLS = [
  { x: -1.45, z: 0.55, hit: 1.25 },
  { x: -0.4, z: -0.65, hit: 1.3 },
  { x: 0.55, z: 0.35, hit: 1.35 },
  { x: 1.5, z: -0.5, hit: 1.4 },
];
/** Shell flight: thrown up from the target and pulled back by G, it lands T later at its spot, after an apex well
 * above the view; it shows from SHOW of its flight, once it is low enough to be inside the view. */
const T = 1.0;
const G = 21.6;
const SHOW = 0.7;
/** Marks: one after another from MARK_AT, MARK_STEP apart (a hop of HOP from the target), each holding past its hit. */
const MARK_AT = 0.1;
const MARK_STEP = 0.15;
const MARK_LIFE = 1.45;
const HOP = 0.08;
const GH = 40;

const look = (p: Palette): Record<string, Gradient> => {
  const smoke = mix(mix(p[2], ASH, 0.55), ASH, 0.35);
  const smokeDark = mix(p[1], ASH, 0.3);
  const scar = mix(p[0], GROUND, 0.35);
  const mark = (c: string, a: number): Gradient => [
    { t: 0, color: c, a: 0 }, { t: 0.04, color: c, a }, { t: 0.78, color: c, a }, { t: 0.86, color: c, a: a * 0.4 }, { t: 1, color: c, a: 0 },
  ];
  return {
    ...Object.fromEntries(SHELLS.flatMap((_, i) => [
      [`hop${i}`, bandsAt([[0, p[0], 0]])],
      [`shell_back${i}`, bandsAt([[0, p[0], 0], [SHOW, p[0], 1]])],
      [`shell${i}`, bandsAt([[0, p[3], 0], [SHOW, p[3], 1], [0.94, p[4], 1]])],
    ])),
    mark_back: mark(p[0], 0.9),
    mark: mark(p[3], 1),
    crater_rim: bandsAt([[0, mix(p[1], GROUND, 0.3), 0.9], [0.5, mix(p[1], GROUND, 0.5), 0.6], [0.75, mix(p[1], GROUND, 0.5), 0.35]]),
    crater: bandsAt([[0, scar, 0.95], [0.55, scar, 0.7], [0.75, scar, 0.4]]),
    skirt_back: bandsAt([[0, p[1], 1], [0.5, smokeDark, 1]]),
    skirt: bandsAt([[0, p[2], 1], [0.35, smoke, 1]]),
    rocks: bandsAt([[0, p[1], 1], [0.5, mix(p[0], p[1], 0.5), 1]]),
    // Fire lobes: a dark rim (the darkest band) around a bright body; the body cools straight to greyed smoke (no
    // dark-red mud), and the smoke thins out where it hangs.
    stem_back: bandsAt([[0, p[0], 1], [0.29, smokeDark, 1]]),
    stem: bandsAt([[0, p[3], 1], [0.14, p[2], 1], [0.29, smoke, 1]]),
    cap_back: bandsAt([[0, p[0], 1], [0.29, smokeDark, 1]]),
    cap: bandsAt([[0, p[3], 1], [0.14, p[2], 1], [0.29, smoke, 1]]),
    cap_core: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
    flash_back: bandsAt([[0, p[1], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

const BLAST = ['crater_rim', 'crater', 'skirt_back', 'skirt', 'rocks', 'stem_back', 'stem', 'cap_back', 'cap', 'cap_core', 'flash_back', 'flash'];
const puffs = { sub: true, space: 'world' as const, rotation: [0, 360] as [number, number], render: sprite('puff') };
/** Stem: one lobe at a time out of the hit, each climbing and slowing, so the lobes stack into a column. */
const stemMotion = { ...puffs, maxParticles: 40, bursts: [0, 0.05, 0.1, 0.15, 0.2, 0.27].map((time) => ({ time, count: 1 })),
  shape: { type: 'sphere' as const, radius: 0.1 }, speed: [0.1, 0.3] as [number, number], velocity: [0, 2.4, 0] as [number, number, number], gravity: 1.6 };
/** Cap: a cluster thrown up and spreading, slowing to a stop near its top at about the end of its life (no drag in
 * FXIR, so the long-lived lobes climb slowly rather than fall back). */
const capMotion = { ...puffs, maxParticles: 40, bursts: [{ time: 0.02, count: 3 }, { time: 0.08, count: 3 }],
  shape: { type: 'sphere' as const, radius: 0.3 }, speed: [0.2, 0.4] as [number, number], velocity: [0, 2.1, 0] as [number, number, number], gravity: 1.45 };

/** Smoke lobes grow in, hold, then collapse to nothing over their last third (opaque throughout, no alpha thinning). */
const STEM_SIZE: [number, number][] = [[0, 0.4], [0.1, 1.1], [0.3, 1], [0.62, 0.95], [0.82, 0.55], [1, 0]];
const CAP_SIZE: [number, number][] = [[0, 0.3], [0.08, 1.15], [0.25, 1.05], [0.62, 1], [0.82, 0.6], [1, 0]];
/** Craters: pop in, hold, shrink away at the end (alpha steps in the gradient). */
const CRATER_SIZE: [number, number][] = [[0, 0.3], [0.05, 1.1], [0.12, 1], [0.75, 1], [1, 0]];

// Draw order: ground layers first (order -1: marks, craters), then shells, the mushroom back to front, the flash on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Telegraph: unseen hops place a pulsing target mark at each spot, long before its shell lands.
  ...SHELLS.map(({ x, z }, i) => em({
    id: `hop${i}`, phase: 'telegraph', lifetime: HOP, size: 0.01, space: 'world', maxParticles: 1,
    velocity: [x / HOP, (GH * HOP) / 2, z / HOP], gravity: GH, bursts: [{ time: MARK_AT + i * MARK_STEP - HOP, count: 1 }],
    subEmitters: [{ trigger: 'death', emitter: 'mark_back' }, { trigger: 'death', emitter: 'mark' }], render: sprite('disc'),
  })),
  em({
    id: 'mark_back', sub: true, space: 'world', lifetime: MARK_LIFE, size: 1, maxParticles: 4, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.1], [0.3, 1.1], [0.31, 0.95], [0.55, 0.95], [0.56, 0.8], [0.8, 0.8], [1, 0.7]], render: flatRing(0.3, 0.5),
  }),
  em({
    id: 'mark', sub: true, space: 'world', lifetime: MARK_LIFE, size: 1, maxParticles: 4, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.1], [0.3, 1.1], [0.31, 0.95], [0.55, 0.95], [0.56, 0.8], [0.8, 0.8], [1, 0.7]], render: flatRing(0.34, 0.46),
  }),
  // Residue: a jagged crater of two crossed stars, dark core over a mid rim, fading in steps.
  em({
    id: 'crater_rim', sub: true, space: 'world', lifetime: 1.75, size: [1.7, 1.9], rotation: 45, maxParticles: 4,
    sizeOverLifetime: CRATER_SIZE, render: flat('star', -1),
  }),
  em({
    id: 'crater', sub: true, space: 'world', lifetime: 1.75, size: [1.3, 1.45], rotation: 0, maxParticles: 4,
    sizeOverLifetime: CRATER_SIZE, render: flat('star', -1),
  }),
  // Shells: a long tracer (dark back, hot head) dropping steeply onto each mark.
  ...SHELLS.flatMap(({ x, z, hit }, i) => {
    const shell = {
      phase: 'telegraph' as const, lifetime: T, space: 'world' as const, maxParticles: 1, gravity: G,
      velocity: [x / T, (G * T) / 2, z / T] as [number, number, number], bursts: [{ time: hit - T, count: 1 }],
      sizeOverLifetime: [[0, 0], [SHOW - 0.01, 0], [SHOW + 0.04, 1], [1, 1]] as [number, number][],
    };
    return [
      em({ id: `shell_back${i}`, ...shell, size: 0.34, render: streak(0.14) }),
      em({ id: `shell${i}`, ...shell, size: 0.2, render: streak(0.13), subEmitters: BLAST.map((emitter) => ({ trigger: 'death' as const, emitter })) }),
    ];
  }),
  // Skirt: a low ring of dust lobes rolling out at the base.
  em({
    id: 'skirt_back', ...puffs, lifetime: [0.6, 0.75], size: [0.62, 0.74], maxParticles: 32, bursts: [{ time: 0.03, count: 5 }],
    shape: { type: 'sphere', radius: 0.15 }, speed: [1.2, 1.7], velocity: [0, 0.5, 0], gravity: 1.5,
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.65, 1.1], [0.85, 0.6], [1, 0]],
  }),
  em({
    id: 'skirt', ...puffs, lifetime: [0.6, 0.75], size: [0.5, 0.6], maxParticles: 32, bursts: [{ time: 0.03, count: 5 }],
    shape: { type: 'sphere', radius: 0.15 }, speed: [1.2, 1.7], velocity: [0, 0.5, 0], gravity: 1.5,
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.65, 1.1], [0.85, 0.6], [1, 0]],
  }),
  // Rocks: a few lumpy chunks flung out low around the base, tumbling, bouncing on the ground and shrinking away.
  em({
    id: 'rocks', sub: true, space: 'world', lifetime: [0.7, 0.85], size: [0.2, 0.28], maxParticles: 24, rotation: [0, 360],
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, speed: [1.6, 2.2], velocity: [0, 2.6, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.1 },
    sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0]], render: sprite('puff'),
  }),
  // Mushroom: the stem column, then the cap (dark rim, body, hot core) boiling up on top; both cool into greyed smoke.
  em({ id: 'stem_back', ...stemMotion, lifetime: [1.5, 1.6], size: [0.8, 0.92], sizeOverLifetime: STEM_SIZE }),
  em({ id: 'stem', ...stemMotion, lifetime: [1.5, 1.6], size: [0.66, 0.76], sizeOverLifetime: STEM_SIZE }),
  em({ id: 'cap_back', ...capMotion, lifetime: [1.75, 1.9], size: [0.92, 1.03], sizeOverLifetime: CAP_SIZE }),
  em({ id: 'cap', ...capMotion, lifetime: [1.75, 1.9], size: [0.77, 0.87], sizeOverLifetime: CAP_SIZE }),
  em({ id: 'cap_core', ...capMotion, lifetime: [0.55, 0.65], size: [0.52, 0.62], sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.6, 0.85], [1, 0]] }),
  // The hit: a six-ray flash with a dark rim for a few frames, on top.
  em({
    id: 'flash_back', sub: true, space: 'world', lifetime: 0.13, size: 2.3, rotation: 12, maxParticles: 4,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]], render: sprite('flash', 1),
  }),
  em({
    id: 'flash', sub: true, space: 'world', lifetime: 0.12, size: 1.9, rotation: 12, maxParticles: 4,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]], render: sprite('flash', 1),
  }),
];

export default defineEffect({
  id: 'sky_strike/artillery',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 3.2,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 1.1 },
    { name: 'travel', start: 1.1, end: 1.25 },
    { name: 'impact', start: 1.25, end: 2.1 },
    { name: 'linger', start: 2.1, end: 2.55 },
    { name: 'dissipation', start: 2.55, end: 3.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.24, frequency: 18, seconds: 0.95 }], hitstop: { seconds: 0.06 } },
});
