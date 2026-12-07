// line_wave/burning_trail, toon: a hot front runs along the ground from the caster and leaves a line of flames that
// burns down from the start. Anticipation: a hard ring pops at the caster's feet and sparks hop. Travel: a white-hot
// head (the hit edge) runs forward over a darker backing; behind it each spot it passes catches fire: a dark scorch
// lands, a glowing ember bed spreads, and teardrop flames (dark red outline, orange body, yellow core, white on the
// first frame) lick up one after another, tall first, then smaller, until the spot goes out; embers fly up and a lobed
// smoke puff rises off it late. The spots light in order, so the line burns down from the start. Impact: at the far
// end the head bursts in a six-ray flash, a ring snaps out and a tall flame fan erupts. The scorch fades last.
// Placement: every flame spot sits where a head carrier dies (sub emitters on death); carriers share one speed and
// differ in lifetime, so each spot lights exactly as the front passes it. Forward is local +X (aimed at `to`).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
/** Smoke pair (light, dark): warm grey, lower in value and saturation than the flames. */
const SMOKE = ['#7a625a', '#56443e'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter is aimed: local +X points at `to`. */
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', aim: true, loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
/** Sub emitter: fires once per head death, where the head died. */
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};

/** Line length (m) and travel time (s): the head runs from the caster to the far end at a constant speed. */
const LEN = 2.2;
const RUN = 0.6;
const V = LEN / RUN;
/** Heads along the line (one flame spot each) plus the tip. */
const HEADS = 14;
/** Flame licks: billboard streaks turned point-up (round head at the base). Each band uses one fixed velocity and
 * no random range, so the outline, body and core of a lick stay one shape. */
const UP = -90;
const LICK = { lifetime: 0.34, velocity: [0, 0.7, 0] as [number, number, number] };
const LICK_SIZE: [number, number][] = [[0, 0.25], [0.12, 1.15], [0.3, 1], [0.7, 0.85], [1, 0.2]];
/** Tall licks first, then smaller ones: the spot burns down. */
const TALL = [0, 0.14, 0.28, 0.42].map((time) => ({ time, count: 1 }));
const LOW = [0.56, 0.7, 0.84].map((time) => ({ time, count: 1 }));

const flame = (id: string, size: number, bursts: { time: number; count: number }[], g: Gradient, order: number): Emitter =>
  sub({
    id, ...LICK, size, rotation: UP, bursts, maxParticles: 48, colorOverLifetime: g, sizeOverLifetime: LICK_SIZE,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
  });

const build = (p: Palette): Emitter[] => {
  const outline = bandsAt([[0, p[1], 1], [0.75, p[0], 1]]);
  const body = bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.75, p[1], 1]]);
  const core = bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 1]]);
  const spot = [
    'scorch', 'bed', 'smoke', 'base', 'embers',
    'flame_tall_o', 'flame_tall', 'flame_tall_core', 'flame_low_o', 'flame_low', 'flame_low_core',
  ];
  return [
    // ---- Anticipation: a ring pops at the caster's feet, sparks hop.
    em({
      id: 'pre_ring', phase: 'anticipation', lifetime: 0.2, size: 1.0,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.6]]),
      sizeOverLifetime: [[0, 0.2], [0.35, 1.1], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'pre_sparks', phase: 'anticipation', lifetime: [0.2, 0.26], size: [0.06, 0.09], speed: [0.4, 0.8], maxParticles: 8,
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'sphere', radius: 0.25 }, velocity: [0, 1.6, 0], gravity: 10,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // The running head on a darker backing (it reads on the light background too).
    em({
      id: 'head_back', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.56, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The running head: overlapping hot flashes moving together; each dies at its own point and lights a spot there.
    em({
      id: 'head', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.42, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      subEmitters: spot.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The tip head: dies exactly at the far end and fires the impact.
    em({
      id: 'tip', phase: 'travel', lifetime: RUN, size: 0.5, rotation: [0, 0], velocity: [V, 0, 0], maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1.15]],
      subEmitters: [...spot, 'tip_ring', 'tip_tongues', 'tip_flash_back', 'tip_flash'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Each spot: a dark scorch (under everything, outlives the flames) and a glowing ember bed over it.
    sub({
      id: 'scorch', lifetime: [1.45, 1.6], size: [0.62, 0.72], rotation: [0, 360], maxParticles: 20,
      colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.65], [0.82, p[0], 0.3], [0.94, p[0], 0]]),
      sizeOverLifetime: [[0, 0.3], [0.05, 1.05], [0.12, 1], [1, 1]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'bed', lifetime: [0.95, 1.05], size: [0.42, 0.5], rotation: [0, 360], maxParticles: 20,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1], [0.85, p[1], 0.5]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.15], [0.2, 1], [0.7, 0.85], [1, 0.4]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Smoke: a lobed puff rising off the spot late, under the flames.
    sub({
      id: 'smoke', lifetime: [0.8, 0.95], size: [0.32, 0.4], speed: [0.1, 0.25], rotation: [0, 360], maxParticles: 20,
      bursts: [{ time: 0.5, count: 1 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 0.8, 0],
      colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.45, SMOKE[1], 0.65], [0.75, SMOKE[1], 0.3]]),
      sizeOverLifetime: [[0, 0.2], [0.2, 0.85], [0.7, 1.15], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Flame base: a lobed orange puff swells at the foot of each lick (a bold body under the tongues).
    sub({
      id: 'base', ...LICK, size: 0.34, rotation: [0, 360], bursts: [...TALL, ...LOW], maxParticles: 48,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.3, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Flame licks: tall ones first, then low ones; each lick is an outline, a body and a core.
    flame('flame_tall_o', 1.05, TALL, outline, 0),
    flame('flame_tall', 0.84, TALL, body, 0),
    flame('flame_tall_core', 0.48, TALL, core, 0),
    flame('flame_low_o', 0.7, LOW, outline, 0),
    flame('flame_low', 0.56, LOW, body, 0),
    flame('flame_low_core', 0.32, LOW, core, 0),
    // Embers fly up off each spot and step down in value.
    sub({
      id: 'embers', lifetime: [0.5, 0.7], size: [0.05, 0.07], speed: [0.2, 0.5], maxParticles: 48,
      bursts: [{ time: 0.05, count: 1 }, { time: 0.3, count: 1 }, { time: 0.55, count: 1 }], shape: { type: 'sphere', radius: 0.15 },
      velocity: [0, 1.6, 0], gravity: -0.5,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Impact at the far end: the tip bursts.
    sub({
      id: 'tip_ring', lifetime: 0.4, size: 1.35,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 0.9], [0.8, p[1], 0.4]]),
      sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [0.5, 1], [1, 1.05]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'tip_tongues', lifetime: [0.42, 0.5], size: [0.42, 0.5], speed: [0.3, 0.7], maxParticles: 12,
      bursts: [{ time: 0, count: 5 }, { time: 0.04, count: 4 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 5, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, p[3], 0], [0.16, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.3, 1], [1, 0.25]],
      render: { mode: 'stretched', stretch: 0.14, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'tip_flash_back', lifetime: 0.14, size: 1.55, rotation: [15, 15],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'tip_flash', lifetime: 0.14, size: 1.3, rotation: [15, 15],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
};

export default defineEffect({
  id: 'line_wave/burning_trail',
  style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'travel', start: 0.18, end: 0.18 + RUN },
    { name: 'impact', start: 0.18 + RUN, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.7 },
    { name: 'dissipation', start: 1.7, end: 2.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  emitters: build(FIRE),
  rigView: 'elevated',
  lights: [{ id: 'trail_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.8], [1, 0.4]], range: 4 }],
});
