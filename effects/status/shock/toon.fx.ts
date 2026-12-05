// status/shock, toon, lightning: a shocked unit. Loop: short jagged arcs crawl over the body (thin stretched streaks with
// very short lives, jerked around by high-frequency noise so each one zig-zags and twitches), on darker indigo backing
// arcs so they read on light ground; pale yellow crackle sparks pop and blink; a low steady blue glow. Proc (the
// shock starts or is re-applied): a zap burst: a one-frame white six-ray flash pops, bolts shoot out from the body and
// yellow sparks scatter. Outro: one last small dim zap, a few sputtering arcs and a faint grey-blue haze. Basic tier: small,
// low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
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

/** High-frequency jerk: arcs change direction several times in their short life (the zig-zag). */
const jerk = { strength: 0.07, frequency: 12, scrollSpeed: 6, octaves: 2 as const };

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});

/** One kinked arc: a stretched streak moving along `v` (no radial speed, so arcs keep their heading wherever they spawn
 * on the body) plus a sub streak born at its head moving along `kink`: the two meet at a sharp corner. */
const arc = (id: string, v: [number, number, number], kink: [number, number, number], size: [number, number], rate: number,
  colors: Gradient): Emitter[] => [
  em({
    id, phase: 'loop', loop: true, lifetime: [0.07, 0.1], size, rate, maxParticles: 6, velocity: v,
    shape: { type: 'sphere', radius: 0.4 }, noise: jerk, subEmitters: [{ trigger: 'birth', emitter: `${id}_kink` }],
    colorOverLifetime: colors, sizeOverLifetime: [[0, 0.6], [0.2, 1.2], [1, 0.75]],
    render: { mode: 'stretched', stretch: 0.11, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: `${id}_kink`, sub: true, lifetime: [0.07, 0.1], size, maxParticles: 6, velocity: kink, bursts: [{ time: 0, count: 1 }],
    noise: jerk, colorOverLifetime: colors, sizeOverLifetime: [[0, 0.6], [0.2, 1.2], [1, 0.75]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
];

const build = (p: Palette): Emitter[] => [
  // Low steady blue glow on the body (the only soft layer). Additive, low alpha.
  em({
    id: 'glow', phase: 'loop', loop: true, lifetime: [0.3, 0.4], size: [0.85, 0.95], rate: 14, maxParticles: 8,
    bursts: [{ time: 0, count: 3 }],
    colorOverLifetime: [
      { t: 0, color: p[2], a: 0 }, { t: 0.25, color: p[2], a: 0.07 }, { t: 0.75, color: p[2], a: 0.07 }, { t: 1, color: p[2], a: 0 },
    ],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Outro: a faint grey-blue haze where the charge was.
  em({
    id: 'outro_haze', phase: 'outro', lifetime: [0.5, 0.6], size: [0.16, 0.2], speed: [0.2, 0.4], maxParticles: 4,
    rotation: [0, 360], bursts: [{ time: 0.05, count: 3 }], shape: { type: 'sphere', radius: 0.22 }, velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, HAZE[0], 0.5], [0.6, HAZE[1], 0.3]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Backing arcs: wider indigo kinked arcs, so the crawl reads on a light background too.
  ...arc('arcs_back', [-2.2, -1.2, 0.3], [-0.9, 2.3, 0], [0.13, 0.15], 40, bandsAt([[0, p[1], 1], [0.6, p[1], 0.75]])),
  ...arc('arcs_back2', [2.0, -1.6, -0.3], [1.6, 1.8, 0], [0.13, 0.15], 36, bandsAt([[0, p[1], 1], [0.6, p[1], 0.75]])),
  // Arcs: thin near-white kinked arcs (a streak plus a kink streak born at its head at another angle: a zig-zag
  // chevron), at three headings so they never read as a starburst; they blink and cool to blue in a tenth of a second.
  ...arc('arcs_r', [2.4, 1.3, 0.4], [1.1, -2.4, 0], [0.08, 0.09], 32, bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]])),
  ...arc('arcs_l', [-2.4, 0.9, -0.4], [-0.7, -2.5, 0], [0.08, 0.09], 32, bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]])),
  ...arc('arcs_u', [0.5, 2.6, 0], [-2.2, 1.0, 0], [0.08, 0.09], 24, bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]])),
  // Crackle: small pale-yellow stars pop on the body and blink out.
  em({
    id: 'crackle', phase: 'loop', loop: true, lifetime: [0.1, 0.16], size: [0.12, 0.15], rate: 16, maxParticles: 4,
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
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // ...and the white flash pops for a frame or two, then shrinks away blue.
  em({
    id: 'zap_flash', phase: 'proc', lifetime: 0.16, size: 1.15, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Proc: bolts shoot out from the body, jerking as they go (backing + light core).
  em({
    id: 'zap_bolts_back', phase: 'proc', lifetime: [0.26, 0.32], size: [0.16, 0.2], speed: [2.6, 3.4], maxParticles: 10,
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.15 }, noise: jerk,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.65, p[1], 0.6]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'zap_bolts', phase: 'proc', lifetime: [0.24, 0.3], size: [0.11, 0.13], speed: [2.8, 3.6], maxParticles: 10,
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.15 }, noise: jerk,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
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
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'outro_zap', phase: 'outro', lifetime: 0.15, size: 0.65, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.95], [0.5, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Outro: the last sputtering arcs, thinner and bluer.
  em({
    id: 'outro_arcs', phase: 'outro', lifetime: [0.06, 0.09], size: [0.07, 0.08], speed: [2.2, 3], rate: 30, loop: false,
    maxParticles: 6, shape: { type: 'sphere', radius: 0.28 }, noise: jerk, bursts: [{ time: 0, count: 3 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.5, p[2], 0.8]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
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
