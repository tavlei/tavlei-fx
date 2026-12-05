// status/shock, toon, lightning: a shocked unit. Loop: thick zigzag bolts crackle over the body in beats with gaps
// (a crackle, a pause, a double crackle...), and on each crackle thin electric rims flash round the whole body. Each bolt is three hard bands: a dark indigo outline, a blue mid band and a
// near-white core, so it reads on light ground too. Pale yellow crackle stars blink on the beats. Proc (the shock starts
// or is re-applied): a zap burst: an outlined six-ray flash pops white for a frame, a cluster of bolts cracks around the
// body and yellow sparks scatter and fall. Outro: one last small dim zap, a last bolt and a light grey-blue haze.
// Basic tier: small, low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// How a bolt is drawn: a stretched streak reaches from the particle back against its velocity, so a 3-segment zigzag
// P0-P1-P2-P3 is an invisible seed born at P1 that spawns (on birth) segment A (P1 back to P0) and B (P1 back to P2),
// then flies to P2 in 1/20 s and spawns (on death) segment C (P2 back to P3): the bolt cracks out in two steps. Segments barely move (0.25 m/s),
// their length is set by `stretch`; outline, mid and core share one path and differ only in width.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of lightning, dark to light. */
const BOLT: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];
/** Pale, low-saturation yellow accent for the crackle sparks. */
const SPARK = ['#fff3c2', '#e6cc6a', '#bfa04a'] as const;
const HAZE = ['#b2b8d8', '#9aa0c2'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

type P2 = [number, number];
/** Zigzag bolt shapes P0..P3 (metres, x right, y up): leaning right, its mirror, and a turned one. Point-symmetric, so
 * a bolt seeded at P1 sits near the body centre. */
const SHAPES: Record<string, [P2, P2, P2, P2]> = {
  r: [[-0.3, 0.3], [0.12, 0.08], [-0.12, -0.08], [0.3, -0.3]],
  l: [[0.3, 0.3], [-0.12, 0.08], [0.12, -0.08], [-0.3, -0.3]],
  t: [[-0.3, -0.3], [-0.08, 0.12], [0.08, -0.12], [0.3, 0.3]],
};
const SEG_SPEED = 0.25;
const SEED_LIFE = 0.05;
const BOLT_LIFE = 0.12;
/** Band widths (quad size; the streak's visible thickness is about a quarter of it). */
const WIDTH = { o: 0.24, m: 0.16, c: 0.075 } as const;
/** Segment texture: `star` stretched is a blade, thick in the middle with sharp points at both ends. */
const SEG_TEX = 'star' as const;

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const len = (v: P2) => Math.hypot(v[0], v[1]);

/** The 9 segment sub emitters of one bolt shape (3 segments x outline / mid / core). */
const segments = (shape: string, p: Palette): Emitter[] => {
  const [p0, p1, p2, p3] = SHAPES[shape]!;
  const segs: [string, P2][] = [['a', sub(p1, p0)], ['b', sub(p1, p2)], ['c', sub(p2, p3)]];
  const bands = {
    o: { order: 0, colors: bandsAt([[0, p[1], 1]]) },
    m: { order: 1, colors: bandsAt([[0, p[2], 1]]) },
    c: { order: 2, colors: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]) },
  };
  return segs.flatMap(([seg, d]) =>
    (['o', 'm', 'c'] as const).map((band) => {
      const l = len(d);
      return em({
        id: `bolt_${shape}_${seg}${band}`, sub: true, lifetime: seg === 'c' ? BOLT_LIFE : BOLT_LIFE + SEED_LIFE, size: WIDTH[band], maxParticles: 8,
        velocity: [(d[0] / l) * SEG_SPEED, (d[1] / l) * SEG_SPEED, 0], bursts: [{ time: 0, count: 1 }],
        colorOverLifetime: bands[band].colors,
        render: { mode: 'stretched', stretch: +((l * 1.1 - WIDTH[band]) / SEG_SPEED).toFixed(3), texture: SEG_TEX, blend: 'alpha',
          intensity: 1, order: bands[band].order },
      });
    }),
  );
};

/** An invisible seed that draws one bolt of `shape` per particle (see the header). */
const seed = (id: string, shape: string, o: Partial<Emitter>): Emitter => {
  const [, p1, p2] = SHAPES[shape]!;
  const d = sub(p2, p1);
  const birth = ['a', 'b'].flatMap((s) => ['o', 'm', 'c'].map((b) => ({ trigger: 'birth' as const, emitter: `bolt_${shape}_${s}${b}` })));
  const death = ['o', 'm', 'c'].map((b) => ({ trigger: 'death' as const, emitter: `bolt_${shape}_c${b}` }));
  return em({
    id, lifetime: SEED_LIFE, size: 0.01, maxParticles: 8, velocity: [d[0] / SEED_LIFE, d[1] / SEED_LIFE, 0],
    subEmitters: [...birth, ...death], colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    ...o,
  });
};

/** Crackle beats over one loop period (s): six crackles of three quick bolts (one per shape), short gaps between. */
const beats = (times: number[]) => times.map((time) => ({ time, count: 1 }));
/** Start of each crackle (the first bolt of each group of three). */
const CRACKLES = [0, 0.35, 0.6, 0.95, 1.3, 1.5];

const build = (p: Palette): Emitter[] => [
  // Body rim flicker: on every crackle two thin electric rims flash round the whole body (upright ring meshes turned
  // away from the camera, so they read as tall ovals hugging the body; each at its own turn), low alpha, two hard
  // bands, gone before the next beat. FLAT holds one opaque cell of the noise sheet, so the ring is drawn flat.
  em({
    id: 'rim', phase: 'loop', loop: true, lifetime: [0.13, 0.18], size: [1.0, 1.12], maxParticles: 4,
    rotation3d: [[80, 100], [0, 0], [35, 75]], bursts: CRACKLES.map((time) => ({ time, count: 2 })),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: 5 },
    colorOverLifetime: bandsAt([[0, p[2], 0.6], [0.4, p[1], 0.5]]),
    sizeOverLifetime: [[0, 0.92], [0.25, 1], [1, 1.03]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.445, outer: 0.5, segments: 48 }, texture: 'disc', blend: 'alpha',
      intensity: 1 },
  }),
  // Outro: a faint grey-blue haze where the charge was.
  em({
    id: 'outro_haze', phase: 'outro', lifetime: [0.5, 0.6], size: [0.16, 0.2], speed: [0.2, 0.4], maxParticles: 4,
    rotation: [0, 360], bursts: [{ time: 0.05, count: 3 }], shape: { type: 'sphere', radius: 0.22 }, velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, HAZE[0], 0.5], [0.6, HAZE[1], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Bolts: the three zigzag shapes crack on the beats (each seed draws one outlined bolt per beat).
  seed('beat_r', 'r', { phase: 'loop', loop: true, shape: { type: 'sphere', radius: 0.1 }, bursts: beats([0, 0.47, 0.6, 1.07, 1.3, 1.62]) }),
  seed('beat_l', 'l', { phase: 'loop', loop: true, shape: { type: 'sphere', radius: 0.1 }, bursts: beats([0.06, 0.35, 0.72, 0.95, 1.36, 1.5]) }),
  seed('beat_t', 't', { phase: 'loop', loop: true, shape: { type: 'sphere', radius: 0.1 }, bursts: beats([0.12, 0.41, 0.66, 1.01, 1.42, 1.56]) }),
  // Proc: a cluster of bolts cracks round the body with the flash.
  seed('zap_r', 'r', { phase: 'proc', shape: { type: 'sphere', radius: 0.3 }, bursts: [{ time: 0.02, count: 2 }] }),
  seed('zap_l', 'l', { phase: 'proc', shape: { type: 'sphere', radius: 0.3 }, bursts: [{ time: 0.02, count: 2 }] }),
  seed('zap_t', 't', { phase: 'proc', shape: { type: 'sphere', radius: 0.3 }, bursts: [{ time: 0.1, count: 1 }] }),
  // Outro: one last bolt.
  seed('outro_bolt', 'l', { phase: 'outro', shape: { type: 'sphere', radius: 0.15 }, bursts: [{ time: 0.12, count: 1 }] }),
  ...['r', 'l', 't'].flatMap((shape) => segments(shape, p)),
  // Crackle: small pale-yellow stars pop on the beats and blink out.
  em({
    id: 'crackle', phase: 'loop', loop: true, lifetime: [0.2, 0.26], size: [0.12, 0.15], maxParticles: 6,
    bursts: [0.02, 0.37, 0.62, 0.97, 1.32, 1.52].map((time) => ({ time, count: 2 })),
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.35 },
    colorOverLifetime: bandsAt([[0, SPARK[0], 1], [0.4, SPARK[1], 1], [0.75, SPARK[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.3], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Proc: the zap burst. An indigo six-ray flash under the white one (so it reads on light ground)...
  em({
    id: 'zap_flash_back', phase: 'proc', lifetime: 0.2, size: 1.7, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // ...and the white flash pops for a frame or two, then shrinks away blue.
  em({
    id: 'zap_flash', phase: 'proc', lifetime: 0.16, size: 1.15, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Proc: pale yellow sparks scatter and fall.
  em({
    id: 'zap_sparks', phase: 'proc', lifetime: [0.3, 0.42], size: [0.12, 0.15], speed: [2.2, 3.2], maxParticles: 8,
    bursts: [{ time: 0.03, count: 6 }], shape: { type: 'sphere', radius: 0.2 }, gravity: 4, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, SPARK[0], 1], [0.4, SPARK[1], 1], [0.75, SPARK[2], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Outro: the charge leaves in one last small, dimmer zap (indigo under pale blue, no white).
  em({
    id: 'outro_zap_back', phase: 'outro', lifetime: 0.18, size: 0.85, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 0.9], [0.5, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
  em({
    id: 'outro_zap', phase: 'outro', lifetime: 0.15, size: 0.65, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.95], [0.5, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/shock',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: grads(BOLT) } },
  emitters: build(BOLT),
});
