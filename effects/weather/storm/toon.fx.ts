import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    phase: 'loop', anchor: 'source', loop: true, maxParticles: 16, speed: 0, rate: 0, bursts: [],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}

const INTRO = 0.5;
const LOOP_END = 4.5;
const END = 5.2;
/** Strike times inside the 4 s loop (uneven, so the storm does not tick). */
const STRIKES = [0.43, 2.15, 3.47];
/** The rain sheet: a disc facing the camera around the anchor (camera-following in a game), inside the preview frame. */
const VOLUME = { type: 'circle' as const, radius: 1.7 };
const WIND: [number, number, number] = [-0.9, -10, 0];

// weather/storm, toon (lightning, idle): a dim, sparse storm loop that a player sees through. Rain falls from a sheet
// facing the camera and dies on the ground: far rain thin pale-blue streaks at low alpha, near rain fewer lighter
// drops that kick two tiny droplets where they land. Three times per loop a distant strike: a thick 4-kink zigzag in
// three hard bands (dark outline, light body, white core) flashes for a frame or two, blinks off and on, and lands in
// a white ground flash, a dark scorch puff and crackle stars. Intro thickens the rain, outro thins it out.
// Idle tier: low saturation, nothing solid, no full-screen tint.
const build = (p: Palette, phase: 'intro' | 'loop' | 'outro', k: number): Emitter[] => {
  const tag = phase === 'loop' ? '' : `_${phase}`;
  const loop = phase !== 'outro';
  return [
    em({
      id: `rain_far${tag}`, phase, loop, lifetime: 0.5, size: [0.02, 0.026], maxParticles: 300, rate: 720 * k,
      shape: VOLUME, velocity: WIND, speed: 0,
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      colorOverLifetime: bandsAt([[0, p[1], 0.45]]),
      render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
    }),
    em({
      id: `rain_near${tag}`, phase, loop, lifetime: 0.55, size: [0.026, 0.03], maxParticles: 120, rate: 90 * k,
      shape: VOLUME, velocity: [WIND[0] * 1.2, WIND[1] * 1.2, 0], speed: 0,
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      subEmitters: [{ trigger: 'death', emitter: 'splash' }],
      colorOverLifetime: bandsAt([[0, p[2], 0.55]]),
      render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
  ];
};

/** Bolt joints relative to the strike point, top to ground (y = -1 is the ground under the anchor): a 4-kink zigzag. */
const JOINTS: [number, number][] = [[0.28, 1.5], [-0.12, 0.95], [0.22, 0.42], [-0.16, -0.12], [0.06, -1]];
/** Where each strike lands, relative to the anchor (a little behind the action plane). */
const STRIKE_AT: [number, number, number][] = [[-0.8, 0, -0.6], [0.7, 0, -0.6], [-0.1, 0, -0.6]];
const SPAWN = 0.05; // spawner flight time: an unseen point flies from the anchor to its joint and fires on death
const BOLT_LIFE = 0.26;
/** Bolt bands, outside in: [id suffix, width, draw order]. */
const BANDS: [string, number, number][] = [['out', 0.17, 1], ['body', 0.11, 2], ['core', 0.05, 3]];
const SEG_SPEED = 0.1; // segments barely move; their length comes from stretch
const storm = (p: Palette): Emitter[] => [
  ...build(p, 'intro', 0.5),
  ...build(p, 'loop', 1),
  ...build(p, 'outro', 0.35),
  // Splash: two tiny droplets hop up where a near drop lands.
  em({
    id: 'splash', sub: true, phase: undefined, loop: false, lifetime: [0.14, 0.2], size: 0.025, maxParticles: 60,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.02 }, velocity: [0, 1.6, 0], speed: [0.6, 1.1], gravity: 9,
    colorOverLifetime: bandsAt([[0, p[2], 0.6], [0.6, p[1], 0.4]]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // The bolt: per strike, unseen spawners fly to each joint and fire on death; at every joint the segment above it
  // is born as three stretched hard capsules (dark outline, light body, white core) whose tails reach back up to the
  // previous joint. Flash white, blink off and on, cool. The last joint is the ground hit.
  ...STRIKE_AT.flatMap((at, si) => JOINTS.slice(1).map(([x, y], j) => em({
    id: `strike${si}_j${j + 1}`, lifetime: SPAWN, size: 0.01, maxParticles: 1, bursts: [{ time: STRIKES[si]!, count: 1 }],
    velocity: [(at[0] + x) / SPAWN, (at[1] + y) / SPAWN, at[2] / SPAWN], speed: 0,
    subEmitters: [
      ...BANDS.map(([band]) => ({ trigger: 'death' as const, emitter: `seg${j}_${band}` })),
      ...(j === JOINTS.length - 2 ? (['hit_flash', 'scorch', 'crackle'] as const).map((e) => ({ trigger: 'death' as const, emitter: e })) : []),
    ],
    colorOverLifetime: bandsAt([[0, p[2], 0]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }))),
  ...JOINTS.slice(1).flatMap(([x, y], j) => {
    const [px, py] = JOINTS[j]!;
    const dx = x - px, dy = y - py, len = Math.hypot(dx, dy);
    return BANDS.map(([band, width, order]) => em({
      id: `seg${j}_${band}`, sub: true, phase: undefined, loop: false, lifetime: BOLT_LIFE, size: width, maxParticles: 3,
      bursts: [{ time: 0, count: 1 }], velocity: [(dx / len) * SEG_SPEED, (dy / len) * SEG_SPEED, 0], speed: 0,
      colorOverLifetime: band === 'out'
        ? bandsAt([[0, p[0], 1], [0.5, p[0], 0.2], [0.6, p[0], 1], [0.85, p[0], 0.4]])
        : band === 'body'
          ? bandsAt([[0, p[3], 1], [0.5, p[2], 0.2], [0.6, p[2], 1], [0.85, p[1], 0.5]])
          : bandsAt([[0, p[4], 1], [0.5, p[4], 0.2], [0.6, p[3], 1], [0.85, p[2], 0.4]]),
      sizeOverLifetime: [[0, 1.3], [0.1, 1], [1, 0.8]],
      render: { mode: 'stretched', stretch: (len + width * 0.5) / SEG_SPEED, texture: 'disc', blend: 'alpha', intensity: 1, order },
    }));
  }),
  // Ground hit: a white six-ray flash for a frame or two, a low dark scorch puff that lingers, crackle stars.
  em({
    id: 'hit_flash', sub: true, phase: undefined, loop: false, lifetime: 0.12, size: 0.7, maxParticles: 3,
    bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  em({
    id: 'scorch', sub: true, phase: undefined, loop: false, lifetime: 0.7, size: 0.42, maxParticles: 3,
    bursts: [{ time: 0, count: 1 }], velocity: [0, 0.25, 0], speed: 0, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[1], 0.7], [0.3, p[0], 0.55], [0.65, p[0], 0.25]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'crackle', sub: true, phase: undefined, loop: false, lifetime: [0.16, 0.24], size: [0.09, 0.13], maxParticles: 12,
    bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.08 }, speed: [0.8, 1.6], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[2], 1], [0.65, p[1], 0.8]]),
    sizeOverLifetime: [[0, 1], [0.2, 1.25], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(storm(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'weather/storm',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: grads(LIGHTNING) } },
  emitters: storm(LIGHTNING),
});
