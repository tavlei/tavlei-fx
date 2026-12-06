// celebration/confetti, toon (neutral; damage tier): a party popper going off at the ground. Anticipation: a cream bulb
// swells at the mouth. Pop: a gold four-point flash over a dark amber backing star, a few gold spark streaks and a pale
// puff, and a fountain of flat paper bursts up: square cards in cyan and magenta with a yellow accent, tumbled to random
// 3D angles, and long outlined paper ribbons that drop behind them. At the top of its throw each piece hands over to a falling twin (a sub
// emitter on its death) that falls, sways on noise and flips (its size snaps thin and back, out of step, and it shows its
// darker back band as it turns), then fades out before the end. Paper has no drag in FXIR, so the slow fall is that
// hand-over; then gravity pulls the cloud down. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Paper hues: [face, back band]. Saturated toon colours; the back is the same hue two steps darker. */
const HUES = {
  cyan: ['#38c8f2', '#13568a'],
  magenta: ['#f24ab4', '#78185e'],
  yellow: ['#ffc21a', '#9a5c0c'],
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

type V3R = [number, number];
type V3 = [number, number, number];
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'puff' | 'streak', mode: 'billboard' | 'stretched' = 'billboard', stretch?: number) =>
  ({ mode, ...(stretch ? { stretch } : {}), texture, blend: 'alpha' as const, intensity: 1 });
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>) =>
  ({ mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const });
const QUAD = { procedural: 'quad' as const };

/** Flip: the piece snaps thin and back (a card turning over), twice per life at its own pace. */
const FLIPS: [number, number][][] = [
  [[0, 1], [0.14, 0.25], [0.28, 1], [0.5, 0.95], [0.64, 0.25], [0.78, 1], [0.92, 0.9], [1, 0.6]],
  [[0, 0.5], [0.1, 1], [0.32, 1], [0.44, 0.2], [0.56, 1], [0.8, 0.95], [0.9, 0.3], [1, 0.5]],
  [[0, 0.8], [0.22, 1], [0.34, 0.3], [0.46, 1], [0.7, 1], [0.82, 0.25], [0.94, 1], [1, 0.9]],
];
const RISE: [number, number][] = [[0, 0.3], [0.12, 1.25], [0.3, 1], [0.6, 0.35], [0.8, 1], [1, 1]];

type Piece = { id: string; hue: Hue; count: number; size: number; flip: number; turn: number };

/** A paper group: rising pieces thrown up by the pop; each death fires a falling twin that sinks, sways on noise and
 * flips. Two-tone paper: the face hue, and the darker back band once as the piece turns over (`turn`, staggered per
 * group so the cloud never darkens at once). */
function paper(p: Piece): Emitter[] {
  const [face, back] = HUES[p.hue];
  const look = { textureSheet: FLAT, rotation3d: [[0, 360], [0, 360], [0, 360]] as [V3R, V3R, V3R] };
  return [
    em({
      id: `${p.id}_fall`, sub: true, lifetime: [0.95, 1.05], size: p.size, maxParticles: p.count + 2, ...look,
      speed: [0.15, 0.45], shape: { type: 'sphere', radius: 0.03 }, velocity: [0, -0.5, 0], gravity: 2.2,
      noise: { strength: 0.3, frequency: 1.7, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: bandsAt([[0, face, 1], [p.turn, back, 1], [p.turn + 0.14, face, 1], [0.76, face, 0.4]]),
      sizeOverLifetime: FLIPS[p.flip]!,
      render: meshRender(QUAD),
    }),
    em({
      id: p.id, phase: 'impact', lifetime: [0.46, 0.55], size: p.size, maxParticles: p.count + 2, bursts: [{ time: 0, count: p.count }], ...look,
      speed: [0.7, 1.9], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 5.6, 0], gravity: 9.5,
      subEmitters: [{ trigger: 'death', emitter: `${p.id}_fall` }],
      colorOverLifetime: bandsAt([[0, face, 1], [0.6, back, 1], [0.8, face, 1]]), sizeOverLifetime: RISE,
      render: meshRender(QUAD),
    }),
  ];
}

const CARD = 0.12;
/** Two main hues (cyan, magenta) and one accent (yellow), fewer pieces of the accent. */
const PIECES: Piece[] = [
  { id: 'cyan_a', hue: 'cyan', count: 12, size: CARD, flip: 0, turn: 0.18 },
  { id: 'magenta_a', hue: 'magenta', count: 12, size: CARD, flip: 1, turn: 0.3 },
  { id: 'cyan_b', hue: 'cyan', count: 9, size: CARD * 0.85, flip: 2, turn: 0.42 },
  { id: 'magenta_b', hue: 'magenta', count: 9, size: CARD * 0.85, flip: 0, turn: 0.24 },
  { id: 'yellow_a', hue: 'yellow', count: 9, size: CARD * 0.9, flip: 1, turn: 0.36 },
];

/** A long paper ribbon: a thin arc of a big circle (nearly straight, pointed ends). Its outline is the same arc, wider.
 * Both bands are sub emitters fired at one seed's death with fixed size, tilt, drift and life (no noise, no random), so
 * they stay one stroke as the ribbon drops under gravity. */
const RIBBON = (width: number) => ({ procedural: 'crescent' as const, radius: 1, width, arc: 30, segments: 16 });
type Ribbon = { id: string; hue: Hue; count: number; yaw: number; tip: number; drift: number; life: number };
const RIBBON_SIZE = 0.8;
function ribbon(r: Ribbon): Emitter[] {
  const [face, back] = HUES[r.hue];
  const fall = { lifetime: r.life, size: RIBBON_SIZE, maxParticles: r.count + 1, rotation3d: [90 + r.tip, r.yaw, 0] as V3,
    velocity: [r.drift, -0.3, 0] as V3, gravity: 1.9 };
  const fade = (c: string) => bandsAt([[0, c, 1], [0.7, c, 0.75], [0.86, c, 0.35]]);
  return [
    em({ id: `${r.id}_seed`, phase: 'impact', lifetime: [0.44, 0.53], size: 0.01, maxParticles: r.count + 1,
      bursts: [{ time: 0.02, count: r.count }], speed: [0.6, 1.6], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, 5.4, 0], gravity: 9.5,
      subEmitters: [{ trigger: 'death', emitter: `${r.id}_back` }, { trigger: 'death', emitter: r.id }],
      colorOverLifetime: [{ t: 0, color: face, a: 0 }, { t: 1, color: face, a: 0 }], render: meshRender(QUAD) }),
    em({ id: `${r.id}_back`, sub: true, ...fall, colorOverLifetime: fade(back), render: meshRender(RIBBON(0.17)) }),
    em({ id: r.id, sub: true, ...fall, colorOverLifetime: fade(face), render: meshRender(RIBBON(0.09)) }),
  ];
}
const RIBBONS: Ribbon[] = [
  { id: 'ribbon_cyan', hue: 'cyan', count: 3, yaw: 60, tip: 15, drift: 0.25, life: 1.0 },
  { id: 'ribbon_magenta', hue: 'magenta', count: 3, yaw: 125, tip: -20, drift: -0.22, life: 1.05 },
  { id: 'ribbon_yellow', hue: 'yellow', count: 2, yaw: 15, tip: 25, drift: 0.12, life: 0.95 },
  { id: 'ribbon_cyan2', hue: 'cyan', count: 2, yaw: 160, tip: -10, drift: -0.15, life: 1.02 },
];

// Draw order is emitter order (one order): bulb, puff, ribbons behind the flakes, sparks, flash on top.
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
  ...RIBBONS.flatMap(ribbon),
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
