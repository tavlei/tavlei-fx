// screen/speed_lines, toon (neutral; basic): manga speed lines for a dash or sprint. Long tapered lines reach in from
// every edge of the view toward a clear centre, each an ice-blue stroke with a steel-blue outline band and a white
// core along its thick outer end. A line pops in (one near-white frame, a width overshoot), shoots in fast and
// thins away; the lines fire one after another on fixed slots, so the frame keeps flickering and the loop is
// exact. Intro: every line slams in, in three quick waves, behind a ring closing in from the edges. stop(): the lines thin away
// and one ring opens past the edges. In a game the same layers sit on a camera-facing plane.
// Each line is born where an unseen carrier, sent from the centre of the view, dies (spec/src/bands.ts `carry`): its
// pointed head sits inside the view and its round tail outside (a stretched `streak` along a slow inward drift).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry } from '../../../spec/src/bands';

/** Cool sky ramp (the neutral element's own accent hue): deep navy outline, steel blue, ice body, white core. */
const N = ['#1c2a55', '#34508a', '#a9d4f2', '#e3f3ff', '#ffffff'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.2;
const LOOP_END = 1.32;
const END = 1.6;
const P = LOOP_END - INTRO;

/** The view at the effect plane is about 2.19 m from the centre to an edge and 3.1 m to a corner: tails end outside. */
const OUTER = 4.4;
/** Carrier flight (two simulation steps). */
const CARRY = 0.05;
/** Inward drift of a line (m/s): its tip creeps toward the centre while it lives. */
const DRIFT = 2.2;
const LIFE = 0.32;

/** Line tips (distance from the centre of the view): three lengths. */
const TIPS = [1.45, 1.75, 2.05] as const;
const SLOTS = 30;
const slot = (k: number) => {
  const jitter = [0, 3, -2, 2, -3, 1, -1, 3, -3, 1, -1, 2, -2, 2, -3, 3, -2, 1, -3, 1, -1, 3, 0, -2, 2, -1, 3, -3, 1, -2][k]!;
  const len = [0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 1, 2, 1, 0, 2, 1, 0, 2, 1, 0, 1, 2][k]!;
  const a = (((360 * k) / SLOTS + jitter) * Math.PI) / 180;
  // a scrambled firing order, so neighbours never fire together
  return { dir: [Math.cos(a), Math.sin(a), 0] as const, tip: TIPS[len]!, t: ((k * 11) % SLOTS) / SLOTS };
};

/**
 * Bands of a line, back to front. A stretched `streak` draws its point at the particle (the head, moving in) and its
 * round end at the tail, out past the edge; the quad is `size + speed * stretch` long and the mask a quarter of `size`
 * wide. `lead` moves a band's head in (+) or out (-) from the body's tip: the outline's point wraps the body's, the
 * core starts further out (it runs along the thick outer part only).
 */
const BANDS = [
  { id: 'ol', size: 0.88, lead: 0.08, order: 0, color: bandsAt([[0, N[1], 1], [0.75, N[1], 0.5]]) },
  { id: 'body', size: 0.64, lead: 0, order: 1, color: bandsAt([[0, N[4], 1], [0.14, N[2], 1], [0.75, N[2], 0.5]]) },
  { id: 'core', size: 0.28, lead: -0.6, order: 2, color: bandsAt([[0, N[4], 1], [0.5, N[3], 1], [0.75, N[3], 0.5]]) },
] as const;
/** Width pop: overshoot on the first frames, hold, thin away. */
const POP: [number, number][] = [[0, 0.6], [0.1, 1.2], [0.25, 1], [0.75, 1], [1, 0.55]];

const hidden: Gradient = bandsAt([[0, N[2], 0]]);

/** One line: per band, an unseen carrier flies from the centre to the band's head and fires the band there. */
function line(k: number, phase: 'loop' | 'intro', times: number[], tag: string): Emitter[] {
  const s = slot(k);
  return BANDS.flatMap((b) => {
    const head = s.tip - b.lead;
    const L = OUTER - head;
    const band: Emitter = {
      id: `${tag}${k}_${b.id}`, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 3,
      lifetime: LIFE, speed: 0, size: b.size, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
      velocity: [-s.dir[0] * DRIFT, -s.dir[1] * DRIFT, 0],
      colorOverLifetime: b.color, sizeOverLifetime: POP,
      render: { mode: 'stretched', stretch: (L - b.size) / DRIFT, texture: 'streak', blend: 'alpha', intensity: 1, order: b.order },
    };
    const carrier: Emitter = {
      id: `${tag}${k}_${b.id}_carrier`, phase, anchor: 'source', space: 'world', loop: phase === 'loop', maxParticles: 3,
      lifetime: CARRY, speed: 0, size: 0.05, rate: 0, bursts: times.map((time) => ({ time, count: 1 })), shape: { type: 'point' },
      velocity: carry([s.dir[0] * head, s.dir[1] * head, 0], CARRY),
      colorOverLifetime: hidden, subEmitters: [{ trigger: 'death', emitter: band.id }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    };
    return [carrier, band];
  });
}

const ring = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc`, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const still = { anchor: 'source' as const, space: 'local' as const, shape: { type: 'point' as const }, speed: 0, rate: 0, textureSheet: FLAT };

const emitters: Emitter[] = [
  {
    // Anticipation: a slate ring closes in from past the edges, then thins out over three frames.
    id: 'rush_ring', phase: 'intro', ...still, loop: false, maxParticles: 1, lifetime: 0.3, size: 1,
    bursts: [{ time: 0, count: 1 }], rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: bandsAt([[0, N[2], 1], [0.35, N[1], 0.8], [0.65, N[1], 0.4]]),
    sizeOverLifetime: [[0, 1.35], [0.35, 1.0], [1, 1.12]], render: ring(2.15, 2.4),
  },
  {
    // Outro: one ring opens out past the edges as the lines leave.
    id: 'out_ring', phase: 'outro', ...still, loop: false, maxParticles: 1, lifetime: 0.26, size: 1,
    bursts: [{ time: 0.02, count: 1 }], rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: bandsAt([[0, N[2], 1], [0.35, N[1], 0.75], [0.7, N[1], 0.35]]),
    sizeOverLifetime: [[0, 0.95], [0.4, 1.12], [1, 1.35]], render: ring(2.0, 2.25),
  },
  // Navy outline bands on the rings' inner edge (so they read on a light view too).
  {
    id: 'rush_ring_ol', phase: 'intro', ...still, loop: false, maxParticles: 1, lifetime: 0.3, size: 1,
    bursts: [{ time: 0, count: 1 }], rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: bandsAt([[0, N[0], 1], [0.35, N[0], 0.8], [0.65, N[0], 0.4]]),
    sizeOverLifetime: [[0, 1.35], [0.35, 1.0], [1, 1.12]], render: { ...ring(2.07, 2.15), order: 1 },
  },
  {
    id: 'out_ring_ol', phase: 'outro', ...still, loop: false, maxParticles: 1, lifetime: 0.26, size: 1,
    bursts: [{ time: 0.02, count: 1 }], rotation3d: [[90, 90], [0, 0], [0, 0]],
    colorOverLifetime: bandsAt([[0, N[0], 1], [0.35, N[0], 0.75], [0.7, N[0], 0.35]]),
    sizeOverLifetime: [[0, 0.95], [0.4, 1.12], [1, 1.35]], render: { ...ring(1.92, 2.0), order: 1 },
  },
  // Intro rush: every slot slams in, in three quick waves.
  ...Array.from({ length: SLOTS }, (_, k) => line(k, 'intro', [(k % 3) * 0.035], 'rush')).flat(),
  // Loop: every slot fires three times a period, a third of a period apart.
  ...Array.from({ length: SLOTS }, (_, k) => {
    const t0 = (slot(k).t * P) / 3;
    return line(k, 'loop', [t0, t0 + P / 3, t0 + (2 * P) / 3], 'line');
  }).flat(),
];

export default defineEffect({
  id: 'screen/speed_lines',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
