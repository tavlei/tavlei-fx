// world_ui/hit_marker, toon (neutral; idle): four bold crossed ticks, an "X" with an open centre, flash on the target
// when a shot lands. Each tick is a tapered blade (round head out, point in) in three flat bands: dark outline shell,
// grey body, thin pale core. Anticipation: a small pinched four-point star at the centre. Impact: the star flares and
// the ticks pop in past their size with a near-white core flash, a fat ring snaps out round them and a few short warm
// sparks (the one hue accent) flick out. Hold: the ticks settle and creep outward a little, a
// faint two-step halo behind them (the idle tier's soft read). Exit: a small hop, then a band step and shrink, then
// gone. Idle tier: small, muted. Side rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
// Placement: unseen carriers (spec/src/bands.ts `carry`) drop the centre layers on the marker centre and each tick on
// its diagonal; a tick's three bands share one particle position, so the outline stays concentric.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** The one hue accent (sparks only): a muted warm sand, low saturation for the idle tier. */
const ACCENT = '#e2c3a0';
const ACCENT_TAIL = '#a89a8c';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Whole effect (s). Frames sample at END * (i + 0.5) / 12: 0.055, 0.165, ... 1.265 (0.11 apart). */
const END = 1.32;
/** Carriers are born on the first step and fire two steps later, so everything they drop is born at BORN. */
const SEED = 0.02;
const BORN = 3 / 60;
/** The pop (s). */
const T_POP = 0.12;
/** Marker centre above the source (m), tick centre distance from it (m), tick drift outward (m/s). */
const MID = 1.0;
const R = 0.52;
const DRIFT = 0.1;

/** Tick life and its time map. */
const TL = 1.24 - BORN;
const tp = (t: number) => (t - BORN) / TL;
/** Tick size: unseen until the pop, past size on it, an undershoot, settle, hold, a small hop, a step down, gone. */
const TICK: Curve = [
  [0, 0], [tp(T_POP - 0.005), 0], [tp(T_POP), 1.3], [tp(0.21), 1.3], [tp(0.215), 0.9],
  [tp(0.32), 0.9], [tp(0.325), 1.04], [tp(0.43), 1.04], [tp(0.435), 1], [tp(0.6), 1], [tp(0.715), 1.06],
  [tp(0.83), 1],
  [tp(0.99), 1], [tp(0.995), 1.1], [tp(1.1), 1.1], [tp(1.105), 0.55], [tp(1.21), 0.55], [tp(1.215), 0], [1, 0],
];
/** Core flash: near-white on the pop frame, then the pale core; the core drops out on the exit step. */
const tickCore = bandsAt([[0, N[4], 1], [tp(0.21), N[3], 1], [tp(1.105), N[3], 0]]);
/** Body: grey; on the exit step it steps down to the mid grey. */
const tickBody = bandsAt([[0, N[2], 1], [tp(1.105), N[1], 1]]);
const tickInk = bandsAt([[0, N[0], 1]]);

/** Tick sizes (billboard side, m): the streak mask is 0.9 x 0.25 of it. Outline shell, body, core. */
const S_INK = 0.8, S_BODY = 0.66, S_CORE = 0.4;
const DIAG = [45, 135, 225, 315];

/** The streak mask's round head sits 0.6 of the half-side out from the quad centre, so a bigger shell scaled about the
 * same centre pushes its head out and leaves a thick dark cap. The ink shell's carrier sits INK_IN m closer to the
 * centre (half the head shift), which splits the extra between the head and the point. */
const INK_IN = 0.3 * (S_INK - S_BODY) * 0.5;
const tickSeed = (k: number, deg: number, id: string, r: number, subs: string[]): Emitter => {
  const a = (deg * Math.PI) / 180;
  return {
    id, phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1, lifetime: SEED,
    speed: 0, size: 0.001, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
    velocity: carry([r * Math.cos(a), MID + r * Math.sin(a), 0], SEED), colorOverLifetime: [],
    subEmitters: subs.map((b) => ({ trigger: 'death' as const, emitter: `tick${k}_${b}` })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  };
};
const tickSeeds: Emitter[] = DIAG.flatMap((deg, k) => [
  tickSeed(k, deg, `tick${k}_seed`, R, ['body', 'core']),
  tickSeed(k, deg, `tick${k}_ink_seed`, R - INK_IN, ['ink']),
]);
const tickBands: Emitter[] = (['ink', 'body', 'core'] as const).flatMap((b) =>
  DIAG.map((deg, k): Emitter => {
    const a = (deg * Math.PI) / 180;
    return {
      id: `tick${k}_${b}`, sub: true, anchor: 'source', loop: false, maxParticles: 1, lifetime: TL, speed: 0, rate: 0,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
      size: b === 'ink' ? S_INK : b === 'body' ? S_BODY : S_CORE, sizeOverLifetime: TICK, rotation: [deg, deg],
      velocity: [DRIFT * Math.cos(a), DRIFT * Math.sin(a), 0],
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    };
  }),
);

/** Centre carriers: one at birth (star, halo), one just before the pop (ring), one just after it (sparks). */
const centreSeed = (id: string, time: number, subs: string[], phase: 'anticipation' | 'impact' = 'anticipation'): Emitter => ({
  id, phase, anchor: 'source', loop: false, maxParticles: 1, lifetime: SEED, speed: 0, size: 0.001,
  rate: 0, bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: carry([0, MID, 0], SEED),
  colorOverLifetime: [], subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const sub = (e: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'>): Emitter => ({
  sub: true, anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...e,
});

/** Star: pinched seed during anticipation, one flare frame on the pop, gone before the ticks settle. */
const SL = 0.2;
const sp = (t: number) => (t - BORN) / SL;
const STAR: Curve = [[0, 0.45], [sp(T_POP - 0.005), 0.52], [sp(T_POP), 0.85], [sp(0.21), 0.85], [sp(0.215), 0], [1, 0]];
/** Halo: steps in on the pop, one step smaller mid-hold, gone with the exit step. */
const HL = 1.1 - BORN;
const hp = (t: number) => (t - BORN) / HL;
/** Pop-carrier subs are born at T_POP + ~0.02. */
const RING_SEED_AT = T_POP - BORN - 1 / 60;

/** Chunky warm shards: one per direction, aimed between the ticks (22.5 deg off each diagonal), long and short in turn.
 * Born just after the flash; full size on the first frame, a step smaller on the next, then gone. */
const SPARK_DIRS = Array.from({ length: 8 }, (_, i) => 22.5 + 45 * i);
const SPARKS: Emitter[] = SPARK_DIRS.map((deg, i) => {
  const a = (deg * Math.PI) / 180, v = i % 2 ? 4.6 : 5.5;
  return sub({
    id: `spark${i}`, lifetime: 0.3, size: i % 2 ? 0.36 : 0.42, velocity: [v * Math.cos(a), v * Math.sin(a), 0],
    sizeOverLifetime: [[0, 1], [0.38, 1], [0.385, 0.62], [0.75, 0.62], [0.755, 0], [1, 0]],
    render: { mode: 'stretched', stretch: 0.02, texture: 'streak', blend: 'alpha', intensity: 1 },
  });
});

const centre: Emitter[] = [
  centreSeed('centre_seed', 0, ['halo', 'star_ink', 'star']),
  centreSeed('pop_seed', RING_SEED_AT, ['ring']),
  // Sparks come out one frame after the pop flash so it does not swallow them.
  centreSeed('spark_seed', 0.18 - T_POP - BORN, SPARKS.map((e) => e.id), 'impact'),
  sub({
    id: 'halo', lifetime: HL, size: 2.0, render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
    sizeOverLifetime: [[0, 0], [hp(T_POP - 0.005), 0], [hp(T_POP), 1.1], [hp(0.32), 1.1], [hp(0.325), 1],
      [hp(0.66), 1], [hp(0.665), 0.85], [1, 0.85]],
  }),
  sub({
    // Outline shell of the star (reads on a light ground; near-invisible on a dark one).
    id: 'star_ink', lifetime: SL, size: 1.4, rotation: [45, 45], sizeOverLifetime: STAR,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'star', lifetime: SL, size: 1.2, rotation: [45, 45], sizeOverLifetime: STAR,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  sub({
    // A fat ring snaps out round the ticks on the pop and is gone first; it only grows.
    id: 'ring', lifetime: 0.32, size: 1.3, sizeOverLifetime: [[0, 0.5], [0.35, 0.95], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  }),
  ...SPARKS,
];

const gradients: Record<string, Gradient> = {
  ...Object.fromEntries([...tickSeeds, ...centre.slice(0, 3)].map((e) => [e.id, bandsAt([[0, N[4], 0]])])),
  ...Object.fromEntries(DIAG.flatMap((_, k) => [[`tick${k}_ink`, tickInk], [`tick${k}_body`, tickBody], [`tick${k}_core`, tickCore]])),
  halo: bandsAt([[0, N[3], 0.05], [hp(0.66), N[2], 0.03]]),
  star_ink: bandsAt([[0, N[0], 1]]),
  star: bandsAt([[0, N[3], 1], [sp(T_POP - 0.005), N[4], 1]]),
  ring: bandsAt([[0, N[3], 1], [0.35, N[2], 1], [0.7, N[1], 1]]),
  ...Object.fromEntries(SPARKS.map((e) => [e.id, bandsAt([[0, ACCENT, 1], [0.45, ACCENT_TAIL, 1]])])),
};

// Back to front: halo and ring (order -1), tick outline shells, bodies, cores, the star, sparks on top.
const byId = (id: string) => centre.find((e) => e.id === id)!;
const emitters: Emitter[] = [
  ...tickSeeds, ...centre.slice(0, 3), byId('halo'), byId('ring'), ...tickBands, byId('star_ink'), byId('star'), ...SPARKS,
];

export default defineEffect({
  id: 'world_ui/hit_marker',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_POP },
    { name: 'impact', start: T_POP, end: T_POP + 0.15 },
    { name: 'dissipation', start: T_POP + 0.15, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradients[e.id]! })),
});
