// cone/steam_jet, toon (water; damage tier): a pressurised white steam blast in a widening wedge that curls up at the
// end. Intro: a pale puff pops at the nozzle and the first billows shoot out. Loop: a near-white jet core (the brightest
// value) blasts out of the nozzle inside a stream of white steam billows edged in a dark water-blue band; the billows
// grow as they rush forward, so the stream widens into a clear wedge. At the reach the steam slows and curls: lobed
// curl puffs bloom with a scale pop and roll up, each with a white crescent curl line on a dark backing, while a few
// water droplets spit out of the jet and fall. Outro: the jet cuts off, the last billows roll on and curl away. Bands are
// hard-stop (white, pale blue, saturated blue, dark outline), alpha with hard masks, so it holds on the light
// background. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the factory renders; none is a
// target.
//
// Curls are fired at the reach by unseen carriers (`subEmitters` on death); the bands of a curl share its spawn point,
// size and rotation, so the outline shows round every lobe.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of water, dark to light. */
const WATER: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.2;
const LOOP_END = 2.7;
const END = 3.1;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Stream speed (m/s) and billow life: the straight stream reaches about FWD * LIFE. */
const FWD = 2.5;
const LIFE = 0.44;
/** Billows: small at the nozzle, wide at the reach, shrinking out at the very end. */
const GROW: Curve = [[0, 0.25], [0.12, 0.5], [0.75, 1.15], [0.9, 1.1], [1, 0]];
const CURL: Curve = [[0, 0.3], [0.1, 1.15], [0.2, 0.92], [0.3, 1.0], [0.7, 1.1], [0.85, 0.85], [1, 0]];

const puff = (order?: number) => ({ mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => ({
  ...at, loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, ...o,
});
/** One looping stream layer: random spread (sphere speed) on a forward drift, so the stream fans into a cone. */
const stream = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => em({
  phase: 'loop', loop: true, rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 }, velocity: [FWD, 0, 0], ...o,
});

/** The loop streams also run through the intro (copies `<id>_i`), so the first frame is already a full jet. */
const withIntro = (list: Emitter[]): Emitter[] => [
  ...list.filter((e) => e.phase === 'loop').map((e) => ({ ...e, id: `${e.id}_i`, phase: 'intro' as const, loop: false })),
  ...list,
];

const build = (p: Palette): Emitter[] => withIntro([
  // Curls at the reach: an unseen carrier flies out with the stream and, where it stops, a lobed curl puff (dark
  // outline under white body) blooms and rolls up, with a white crescent curl line over it.
  stream({
    id: 'curl_seed', maxParticles: 6, rate: 8, bursts: [{ time: 0, count: 1 }], lifetime: [0.3, 0.36], speed: [0.4, 0.9],
    size: 0.01, velocity: [3.3, 0, 0], colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
    subEmitters: ['curl_ol', 'curl', 'curl_arc_ol', 'curl_arc'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: puff(),
  }),
  em({
    id: 'curl_ol', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.6, size: 0.8, rotation: 40,
    velocity: [0.35, 0.7, 0], sizeOverLifetime: CURL, colorOverLifetime: bandsAt([[0, p[1], 1]]), render: puff(),
  }),
  em({
    id: 'curl', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.6, size: 0.68, rotation: 40,
    velocity: [0.35, 0.7, 0], sizeOverLifetime: CURL,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]), render: puff(),
  }),
  em({
    id: 'curl_arc_ol', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.38, size: 0.62, rotation: 200,
    velocity: [0.35, 0.8, 0], sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.7, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, p[1], 1]]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'curl_arc', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.38, size: 0.52, rotation: 200,
    velocity: [0.35, 0.8, 0], sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.7, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Stream: the dark outline billows, then the white body billows a size smaller.
  stream({
    id: 'outline', maxParticles: 40, rate: 56, bursts: [{ time: 0, count: 6 }], lifetime: [LIFE, LIFE + 0.03], speed: [0.5, 0.7],
    size: [0.52, 0.56], sizeOverLifetime: GROW, colorOverLifetime: bandsAt([[0, p[1], 1]]), render: puff(),
  }),
  stream({
    id: 'body', maxParticles: 40, rate: 56, bursts: [{ time: 0, count: 6 }], lifetime: [LIFE - 0.03, LIFE], speed: [0.45, 0.65],
    size: [0.46, 0.5], sizeOverLifetime: GROW,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.85, p[2], 1]]), render: puff(),
  }),
  // Jet core: fast near-white streaks blasting straight out of the nozzle (the pressure), over the stream.
  stream({
    id: 'jet', maxParticles: 16, rate: 60, bursts: [{ time: 0, count: 3 }], lifetime: [0.16, 0.19], speed: [0.05, 0.2],
    size: [0.15, 0.18], rotation: undefined, velocity: [5.4, 0, 0], shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.7, 0.9], [1, 0]], colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Droplets: a few water drops spit out of the jet and fall.
  stream({
    id: 'drops', maxParticles: 12, rate: 14, lifetime: [0.45, 0.55], speed: [0.8, 1.4], size: [0.07, 0.09], rotation: undefined,
    velocity: [2.4, 0.7, 0], gravity: 7, sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.8, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Intro: a pale puff pops at the nozzle with overshoot as the first billows leave.
  em({
    id: 'pop_back', phase: 'intro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.24, size: 0.9, rotation: 20,
    velocity: [1.6, 0, 0], colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff(1),
  }),
  em({
    id: 'pop', phase: 'intro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.24, size: 0.72, rotation: 20,
    velocity: [1.6, 0, 0], colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff(1),
  }),
  // Outro: the jet cuts off; a last few cooling billows roll on forward and up.
  em({
    id: 'fade_ol', phase: 'outro', maxParticles: 3, bursts: [{ time: 0, count: 2 }], lifetime: [0.4, 0.46], speed: [0.3, 0.6],
    size: 0.66, rotation: 60, shape: { type: 'sphere', radius: 0.15 }, velocity: [1.8, 0.5, 0],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0]], colorOverLifetime: bandsAt([[0, p[1], 1]]), render: puff(),
  }),
  em({
    id: 'fade', phase: 'outro', maxParticles: 3, bursts: [{ time: 0, count: 2 }], lifetime: [0.36, 0.4], speed: [0.3, 0.6],
    size: 0.56, rotation: 60, shape: { type: 'sphere', radius: 0.15 }, velocity: [1.8, 0.5, 0],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0]], colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: puff(),
  }),
]);

const grads = Object.fromEntries(build(WATER).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'cone/steam_jet',
  style: 'toon',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: grads } },
  emitters: build(WATER),
});
