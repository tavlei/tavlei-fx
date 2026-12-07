// impact/multi_hit, toon: a rapid string of small hits. One pop lands on the target on frame 1, then four more land one
// after another (every 0.04 s) scattered over it. Each pop is the same small layered burst: a lobed puff on a dark
// outline shell that springs wide and shrinks out, a white core star (the brightest value) and three short fat sparks.
// The later pops ride invisible carriers that stop at their spot and fire the pop on death. Lightning keeps the shapes
// and swaps the ramp (pale blue core, violet outline). Light-background read: each pop sits on its dark shell; nothing
// is additive. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

type Base = Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>;
function em(o: Base): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], rotation: [0, 0], ...o,
  };
}

const POP: [number, number][] = [[0, 0.4], [0.2, 1.15], [0.45, 1], [1, 0.1]];
/** One pop's layers, back to front. `sub`: fired by a carrier's death (several carriers share them). */
function pop(p: Palette, prefix: string, sub: boolean, scale: number): Emitter[] {
  const where = sub ? { sub: true } : { phase: 'impact' as const };
  const n = sub ? 4 : 1;
  return [
    em({
      id: `${prefix}shell`, ...where, lifetime: 0.17, size: 0.62 * scale, maxParticles: n,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.85]]), sizeOverLifetime: POP,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: `${prefix}puff`, ...where, lifetime: 0.16, size: 0.52 * scale, maxParticles: n,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]]), sizeOverLifetime: POP,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: `${prefix}sparks`, ...where, lifetime: [0.1, 0.13], size: [0.12, 0.14], speed: [3, 4], maxParticles: 3 * n,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'circle', radius: 0.08 }, rotation: undefined,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.35]],
      render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: `${prefix}core`, ...where, lifetime: 0.11, size: 0.3 * scale, maxParticles: n,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]), sizeOverLifetime: POP,
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
}

/** The later pops: [offset from the target, time it lands]. */
const HITS: [Vec3, number][] = [
  [[0.42, 0.28, 0], 0.05],
  [[-0.38, 0.4, 0], 0.09],
  [[0.2, -0.36, 0], 0.13],
  [[-0.3, -0.18, 0], 0.17],
];
const SUBS = ['pop_shell', 'pop_puff', 'pop_sparks', 'pop_core'].map((emitter) => ({ trigger: 'death' as const, emitter }));

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  return [
    // Carriers: invisible, each stops on its spot and fires a pop there on death.
    ...HITS.map(([off, t], i) =>
      em({
        id: `carrier${i}`, phase: 'impact', lifetime: t, size: 0.01, velocity: carry(off, t), maxParticles: 1,
        colorOverLifetime: [{ t: 0, color: p[0], a: 0 }, { t: 1, color: p[0], a: 0 }], subEmitters: SUBS,
        render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
      }),
    ),
    ...pop(p, 'first_', false, 1.15),
    ...pop(p, 'pop_', true, 1),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/multi_hit',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.42,
  seed: 1,
  phases: [{ name: 'impact', start: 0, end: 0.42 }],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, lightning: { gradients: grads('lightning') } },
  emitters: build('physical'),
  feel: { hitstop: { seconds: 0.03 } },
});
