// impact/ricochet, toon: a basic glancing hit, aimed along the incoming shot (local +X yawed from source to target).
// The in-leg arrives along the incoming line on frame 1; on frame 2 a star pops at the contact point (gone in two
// frames) and an out-leg leaves at about 35 degrees up. Both legs are outlined tapered streaks: fat at the hit point,
// a sharp tail. A long lopsided fan of fat outlined sparks skids off on the exit side, spreading
// and arcing down on frames 3-6, and three flat-banded puffs follow one another out along the exit line.
// Everything sits on the exit side of the hit: no radial burst, no ring.
// Light-background read: star, legs and sparks sit on darker outline bands; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of physical, dark to light. */
const PHYSICAL: Palette = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter sits on the target and is aimed: local +X is the incoming shot's direction. */
function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', aim: true, loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const rad = (deg: number) => (deg * Math.PI) / 180;
/** The glance: the out-leg leaves at about 35 degrees above the incoming line. */
const OUT_DEG = 35;
const OUT: [number, number, number] = [Math.cos(rad(OUT_DEG)), Math.sin(rad(OUT_DEG)), 0];

/** Leg cone base radius per metre of length: body and outline. */
const LEG = 0.084;
const LEG_BACK = 0.13;
/** A held leg of the bent streak: a round cone (a triangle from the side) with its base at the contact point
 * and its tip `len` out along `deg` (degrees from +X, up is +). Fat at the hit point, a sharp tail; a cone mesh starts
 * at its base, so a wider, longer outline cone shows on every side but the base, which a round `cap` covers. */
const leg = (id: string, deg: number, len: number, ratio: number, grad: Gradient, order: number, at: number): Emitter[] => {
  const life = 0.13 - at;
  // Base radius as a share of the length: legs of one ratio share one cone mesh, so one draw call.
  const width = 2 * ratio * len;
  const shrink: [number, number][] = [[0, 1.1], [0.5, 0.9], [1, 0.15]];
  return [
    em({
      id, phase: 'impact', lifetime: life, size: len, bursts: [{ time: at, count: 1 }], rotation3d: [0, 0, deg - 90],
      colorOverLifetime: grad, sizeOverLifetime: shrink,
      render: {
        mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: ratio, radiusTop: 0, height: 1, segments: 12 },
        texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order,
      },
    }),
    em({
      id: `${id}_cap`, phase: 'impact', lifetime: life, size: width / 0.9, bursts: [{ time: at, count: 1 }],
      colorOverLifetime: grad, sizeOverLifetime: [[0, 1], [0.5, 0.9], [1, 0.4]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
    }),
  ];
};

/** Skid fan rays: [unit XY direction, speed m/s, width]. Fixed, so each outline sits under its body. */
const FAN: [[number, number], number, number][] = [
  [[0.9781476007338057, 0.20791169081775931], 5.2, 0.12], // 12 degrees
  [[0.9396926207859084, 0.3420201433256687], 6.6, 0.14], // 20 degrees
  [[0.8910065241883679, 0.4539904997395468], 5.6, 0.13], // 27 degrees
  [[0.838670567945424, 0.5446390350150271], 7.2, 0.16], // 33 degrees
  [[0.766044443118978, 0.6427876096865393], 6, 0.14], // 40 degrees
  [[0.6819983600624985, 0.7313537016191705], 6.8, 0.13], // 47 degrees
  [[0.573576436351046, 0.8191520442889918], 5.4, 0.13], // 55 degrees
  [[0.45399049973954686, 0.8910065241883678], 6.2, 0.12], // 63 degrees
  [[0.30901699437494745, 0.9510565162951535], 4.8, 0.1], // 72 degrees
];
const fan = (p: Palette, back: boolean): Emitter[] =>
  FAN.map(([[x, y], v, w], i) =>
    em({
      id: `fan${back ? '_back' : ''}_${i}`, phase: 'impact', lifetime: 0.2, size: back ? w * 1.5 : w,
      bursts: [{ time: 0.02, count: 1 }], velocity: [x * v, y * v, 0], gravity: 11,
      // Hidden for the first steps, while a stretched tail still reaches back across the contact point.
      colorOverLifetime: back
        ? bandsAt([[0, p[0], 0], [0.28, p[0], 0.9], [0.65, p[1], 0.8]])
        : bandsAt([[0, p[4], 0], [0.24, p[4], 1], [0.45, p[3], 1], [0.72, p[2], 1]]),
      sizeOverLifetime: [[0, 1.1], [0.6, 1], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.075, texture: 'streak', blend: 'alpha', intensity: 1, order: back ? 1 : 2 },
    }),
  );

const STAR_POP: [number, number][] = [[0, 0.8], [0.3, 1.15], [1, 0.1]];
/** The round arrives first: the in-leg is drawn on frame 1, the star and the out-leg pop one frame later. */
const STAR_AT = 0.02;

const build = (p: Palette): Emitter[] => [
  // Dust: three puffs that follow one another out along the exit line, quieter than everything else.
  ...[0.03, 0.06, 0.09].map((t, i) =>
    em({
      id: `dust_${i}`, phase: 'impact', lifetime: 0.32 - i * 0.02, size: 0.56 - i * 0.07, bursts: [{ time: t, count: 1 }],
      velocity: [OUT[0] * (2.8 - i * 1.0), OUT[1] * (2.8 - i * 1.0) + 0.15, 0], rotation: 70 * i,
      colorOverLifetime: bandsAt([[0, '#8a7a6a', 0.85], [0.45, '#6a5c50', 0.65], [0.8, '#5a4e44', 0.3]]),
      sizeOverLifetime: [[0, 0.35], [0.3, 1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
  ),
  // The bent streak, outlines first: in-leg along the incoming line, out-leg up the glance.
  ...leg('in_back', 180, 1.33, LEG_BACK, bandsAt([[0, p[0], 1], [0.55, p[1], 0.85]]), 1, 0),
  ...leg('out_back', OUT_DEG, 1.08, LEG_BACK, bandsAt([[0, p[0], 1], [0.55, p[1], 0.85]]), 1, STAR_AT),
  ...fan(p, true),
  ...leg('in', 180, 1.22, LEG, bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]), 2, 0),
  ...leg('out', OUT_DEG, 0.98, LEG, bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]), 2, STAR_AT),
  ...fan(p, false),
  // Contact star: amber on a dark outline star, pops past full size on frame 1, gone by frame 3; a white star core.
  em({
    id: 'star_back', phase: 'impact', bursts: [{ time: STAR_AT, count: 1 }], lifetime: 0.08, size: 1.15, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]), sizeOverLifetime: STAR_POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  em({
    id: 'star', phase: 'impact', bursts: [{ time: STAR_AT, count: 1 }], lifetime: 0.08, size: 0.97, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), sizeOverLifetime: STAR_POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  em({
    id: 'core', phase: 'impact', bursts: [{ time: STAR_AT, count: 1 }], lifetime: 0.07, size: 0.5, rotation: 15,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
    sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

const BASE = build(PHYSICAL);
const grads = Object.fromEntries(BASE.map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/ricochet',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.07 },
    { name: 'dissipation', start: 0.07, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads } },
  emitters: BASE,
});
