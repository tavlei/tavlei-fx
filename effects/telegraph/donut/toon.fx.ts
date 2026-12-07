// telegraph/donut, toon (neutral; idle): a ground warning shaped as a ring with a safe centre. The danger band pops in
// (a faint slate tint between a dark-backed outer rim and a dark-backed inner rim; the centre stays clear), then a
// solid fill grows across the band from the outer rim toward the safe edge in five hard ticks as the timer runs out (the safe-edge line is the brightest value);
// each tick kicks the inner rim. When the hit resolves the band flashes pale inside its
// dark rims, a ring snaps out past the outer rim, clean sparks flick out, and everything fades by alpha over several
// frames. Idle tier: muted and plain. Rendered from the elevated rig view (all flat mesh rings).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral, the same ramp as the shipped telegraph/circle (dark mid bands keep it readable on light ground). */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

type Spec = Pick<Emitter, 'id' | 'phase' | 'lifetime'> & Partial<Emitter> & { color: Gradient };
const em = ({ color, ...o }: Spec): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 2, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: color, ...o,
} as Emitter);

/** Solid UVs: a mesh samples the opaque middle of the disc mask. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ring = (inner: number, outer: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 72 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});

const R_OUT = 1.4;
const R_IN = 0.62;
const TELEGRAPH = 1.7;
const END = 2.25;
const STEP = 1 / 60;
/** Fill ticks (s, in the telegraph phase): the fill reaches `k / 5` of the band on tick k. */
const TICKS = [0.3, 0.58, 0.86, 1.14, 1.42];
const fillIn = (k: number) => R_OUT - ((R_OUT - R_IN) * (k + 1)) / TICKS.length;

/** Appear: a small overshoot, then held; the band and rims hold to the end of the telegraph. */
const APPEAR: Curve = [[0, 0.88], [0.04, 1.04], [0.08, 1], [1, 1]];
const HOLD = TELEGRAPH + 0.02;
const fadeOut = (c: string, a: number, life: number, from: number): Gradient =>
  bandsAt([[0, c, a], [from, c, a * 0.6], [from + 0.08 / life, c, a * 0.3], [from + 0.16 / life, c, 0.1]]);

/** The inner rim kicks on every tick. */
const hl = (t: number) => t / HOLD;
const KICK: Curve = [[0, 0.88], [hl(0.05), 1.04], [hl(0.1), 1]];
for (const t of TICKS) KICK.push([hl(t) - 0.001, 1], [hl(t + 0.03), 0.93], [hl(t + 0.09), 1]);
KICK.push([1, 1]);

function build(p: Palette): Emitter[] {
  return [
    // The danger band: a faint tint between the rims.
    em({ id: 'area', phase: 'telegraph', lifetime: HOLD, color: bandsAt([[0, p[1], 0], [0.03, p[1], 0.32]]), sizeOverLifetime: APPEAR, ...ring(R_IN, R_OUT) }),
    // The fill grows inward from the outer rim in hard ticks; each step lives until the next one has replaced it.
    ...TICKS.map((t, k): Emitter => {
      const last = k === TICKS.length - 1;
      const life = (last ? TELEGRAPH : TICKS[k + 1]!) - t + (last ? 0.02 : STEP);
      return em({
        id: `fill_${k + 1}`, phase: 'telegraph', lifetime: life, bursts: [{ time: t, count: 1 }],
        color: bandsAt([[0, p[3], 0.95], [Math.min(0.5, 0.05 / life), p[2], 0.8]]),
        ...ring(fillIn(k), R_OUT - 0.02),
      });
    }),
    // Rims: a dark back band under a light line, outer and inner (the inner one marks the safe edge).
    em({ id: 'outer_back', phase: 'telegraph', lifetime: HOLD, color: bandsAt([[0, p[0], 0], [0.03, p[0], 0.92]]), sizeOverLifetime: APPEAR, ...ring(R_OUT - 0.07, R_OUT + 0.1) }),
    em({ id: 'outer', phase: 'telegraph', lifetime: HOLD, color: bandsAt([[0, p[3], 0], [0.03, p[3], 1]]), sizeOverLifetime: APPEAR, ...ring(R_OUT - 0.03, R_OUT + 0.05) }),
    em({ id: 'inner_back', phase: 'telegraph', lifetime: HOLD, color: bandsAt([[0, p[0], 0], [0.03, p[0], 0.92]]), sizeOverLifetime: KICK, ...ring(R_IN - 0.1, R_IN + 0.07) }),
    em({ id: 'inner', phase: 'telegraph', lifetime: HOLD, color: bandsAt([[0, p[4], 0], [0.03, p[4], 1]]), sizeOverLifetime: KICK, ...ring(R_IN - 0.05, R_IN + 0.03) }),
    // Resolve: the band flashes near-white inside its dark rims, then everything fades by alpha.
    em({ id: 'flash_back', phase: 'dissipation', lifetime: 0.5, color: fadeOut(p[0], 0.92, 0.5, 0.3), ...ring(R_IN - 0.1, R_OUT + 0.1) }),
    em({
      id: 'flash', phase: 'dissipation', lifetime: 0.5,
      color: bandsAt([[0, p[3], 1], [0.25, p[2], 0.85], [0.5, p[2], 0.5], [0.72, p[1], 0.15]]),
      ...ring(R_IN - 0.03, R_OUT + 0.03),
    }),
    // A ring snaps out past the outer rim (outline under it).
    em({
      id: 'snap_back', phase: 'dissipation', lifetime: 0.4, size: 1, color: bandsAt([[0, p[0], 0.9], [0.45, p[0], 0.55], [0.75, p[0], 0.2]]),
      sizeOverLifetime: [[0, 1], [0.3, 1.12], [1, 1.2]], ...ring(R_OUT - 0.02, R_OUT + 0.14),
    }),
    em({
      id: 'snap', phase: 'dissipation', lifetime: 0.4, size: 1, color: bandsAt([[0, p[4], 1], [0.25, p[3], 0.85], [0.5, p[2], 0.55], [0.75, p[2], 0.2]]),
      sizeOverLifetime: [[0, 1], [0.3, 1.12], [1, 1.2]], ...ring(R_OUT + 0.01, R_OUT + 0.11),
    }),
    // Clean sparks flick out flat from the band.
    em({
      id: 'sparks', phase: 'dissipation', lifetime: [0.26, 0.34], size: [0.11, 0.14], speed: [2.4, 3.2], maxParticles: 16, space: 'world',
      bursts: [{ time: 0.01, count: 12 }], shape: { type: 'circle', radius: R_OUT },
      color: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]), sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
  ];
}

const look = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;
const BASE = look(NEUTRAL);

export default defineEffect({
  id: 'telegraph/donut',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: TELEGRAPH },
    { name: 'dissipation', start: TELEGRAPH, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: build(NEUTRAL),
  rigView: 'elevated',
});
