// world_ui/hit_marker, toon (neutral; idle): four bold crossed ticks, an "X" with an open centre, flash on the target
// when a shot lands. Each tick is a tapered blade (round head out, point in) in three flat bands: dark outline shell,
// grey body, thin pale core. Anticipation: a small pinched four-point star at the centre. Impact: the star flares and
// the ticks pop in past their size with a near-white core flash and a fat ring snaps out round them; a frame later
// eight chunky warm shards (the one hue accent) burst out between the ticks over a dark backing. Hold: the ticks settle, creep outward a
// little as they ease down from the overshoot, and give one small beat. Exit: all four shrink together in hard steps
// with a value drop on each (core out, mid grey, dark grey), then gone. Idle tier: small, muted. Side rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
// Placement: unseen carriers (spec/src/bands.ts `carry`) drop the centre layers on the marker centre and each tick on
// its diagonal; a tick's three bands share one particle position, so the outline stays concentric.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** The one hue accent (sparks only): a warm amber, over a dark backing so it holds on a light ground. */
const ACCENT = '#f0b472';
const ACCENT_TAIL = '#cf9258';
const ACCENT_INK = '#5e3a1e';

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
const DRIFT = 0.2;

/** Tick life and its time map. */
const TL = 1.24 - BORN;
const tp = (t: number) => (t - BORN) / TL;
/** Tick size: unseen until the pop, past size on it, an undershoot, an overshoot that eases down through the hold, one
 * small beat, then an exit all four share: hard steps 0.8, 0.6, 0.4 with a value drop on each, then gone. */
const TICK: Curve = [
  [0, 0], [tp(T_POP - 0.005), 0], [tp(T_POP), 1.3], [tp(0.21), 1.3], [tp(0.215), 0.9],
  [tp(0.32), 0.9], [tp(0.325), 1.05], [tp(0.6), 0.99], [tp(0.715), 1.07], [tp(0.83), 0.98], [tp(0.88), 0.98],
  [tp(0.885), 0.8], [tp(0.99), 0.8], [tp(0.995), 0.6], [tp(1.1), 0.6], [tp(1.105), 0.4], [tp(1.21), 0.4],
  [tp(1.215), 0], [1, 0],
];
/** Core flash: near-white on the pop frame, then the pale core; it drops out on the first exit step. */
const tickCore = bandsAt([[0, N[4], 1], [tp(0.21), N[3], 1], [tp(0.885), N[3], 0]]);
/** Body: grey; each later exit step drops it a value (mid grey, then a darker grey). */
const tickBody = bandsAt([[0, N[2], 1], [tp(0.995), N[1], 1], [tp(1.105), '#4a4a51', 1]]);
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

/** Centre carriers: one at birth (star), one just before the pop (ring), one just after it (sparks). */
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
/** Pop-carrier subs are born at T_POP + ~0.02. */
const RING_SEED_AT = T_POP - BORN - 1 / 60;

/** Chunky warm shards: one per direction, aimed between the ticks (22.5 deg off each diagonal), long and short in turn,
 * each over a wider dark backing shard on the same path. Born just after the flash; full on the first frame, a step
 * smaller on the next, then gone. */
const SPARK_DIRS = Array.from({ length: 8 }, (_, i) => 22.5 + 45 * i);
const shard = (i: number, ink: boolean): Emitter => {
  const deg = SPARK_DIRS[i]!, a = (deg * Math.PI) / 180, v = i % 2 ? 4.0 : 4.8;
  return sub({
    id: ink ? `spark${i}_ink` : `spark${i}`, lifetime: 0.3, size: (i % 2 ? 0.36 : 0.42) * (ink ? 1.2 : 1),
    velocity: [v * Math.cos(a), v * Math.sin(a), 0],
    sizeOverLifetime: [[0, 1], [0.38, 1], [0.385, 0.8], [0.75, 0.8], [0.755, 0], [1, 0]],
    render: { mode: 'stretched', stretch: 0.02, texture: 'streak', blend: 'alpha', intensity: 1 },
  });
};
const SPARK_INK: Emitter[] = SPARK_DIRS.map((_, i) => shard(i, true));
const SPARKS: Emitter[] = SPARK_DIRS.map((_, i) => shard(i, false));

const centre: Emitter[] = [
  centreSeed('centre_seed', 0, ['star_ink', 'star']),
  centreSeed('pop_seed', RING_SEED_AT, ['ring']),
  // Sparks come out one frame after the pop flash so it does not swallow them.
  centreSeed('spark_seed', 0.18 - T_POP - BORN, [...SPARK_INK, ...SPARKS].map((e) => e.id), 'impact'),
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
  ...SPARK_INK,
  ...SPARKS,
];

const gradients: Record<string, Gradient> = {
  ...Object.fromEntries([...tickSeeds, ...centre.slice(0, 3)].map((e) => [e.id, bandsAt([[0, N[4], 0]])])),
  ...Object.fromEntries(DIAG.flatMap((_, k) => [[`tick${k}_ink`, tickInk], [`tick${k}_body`, tickBody], [`tick${k}_core`, tickCore]])),
  star_ink: bandsAt([[0, N[0], 1]]),
  star: bandsAt([[0, N[3], 1], [sp(T_POP - 0.005), N[4], 1]]),
  ring: bandsAt([[0, N[3], 1], [0.35, N[2], 1], [0.7, N[1], 1]]),
  ...Object.fromEntries(SPARKS.map((e) => [e.id, bandsAt([[0, ACCENT, 1], [0.38, ACCENT_TAIL, 1]])])),
  ...Object.fromEntries(SPARK_INK.map((e) => [e.id, bandsAt([[0, ACCENT_INK, 1]])])),
};

// Back to front: ring (order -1), tick outline shells, bodies, cores, the star, sparks on top.
const byId = (id: string) => centre.find((e) => e.id === id)!;
const emitters: Emitter[] = [
  ...tickSeeds, ...centre.slice(0, 3), byId('ring'), ...tickBands, byId('star_ink'), byId('star'), ...SPARK_INK, ...SPARKS,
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
