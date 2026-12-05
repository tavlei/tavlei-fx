// celebration/confetti, toon (neutral; damage tier): a party popper going off at the ground. Anticipation: a slate bulb
// swells at the mouth. Pop: a four-point flash over a dark backing star, a few spark streaks and a puff, and a fountain of
// flat paper pieces (square cards and curled streamers in four value bands: near-white, pale, slate, dark slate) bursts
// up. At the top of their throw each piece hands over to a fluttering twin (a sub emitter on its death) that sinks
// slowly, sways on noise and flips (its size snaps thin and back, out of step with the others), then fades.
// Paper has no drag in FXIR, so the slow fall is that hand-over, not physics. Neutral: the taxonomy slate ramp, value
// bands instead of hues. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of neutral, dark to light. */
const P: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
const SMOKE = ['#6b6b73', '#4a4a52'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** The pop (after the bulb anticipation). */
const POP = 0.14;
const END = 2.0;
/** One inner cell of a 4 x 4 sheet over `disc`: a quad mesh draws one flat colour with square corners (a paper card). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'puff' | 'crescent' | 'streak', mode: 'billboard' | 'stretched' = 'billboard', stretch?: number) =>
  ({ mode, ...(stretch ? { stretch } : {}), texture, blend: 'alpha' as const, intensity: 1 });
/** A flat paper card: a quad tumbled to a random 3D angle, so some face the camera and some are thin edge-on slivers. */
const card = { textureSheet: FLAT, rotation3d: [[0, 360], [0, 360], [0, 360]] as [[number, number], [number, number], [number, number]],
  render: { mode: 'mesh' as const, mesh: { procedural: 'quad' as const }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const } };
const streamer = { rotation: [0, 360] as [number, number], render: sprite('crescent') };

/** Flip: the piece snaps thin and back (a card turning over), twice per life at its own pace. */
const FLIP_A: [number, number][] = [[0, 1], [0.14, 0.25], [0.28, 1], [0.5, 0.95], [0.64, 0.25], [0.78, 1], [0.92, 0.9], [1, 0.6]];
const FLIP_B: [number, number][] = [[0, 0.5], [0.1, 1], [0.32, 1], [0.44, 0.2], [0.56, 1], [0.8, 0.95], [0.9, 0.3], [1, 0.5]];

type Kind = 'card' | 'streamer';
/** A paper group: a rising piece thrown up by the pop and its fluttering twin spawned where it dies. */
function paper(id: string, kind: Kind, colors: [string, string], count: number, size: [number, number], flip: [number, number][]): Emitter[] {
  const look = kind === 'card' ? card : streamer;
  return [
    em({
      id: `${id}_fall`, sub: true, lifetime: [1.1, 1.45], size, maxParticles: count + 4, ...look,
      velocity: [0, -0.85, 0], gravity: 0.2, speed: [0.05, 0.25], shape: { type: 'sphere', radius: 0.02 },
      noise: { strength: 0.7, frequency: 1.4, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: bandsAt([[0, colors[0], 1], [0.55, colors[1], 1], [0.86, colors[1], 0.55]]),
      sizeOverLifetime: flip,
    }),
    em({
      id, phase: 'impact', lifetime: [0.42, 0.58], size, maxParticles: count + 4, bursts: [{ time: 0, count }], ...look,
      speed: [0.7, 1.9], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 5.6, 0], gravity: 9.5,
      subEmitters: [{ trigger: 'death', emitter: `${id}_fall` }],
      colorOverLifetime: bandsAt([[0, colors[0], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.25], [0.3, 1], [0.6, 0.35], [0.8, 1], [1, 1]],
    }),
  ];
}

// Draw order is emitter order (one order): puff and bulb behind, dark paper first, light paper over it, flash on top.
const emitters: Emitter[] = [
  // Anticipation: a slate bulb swells at the popper mouth, then bursts with the pop.
  em({
    id: 'bulb', phase: 'anticipation', lifetime: POP + 0.04, size: 0.34,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.55, P[2], 1], [0.8, P[3], 1]]),
    sizeOverLifetime: [[0, 0.35], [0.6, 0.75], [0.78, 1.2], [1, 0.2]],
    render: sprite('disc'),
  }),
  // Pop puff: a few slate puffs at the mouth, lower value than any paper.
  em({
    id: 'puff', phase: 'impact', lifetime: [0.36, 0.46], size: [0.24, 0.3], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    speed: [0.5, 0.9], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 0.5, 0], rotation: [0, 360], gravity: 1,
    colorOverLifetime: bandsAt([[0, P[2], 0.85], [0.3, SMOKE[0], 0.7], [0.65, SMOKE[1], 0.4]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.25]],
    render: sprite('puff'),
  }),
  ...paper('cards_dark', 'card', [P[1], P[1]], 18, [0.1, 0.13], FLIP_A),
  ...paper('streamers_slate', 'streamer', [P[2], P[1]], 8, [0.13, 0.17], FLIP_B),
  ...paper('cards_slate', 'card', [P[2], P[1]], 16, [0.1, 0.13], FLIP_B),
  ...paper('streamers_pale', 'streamer', [P[4], P[2]], 8, [0.13, 0.17], FLIP_A),
  ...paper('cards_pale', 'card', [P[3], P[2]], 10, [0.09, 0.12], FLIP_A),
  ...paper('cards_white', 'card', [P[4], P[3]], 10, [0.09, 0.12], FLIP_B),
  // Pop sparks: short streaks shot up with the paper, white then pale, gone before the paper turns.
  em({
    id: 'pop_sparks', phase: 'impact', lifetime: [0.2, 0.28], size: [0.07, 0.09], maxParticles: 10, bursts: [{ time: 0, count: 7 }],
    speed: [0.6, 1.4], shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 6, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: sprite('streak', 'stretched', 0.05),
  }),
  // Pop flash: a four-point star over a darker backing star, popped past full size, gone first.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.16, size: 0.95,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.6, P[1], 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [1, 0.2]],
    render: sprite('star'),
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.16, size: 0.72,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.6, P[3], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [1, 0.2]],
    render: sprite('star'),
  }),
];

export default defineEffect({
  id: 'celebration/confetti',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: POP },
    { name: 'impact', start: POP, end: 0.6 },
    { name: 'linger', start: 0.6, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
