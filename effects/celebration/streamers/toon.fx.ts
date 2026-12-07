// celebration/streamers, toon (neutral; damage tier): two party poppers go off on either side and shoot curled paper
// streamers up and inward. Anticipation: a cream bulb swells at each popper mouth. Pop: a gold four-point flash over a
// dark amber backing star at each mouth, a few gold spark streaks, and a fan of long paper tails shoots up (stretched
// streaks in cyan, magenta and a yellow accent) that shrink as they slow. At the top the tails hand over to curled
// ribbons (a 270 degree paper curl with a darker outline band) that pop open past their size, then fall, drift and
// twist (the curl snaps thin and back, out of step) and fade in bands before the end. Paper has no drag in FXIR, so
// the slow fall is the hand-over to a low-gravity curl. Sides come from unseen carriers (one level of sub emitters).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Paper hues: [face, back band]. Saturated toon colours; the back is the same hue two steps darker. */
const HUES = {
  cyan: ['#38c8f2', '#13568a'],
  magenta: ['#f24ab4', '#78185e'],
  yellow: ['#ffc21a', '#9a5c0c'],
} as const;
type Hue = keyof typeof HUES;
/** Warm pop accents (flash, sparks, bulb): dark to light. */
const GOLD = ['#7a3a0a', '#e08a1a', '#ffc93a', '#fff0b8'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, GOLD[3], 0]]);

/** The pop (after the bulb anticipation), the hand-over to curls, the end. */
const POP = 0.12;
const RISE = 0.42;
const END = 2.4;
/** Carrier life (s): an unseen particle that flies to a point and fires its sub emitters there on death. */
const SEED = 0.05;
/** Popper mouths sit SIDE m left and right of the source. */
const SIDE = 0.95;
const SIDES = [
  { s: 'l', x: -SIDE },
  { s: 'r', x: SIDE },
] as const;

type V3 = [number, number, number];
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'streak', mode: 'billboard' | 'stretched' = 'billboard', stretch?: number) =>
  ({ mode, ...(stretch ? { stretch } : {}), texture, blend: 'alpha' as const, intensity: 1 });
/** One inner cell of a 4 x 4 sheet over `disc`: a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const meshRender = (mesh: NonNullable<Emitter['render']['mesh']>) =>
  ({ mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const });

/** An unseen carrier: flies `to` from the source in SEED s and fires `subs` there, `time` s into `phase`. */
const carrier = (id: string, phase: string, time: number, to: V3, subs: string[], count = 1, spread = 0): Emitter => em({
  id, phase, lifetime: SEED, size: 0.001, maxParticles: count + 1, bursts: [{ time, count }],
  shape: spread ? { type: 'sphere', radius: spread } : { type: 'point' }, velocity: carry(to, SEED),
  colorOverLifetime: HIDDEN, subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
});

// ---- the poppers (per side) ----
/** Mouth pieces fired by the side carriers: bulb (anticipation), then flash, sparks and paper tails on the pop. */
function mouth(s: 'l' | 'r', x: number): Emitter[] {
  const inward = -Math.sign(x);
  const tail = (hue: Hue, count: number, size: [number, number]): Emitter => em({
    id: `tail_${hue}_${s}`, sub: true, lifetime: [RISE - 0.04, RISE], size, maxParticles: count + 2, bursts: [{ time: 0, count }],
    shape: { type: 'sphere', radius: 0.05 }, speed: [0.3, 1.1], velocity: [inward * 1.35, 5.7, 0], gravity: 9,
    colorOverLifetime: bandsAt([[0, HUES[hue][0], 1], [0.55, HUES[hue][1], 1], [0.7, HUES[hue][0], 1], [0.9, HUES[hue][0], 0.75]]),
    sizeOverLifetime: [[0, 0.4], [0.12, 1.25], [0.5, 1], [1, 0.6]],
    render: sprite('streak', 'stretched', 0.07),
  });
  return [
    carrier(`bulb_seed_${s}`, 'anticipation', 0, [x, 0, 0], [`bulb_${s}`]),
    carrier(`pop_seed_${s}`, 'anticipation', POP - SEED, [x, 0, 0], [`flash_back_${s}`, `tail_cyan_${s}`, `tail_magenta_${s}`, `tail_yellow_${s}`, `sparks_${s}`, `flash_${s}`]),
    em({
      id: `bulb_${s}`, sub: true, lifetime: POP - SEED + 0.05, size: 0.3,
      colorOverLifetime: bandsAt([[0, GOLD[1], 1], [0.5, GOLD[2], 1], [0.78, GOLD[3], 1]]),
      sizeOverLifetime: [[0, 0.35], [0.6, 0.8], [0.8, 1.2], [1, 0.3]],
      render: sprite('disc'),
    }),
    em({
      id: `flash_back_${s}`, sub: true, lifetime: 0.26, size: 0.78, rotation: [-12, 12],
      colorOverLifetime: bandsAt([[0, GOLD[0], 1], [0.55, GOLD[0], 0.55]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 0.7], [1, 0.15]],
      render: sprite('star'),
    }),
    tail('cyan', 5, [0.13, 0.16]),
    tail('magenta', 5, [0.13, 0.16]),
    tail('yellow', 3, [0.11, 0.14]),
    em({
      id: `sparks_${s}`, sub: true, lifetime: [0.22, 0.3], size: [0.07, 0.09], maxParticles: 9, bursts: [{ time: 0, count: 7 }],
      shape: { type: 'sphere', radius: 0.04 }, speed: [0.8, 1.8], velocity: [inward * 1.2, 5.5, 0], gravity: 5,
      colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.5, GOLD[2], 1], [0.8, GOLD[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
      render: sprite('streak', 'stretched', 0.05),
    }),
    em({
      id: `flash_${s}`, sub: true, lifetime: 0.26, size: 0.56, rotation: [-12, 12],
      colorOverLifetime: bandsAt([[0, GOLD[3], 1], [0.45, GOLD[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.6, 0.7], [1, 0.15]],
      render: sprite('star'),
    }),
  ];
}

// ---- the curls ----
/** A curled paper ribbon: 270 degrees of a small circle, a darker outline band one step wider all round. */
const CURL_R = 0.15;
const CURL_W = 0.045;
const PAD = 0.018;
const CURL = { procedural: 'crescent' as const, radius: CURL_R, width: CURL_W, arc: 270, segments: 24 };
const CURL_INK = { procedural: 'crescent' as const, radius: CURL_R + PAD, width: CURL_W + 2 * PAD, arc: 282, segments: 24 };
/** Twist: the curl snaps thin and back (paper turning edge-on), at its own pace per group. */
const TWISTS: [number, number][][] = [
  [[0, 0.3], [0.08, 1.25], [0.16, 1], [0.34, 1], [0.42, 0.3], [0.5, 1], [0.72, 1], [0.8, 0.35], [0.88, 1], [1, 0.8]],
  [[0, 0.3], [0.08, 1.2], [0.16, 1], [0.26, 0.35], [0.34, 1], [0.58, 1], [0.66, 0.3], [0.74, 1], [1, 0.9]],
  [[0, 0.3], [0.08, 1.25], [0.16, 1], [0.48, 1], [0.56, 0.3], [0.64, 1], [0.86, 0.4], [0.94, 1], [1, 0.9]],
];
type Curl = { id: string; hue: Hue; top: V3; tilt: V3; drift: number; gravity: number; life: number; twist: number };
/** Curls are born where the tails top out: one unseen carrier per curl flies there from the source just before the
 * hand-over. Face and outline are fired from the same carrier with fixed size, tilt, drift and life, so they stay one
 * shape; every curl has its own tilt, so no two read as copies. */
function curl(k: Curl): Emitter[] {
  const [face, back] = HUES[k.hue];
  const fall = {
    sub: true, lifetime: k.life, size: 1, maxParticles: 2, rotation3d: k.tilt, textureSheet: FLAT,
    velocity: [k.drift, -0.3, 0] as V3, gravity: k.gravity, sizeOverLifetime: TWISTS[k.twist]!,
  };
  const fade = (col: string) => bandsAt([[0, col, 1], [0.72, col, 0.7], [0.86, col, 0.32]]);
  return [
    carrier(`${k.id}_seed`, 'impact', RISE - 0.04 - SEED, k.top, [`${k.id}_ink`, k.id]),
    em({ id: `${k.id}_ink`, ...fall, colorOverLifetime: fade(back), render: meshRender(CURL_INK) }),
    em({ id: k.id, ...fall, colorOverLifetime: fade(face), render: meshRender(CURL) }),
  ];
}
/** Fixed pseudo-random in [0, 1) (art spread, not physics): the same curls on every build. */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, t: number) => +(a + (b - a) * t).toFixed(3);
/** Seven curls per side: cyan and magenta lead, one yellow accent; spread across the side, high to low. */
const CURL_HUES: Hue[] = ['cyan', 'magenta', 'cyan', 'yellow', 'magenta', 'cyan', 'magenta'];
const CURLS: Curl[] = SIDES.flatMap(({ s, x }, si) => CURL_HUES.map((hue, j): Curl => {
  const i = si * 7 + j;
  const side = Math.sign(x);
  return {
    id: `curl_${s}${j}`, hue,
    top: [side * lerp(0.15, 1.05, (j + rnd(i, 1)) / 7), lerp(1.3, 1.95, rnd(i, 2)), lerp(-0.25, 0.25, rnd(i, 3))],
    tilt: [lerp(70, 110, rnd(i, 4)), lerp(-35, 35, rnd(i, 5)) + (rnd(i, 6) < 0.5 ? 0 : 180), lerp(0, 360, rnd(i, 7))],
    drift: side * lerp(-0.2, 0.55, rnd(i, 8)), gravity: lerp(0.95, 1.6, rnd(i, 9)), life: lerp(1.62, 1.8, rnd(i, 10)),
    twist: i % 3,
  };
}));

// Draw order is emitter order (one order): bulbs, backing stars, tails, curls, sparks, flash on top.
const pop = SIDES.flatMap(({ s, x }) => mouth(s, x));
const at = (pre: string) => pop.filter((e) => e.id.startsWith(pre));
const emitters: Emitter[] = [
  ...at('bulb_seed'), ...at('pop_seed'), ...pop.filter((e) => e.sub && e.id.startsWith('bulb_')), ...at('flash_back'), ...at('tail_'),
  ...CURLS.flatMap(curl),
  ...at('sparks_'), ...at('flash_r'), ...at('flash_l'),
];

export default defineEffect({
  id: 'celebration/streamers',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: POP },
    { name: 'impact', start: POP, end: POP + RISE },
    { name: 'linger', start: POP + RISE, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
