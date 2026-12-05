// celebration/confetti, toon (neutral; damage tier): a party popper going off at the ground. Anticipation: a cream bulb
// swells at the mouth. Pop: a gold four-point flash over a dark amber backing star, a few gold spark streaks and a pale
// puff, and a fountain of flat paper bursts up: square cards in five saturated toon hues (red, yellow, cyan, magenta,
// green) and a few curled paper strips. At the top of its throw each piece hands over to a falling twin (sub emitters on
// its death) that sinks slowly with a sideways drift and flips (its size snaps thin and back, out of step), then fades.
// Outline: every falling piece is two sub emitters fired at one death point with no randomness (fixed lifetime, speed 0,
// fixed tilt and drift), a darker hue band drawn under (order 0) a slightly smaller face (order 1), so they stay stacked.
// Paper has no drag in FXIR, so the slow fall is that hand-over, not physics. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Paper hues: [face, outline band]. Saturated toon colours; the outline is the same hue two steps darker. */
const HUES = {
  red: ['#ff4d4d', '#8c1a26'],
  yellow: ['#ffd23a', '#9a5c0c'],
  cyan: ['#38c8f2', '#13568a'],
  magenta: ['#f24ab4', '#78185e'],
  green: ['#6ee04a', '#22702a'],
} as const;
type Hue = keyof typeof HUES;
/** Warm pop accents (flash, sparks, bulb) and a pale cool puff. */
const GOLD = ['#7a3a0a', '#e08a1a', '#ffc93a', '#fff0b8'] as const;
const PUFF = ['#c4c8d4', '#8e94a6'] as const;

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
/** One inner cell of a 4 x 4 sheet over `disc`: a mesh draws one flat colour (a paper card with square corners). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

type V3 = [number, number, number];
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'puff' | 'streak', mode: 'billboard' | 'stretched' = 'billboard', stretch?: number) =>
  ({ mode, ...(stretch ? { stretch } : {}), texture, blend: 'alpha' as const, intensity: 1 });
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>, order?: number) =>
  ({ mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order ? { order } : {}) });
const QUAD = { procedural: 'quad' as const };
/** A curled paper strip: a thin arc; its outline is the same arc, wider, so it shows on both edges. */
const curl = (width: number) => ({ procedural: 'crescent' as const, radius: 0.5, width, arc: 210, segments: 24 });

/** Flip: the piece snaps thin and back (a card turning over), twice per life at its own pace. */
const FLIPS: [number, number][][] = [
  [[0, 1], [0.14, 0.25], [0.28, 1], [0.5, 0.95], [0.64, 0.25], [0.78, 1], [0.92, 0.9], [1, 0.6]],
  [[0, 0.5], [0.1, 1], [0.32, 1], [0.44, 0.2], [0.56, 1], [0.8, 0.95], [0.9, 0.3], [1, 0.5]],
  [[0, 0.8], [0.22, 1], [0.34, 0.3], [0.46, 1], [0.7, 1], [0.82, 0.25], [0.94, 1], [1, 0.9]],
];
const RISE: [number, number][] = [[0, 0.3], [0.12, 1.25], [0.3, 1], [0.6, 0.35], [0.8, 1], [1, 1]];

type Piece = { id: string; hue: Hue; count: number; size: number; tilt: V3; drift: number; fall: number; flip: number; strip?: boolean };

/** A paper group: rising pieces thrown up by the pop; each death fires an outline band and a face that fall together. */
function paper(p: Piece): Emitter[] {
  const [face, edge] = HUES[p.hue];
  const fall = { lifetime: p.fall, maxParticles: p.count + 2, rotation3d: p.tilt, velocity: [p.drift, -0.85, 0] as V3, gravity: 0.2,
    sizeOverLifetime: FLIPS[p.flip]!, textureSheet: FLAT };
  const fade = (c: string) => bandsAt([[0, c, 1], [0.86, c, 0.5]]);
  return [
    em({ id: `${p.id}_edge`, sub: true, size: p.strip ? p.size : p.size * 1.32, ...fall, colorOverLifetime: fade(edge),
      render: meshRender(p.strip ? curl(0.3) : QUAD) }),
    em({ id: `${p.id}_face`, sub: true, size: p.size, ...fall, colorOverLifetime: fade(face),
      render: meshRender(p.strip ? curl(0.15) : QUAD, 1) }),
    em({
      id: p.id, phase: 'impact', lifetime: [0.42, 0.58], size: p.size, maxParticles: p.count + 2, bursts: [{ time: 0, count: p.count }],
      textureSheet: FLAT, rotation3d: [[0, 360], [0, 360], [0, 360]],
      speed: [0.7, 1.9], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 5.6, 0], gravity: 9.5,
      subEmitters: [{ trigger: 'death', emitter: `${p.id}_edge` }, { trigger: 'death', emitter: `${p.id}_face` }],
      colorOverLifetime: bandsAt([[0, face, 1]]), sizeOverLifetime: RISE,
      render: meshRender(p.strip ? curl(0.22) : QUAD),
    }),
  ];
}

const CARD = 0.11;
const PIECES: Piece[] = [
  { id: 'red_a', hue: 'red', count: 11, size: CARD, tilt: [20, 35, 10], drift: 0.22, fall: 1.3, flip: 0 },
  { id: 'yellow_a', hue: 'yellow', count: 11, size: CARD, tilt: [-15, -40, 30], drift: -0.24, fall: 1.36, flip: 2 },
  { id: 'cyan_a', hue: 'cyan', count: 11, size: CARD, tilt: [10, -65, -15], drift: 0.18, fall: 1.4, flip: 1 },
  { id: 'magenta_a', hue: 'magenta', count: 11, size: CARD, tilt: [30, -20, 45], drift: -0.16, fall: 1.33, flip: 0 },
  { id: 'green_a', hue: 'green', count: 11, size: CARD, tilt: [-30, -10, 15], drift: 0.2, fall: 1.27, flip: 2 },
  { id: 'strip_yellow', hue: 'yellow', count: 5, size: 0.2, tilt: [70, 30, 20], drift: 0.12, fall: 1.35, flip: 1, strip: true },
  { id: 'strip_cyan', hue: 'cyan', count: 5, size: 0.2, tilt: [60, -50, -30], drift: -0.14, fall: 1.3, flip: 2, strip: true },
];

// Draw order: bulb, puff, paper outlines (order 0), sparks and flash; paper faces on top (order 1).
const emitters: Emitter[] = [
  // Anticipation: a cream bulb swells at the popper mouth, then bursts with the pop.
  em({
    id: 'bulb', phase: 'anticipation', lifetime: POP + 0.04, size: 0.34,
    colorOverLifetime: bandsAt([[0, GOLD[1], 1], [0.55, GOLD[2], 1], [0.8, GOLD[3], 1]]),
    sizeOverLifetime: [[0, 0.35], [0.6, 0.75], [0.78, 1.2], [1, 0.2]],
    render: sprite('disc'),
  }),
  // Pop puff: a few pale cool puffs at the mouth, lower saturation than any paper.
  em({
    id: 'puff', phase: 'impact', lifetime: [0.36, 0.46], size: [0.24, 0.3], maxParticles: 5, bursts: [{ time: 0, count: 4 }],
    speed: [0.5, 0.9], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 0.5, 0], rotation: [0, 360], gravity: 1,
    colorOverLifetime: bandsAt([[0, PUFF[0], 0.85], [0.35, PUFF[1], 0.65], [0.7, PUFF[1], 0.35]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 1.25]],
    render: sprite('puff'),
  }),
  ...PIECES.flatMap(paper),
  // Pop sparks: short gold streaks shot up with the paper, gone before the paper turns.
  em({
    id: 'pop_sparks', phase: 'impact', lifetime: [0.2, 0.28], size: [0.07, 0.09], maxParticles: 10, bursts: [{ time: 0, count: 7 }],
    speed: [0.6, 1.4], shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 6, 0], gravity: 4,
    colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.5, GOLD[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
    render: sprite('streak', 'stretched', 0.05),
  }),
  // Pop flash: a gold four-point star over a dark amber backing star, popped past full size, gone first.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.16, size: 0.8,
    colorOverLifetime: bandsAt([[0, GOLD[0], 1], [0.6, GOLD[0], 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [1, 0.2]],
    render: sprite('star'),
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.16, size: 0.6,
    colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.5, GOLD[2], 1]]),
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
