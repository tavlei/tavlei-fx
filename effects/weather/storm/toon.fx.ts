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
const STRIKES = [0.43, 2.17, 3.47];
/** The rain sheet: a disc facing the camera around the anchor (camera-following in a game), inside the preview frame. */
const VOLUME = { type: 'circle' as const, radius: 1.7 };
const WIND: [number, number, number] = [-0.9, -10, 0];

// weather/storm, toon (lightning, idle): a dim, sparse storm loop that a player sees through. Rain falls from a sheet
// facing the camera and dies on the ground: far rain is dark navy (a texture in the dark, legible on light ground),
// near rain fewer pale-blue drops that kick two tiny droplets where they land. Three times per loop a distant strike:
// a small kinked bolt (stem, bent leg, short side branch, each a tapered blade over a dark rim) cracks in the sheet,
// blinks off and on once and ends in a few crackle stars at its foot. Intro thickens the rain, outro thins it out.
// Idle tier: low saturation, nothing solid, no full-screen tint.
const build = (p: Palette, phase: 'intro' | 'loop' | 'outro', k: number): Emitter[] => {
  const tag = phase === 'loop' ? '' : `_${phase}`;
  const loop = phase !== 'outro';
  return [
    em({
      id: `rain_far${tag}`, phase, loop, lifetime: 0.5, size: [0.03, 0.036], maxParticles: 300, rate: 720 * k,
      shape: VOLUME, velocity: WIND, speed: 0,
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      colorOverLifetime: bandsAt([[0, p[0], 0.75]]),
      render: { mode: 'stretched', stretch: 0.035, texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
    }),
    em({
      id: `rain_near${tag}`, phase, loop, lifetime: 0.55, size: [0.03, 0.036], maxParticles: 120, rate: 90 * k,
      shape: VOLUME, velocity: [WIND[0] * 1.2, WIND[1] * 1.2, 0], speed: 0,
      collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
      subEmitters: [{ trigger: 'death', emitter: 'splash' }],
      colorOverLifetime: bandsAt([[0, p[2], 0.6]]),
      render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const strikeBursts = STRIKES.map((time) => ({ time, count: 1 }));
/** Bolt blades from the joint: [id, velocity, width, life]. A stretched blade's tail points against its velocity, so
 * the stem moves down (its tail reaches up to the sky) and the legs move up (their tails reach down). */
const SEGMENTS: [string, [number, number, number], number, number][] = [
  ['stem', [-0.22, -0.8, 0], 0.09, 0.27],
  ['leg', [0.42, 0.62, 0], 0.08, 0.24],
  ['branch', [-0.22, 0.14, 0], 0.05, 0.18],
];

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
  // The small arc: an unseen spawner somewhere in the volume; at its birth a fixed fork of tapered blades grows from
  // one joint: an upper stem, a lower leg bent the other way and a short side branch (dark rim copy under each blade).
  em({
    id: 'arc', lifetime: 0.11, size: 0.01, maxParticles: 3, bursts: strikeBursts,
    shape: { type: 'sphere', radius: 0.7 }, speed: 0, velocity: [-4.9, -7.1, 0],
    subEmitters: SEGMENTS.flatMap(([id]) => [{ trigger: 'birth' as const, emitter: `${id}_rim` }, { trigger: 'birth' as const, emitter: id }])
      .concat([{ trigger: 'death', emitter: 'crackle' }]),
    colorOverLifetime: bandsAt([[0, p[2], 0]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  ...SEGMENTS.flatMap(([id, velocity, size, life]) => [
    em({
      id: `${id}_rim`, sub: true, phase: undefined, loop: false, lifetime: life, size: size * 1.8, maxParticles: 3,
      bursts: [{ time: 0, count: 1 }], velocity, speed: 0,
      colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.3, p[0], 0.25], [0.45, p[0], 0.8], [0.75, p[1], 0.35]]),
      render: { mode: 'stretched', stretch: 1.4, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id, sub: true, phase: undefined, loop: false, lifetime: life, size, maxParticles: 3,
      bursts: [{ time: 0, count: 1 }], velocity, speed: 0,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 0.3], [0.45, p[3], 1], [0.75, p[2], 0.5]]),
      render: { mode: 'stretched', stretch: 1.4, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ]),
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
