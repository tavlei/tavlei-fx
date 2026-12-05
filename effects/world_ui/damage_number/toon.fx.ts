// world_ui/damage_number, toon, neutral (idle): big bold damage numbers pop over a unit, one after another ("17", then
// "74"), each near the middle of the view. Every numeral is drawn in seven-segment bars, each bar three nested square
// tubes in hard toon bands: a dark cool-slate outline, a mid slate-blue body and a thin near-white core, so it reads on
// dark and light ground alike. A number pops in with a squash and stretch (vertical bars stretch, horizontal bars
// squash less; overshoot, undershoot, settle), its body flashing near-white on the peak, the brightest frame. Then it
// settles to slate-blue, rises and slows, and fades out over its last three frames while it shrinks in steps.
// Behind each pop (secondary): fast slate speed ticks flung out past the numeral and a few star sparks that arc down;
// residue: small slate motes drift up after it. Outro: the last number fades; a few motes lift; nothing new pops.
//
// How a bar is placed: an unseen carrier flies from the unit to the bar's centre in SEED seconds (`carry`) and fires
// its death sub emitters there: two half tubes pointing opposite ways from the centre per band, so the scale pop grows
// every bar about its own centre. All bars of a number share one launch time, rise velocity and gravity, so the
// numeral moves as one piece. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** Cool slate ramp (not pure grey): outline, deep, mid slate-blue, light, near-white. */
const S = ['#222a3b', '#4a5a7a', '#6f86b0', '#b8c7e2', '#f3f7fd'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 2.5;
const END = 3.0;
/** Carrier flight time (s). */
const SEED = 0.05;
/** Life of a number (s): seven render frames (frames every 0.25 s), so the "74" (popped at 1.25 s) still shows,
 * faint and small, on the last frame; the falloff spans three frames (life 0.61, 0.76, 0.90). */
const LIFE = 1.75;
/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Seven-segment half height (m) and the half widths of the outline, body and core tubes. */
const L = 0.6;
const R_LINE = 0.115;
const R_BODY = 0.08;
const R_CORE = 0.024;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

/** Segment centres of a seven-segment cell with its left edge at `x0` (y from -L to +L); v = vertical. */
type Seg = { x: number; y: number; v: boolean };
const SEG = (x0: number): Record<string, Seg> => ({
  a: { x: x0 + L / 2, y: L, v: false },
  b: { x: x0 + L, y: L / 2, v: true },
  c: { x: x0 + L, y: -L / 2, v: true },
  d: { x: x0 + L / 2, y: -L, v: false },
  e: { x: x0, y: -L / 2, v: true },
  f: { x: x0, y: L / 2, v: true },
  g: { x: x0 + L / 2, y: 0, v: false },
});
const digit = (x0: number, segs: string) => [...segs].map((k) => SEG(x0)[k]!);
const centred = (segs: Seg[], w: number) => segs.map((s) => ({ ...s, x: s.x - w / 2 }));

/** A number: where it pops (relative to the unit centre), when it pops, and its segments (number-local). */
type Num = { id: string; at: Vec3; times: number[]; segs: Seg[] };
const NUMS: Num[] = [
  // "17": a 1 (b, c of a cell at -L), then a 7 (a, b, c).
  { id: 'a', at: [-0.68, -0.05, 0], times: [0], segs: centred([...digit(-L, 'bc'), ...digit(0.7 * L, 'abc')], 1.7 * L) },
  // "74": a 7, then a 4 (f, g, b, c).
  { id: 'b', at: [0.66, -0.75, 0], times: [1.25], segs: centred([...digit(0, 'abc'), ...digit(1.55 * L, 'fgbc')], 2.55 * L) },
];
const RISE = 1.0;
const SLOW = 0.7;

/** Peak of the pop at 0.045 of the life (the first render frame after a pop, which comes SEED after the burst).
 * Vertical bars stretch, horizontal bars squash (grow less), then they swap on the rebound and settle; over the last
 * three frames the number shrinks in steps as it fades. */
const POP_V: [number, number][] = [[0, 0.3], [0.045, 1.27], [0.1, 0.88], [0.17, 1.05], [0.24, 1], [0.56, 1], [0.61, 0.93], [0.76, 0.78], [0.9, 0.58], [1, 0.45]];
const POP_H: [number, number][] = [[0, 0.3], [0.045, 1.16], [0.1, 1.02], [0.17, 0.98], [0.24, 1], [0.56, 1], [0.61, 0.93], [0.76, 0.78], [0.9, 0.58], [1, 0.45]];
/** Falloff over the last three render frames: the value steps down (darker body, light core) and goes slightly
 * see-through at 0.58, the outline follows at 0.7, and from 0.8 all of it is faint while it shrinks. Opaque before
 * that: overlapping tube halves would show darker joints under a long alpha fade. */
const LOOK = {
  // Peak: light slate-blue body with a white core (brightest frame), then the mid slate-blue body.
  line: bandsAt([[0, S[0], 1], [0.7, S[0], 0.7], [0.85, S[0], 0.3]]),
  body: bandsAt([[0, '#d6e1f3', 1], [0.14, S[2], 1], [0.58, S[1], 0.8], [0.8, S[1], 0.25]]),
  core: bandsAt([[0, '#ffffff', 1], [0.17, S[4], 1], [0.58, S[3], 0.8], [0.8, S[3], 0.25]]),
};
const R = { line: R_LINE, body: R_BODY, core: R_CORE } as const;
const ORDER = { line: 1, body: 2, core: 3 } as const;
type Band = keyof typeof R;
const BANDS: Band[] = ['line', 'body', 'core'];

/** Half-segment tubes: a square tube from a segment centre out along `z` degrees about Z (0 = up, 180 = down, 90 =
 * left, -90 = right). Every segment is two halves (so the pop grows it about its centre); one emitter per direction and
 * band, fired by every segment carrier. */
const DIRS = { up: 0, down: 180, left: 90, right: -90 } as const;
const half = (band: Band, dir: keyof typeof DIRS): Emitter => {
  const r = R[band];
  // The core stops short of the bar ends so the body caps it; the outline caps the body.
  const len = band === 'core' ? L / 2 - 0.02 : L / 2 + r;
  return em({
    id: `${band}_${dir}`, sub: true, lifetime: LIFE, size: 1, maxParticles: 24, bursts: [{ time: 0, count: 1 }],
    velocity: [0, RISE, 0], gravity: SLOW, rotation3d: [0, 0, DIRS[dir]], textureSheet: FLAT,
    colorOverLifetime: LOOK[band], sizeOverLifetime: dir === 'up' || dir === 'down' ? POP_V : POP_H,
    render: {
      mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: r, radiusTop: r, height: len, segments: 4 },
      texture: 'disc', blend: 'alpha', intensity: 1, order: ORDER[band],
    },
  });
};
const segSubs = (s: Seg) => BANDS.flatMap((b) => (s.v ? ['up', 'down'] : ['left', 'right']).map((d) => `${b}_${d}`));

/** An unseen carrier to `offset` from the unit centre that fires `subs` there on death, at each of `times`. */
const carrier = (id: string, offset: Vec3, times: number[], subs: string[]): Emitter => em({
  id, phase: 'loop', loop: true, lifetime: SEED, size: 0.001, maxParticles: 4, velocity: carry(offset, SEED),
  bursts: times.map((time) => ({ time, count: 1 })), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  colorOverLifetime: bandsAt([[0, S[4], 0]]),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** The pop's secondary and residue layers: speed ticks, star sparks, motes. All sit under the numeral (order 0). */
const HIT: Emitter[] = [
  em({
    // Speed ticks: fast short slate dashes flung out past the numeral, gone after a frame or two.
    id: 'ticks', sub: true, lifetime: [0.2, 0.24], size: 0.13, speed: [8.5, 10], maxParticles: 24,
    shape: { type: 'sphere', radius: 0.45 }, bursts: [{ time: 0, count: 9 }],
    colorOverLifetime: bandsAt([[0, S[2], 1], [0.5, S[1], 1], [0.8, S[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.85], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    // Star sparks flicked up and out of the pop; they arc down and step darker.
    id: 'sparks', sub: true, lifetime: [0.45, 0.55], size: [0.18, 0.24], speed: [1.2, 1.8], maxParticles: 16,
    rotation: [-30, 30], shape: { type: 'sphere', radius: 0.65 }, velocity: [0, 1.0, 0], gravity: 2.2,
    bursts: [{ time: 0, count: 6 }],
    colorOverLifetime: bandsAt([[0, S[3], 1], [0.25, S[2], 1], [0.6, S[1], 1], [0.85, S[1], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.12, 1.25], [0.5, 0.95], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    // Residue: small slate motes drift up after the number has gone by.
    id: 'motes', sub: true, lifetime: [1.2, 1.5], size: [0.06, 0.085], speed: [0.1, 0.3], maxParticles: 16,
    shape: { type: 'sphere', radius: 0.6 }, velocity: [0, 0.55, 0], bursts: [{ time: 0, count: 6 }],
    colorOverLifetime: bandsAt([[0, S[2], 1], [0.55, S[1], 1], [0.8, S[1], 0.5]]),
    sizeOverLifetime: [[0, 0], [0.3, 0], [0.38, 1.1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

const emitters: Emitter[] = [
  // Carriers first (unseen), then the secondary layers (order 0), outline (1), body (2), core (3) tubes.
  ...NUMS.flatMap((n) => [
    carrier(`${n.id}_hit`, n.at, n.times, HIT.map((e) => e.id)),
    ...n.segs.map((s, i) => carrier(`${n.id}${i}`, [n.at[0] + s.x, n.at[1] + s.y, 0], n.times, segSubs(s))),
  ]),
  ...HIT,
  ...BANDS.flatMap((b) => (['up', 'down', 'left', 'right'] as const).map((d) => half(b, d))),
  em({
    // Outro: a last few slate motes lift where the numbers were.
    id: 'outro_motes', phase: 'outro', lifetime: [0.4, 0.5], size: [0.045, 0.06], maxParticles: 6,
    shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 0.5, 0], bursts: [{ time: 0, count: 4 }],
    colorOverLifetime: bandsAt([[0, S[3], 0.9], [0.6, S[2], 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'world_ui/damage_number',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
