// impact/pierce, toon: a basic piercing hit, aimed along the hit (local +X yawed from source to target). On frame 1 a
// thick entry streak lies along the shot line with its round head on the target, and a near-white outlined star
// flashes at the entry point; a blade then punches through and races out of the far side, where an exit wound
// opens on frames 2-3: a small outlined flash thrown out ahead and a forward cone of fat outlined streaks. A narrow fan
// of thin sparks follows and droops, and three flat-banded puffs pop out on the exit side and drift on. Nothing is
// radial: the whole shape leans forward. Lightning keeps the shapes and swaps the ramp (pale blue, low saturation).
// Light-background read: streaks, flashes and the exit cone sit on dark outline bands; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};
/** Exit puff pair per element: the ramp's hue pulled down in value and saturation (quieter than the blade). */
const PUFF: Record<string, readonly [string, string]> = {
  physical: ['#8a7a6a', '#5a4e44'],
  lightning: ['#7a80a0', '#4a4e6a'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Every emitter sits on the target and is aimed: local +X is the hit direction. */
function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', aim: true, loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const stretched = (stretch: number, order: number): Emitter['render'] => ({
  mode: 'stretched', stretch, texture: 'streak', blend: 'alpha', intensity: 1, order,
});

/** Entry beam: a capsule (a stretched `disc`: even width, round ends) along the shot line, its front end just past
 * the target. It slides a little forward over its life, so the shot reads as punching through. */
const ENTRY_LEN = 1.9;
const PUSH = 2.4;
const entry = (id: string, size: number, grad: Gradient, order: number): Emitter =>
  em({
    id, phase: 'impact', lifetime: 0.1, size, velocity: [PUSH, 0, 0], colorOverLifetime: grad,
    sizeOverLifetime: [[0, 1], [0.45, 0.85], [1, 0.1]],
    render: { mode: 'stretched', stretch: (ENTRY_LEN - 0.3) / PUSH, texture: 'disc', blend: 'alpha', intensity: 1, order },
  });

/** Exit cone rays: [unit XY direction, speed m/s, width]. Fixed, so each outline sits under its body. */
const CONE: [[number, number], number, number][] = [
  [[0.898794046299167, -0.4383711467890774], 5.6, 0.17], // -26 degrees
  [[0.9563047559630354, -0.29237170472273677], 7.2, 0.22], // -17 degrees
  [[0.9876883405951378, -0.15643446504023087], 6.2, 0.24], // -9 degrees
  [[0.9986295347545738, -0.05233595624294383], 8.2, 0.27], // -3 degrees
  [[0.9986295347545738, 0.05233595624294383], 7.4, 0.26], // 3 degrees
  [[0.984807753012208, 0.17364817766693033], 8.4, 0.24], // 10 degrees
  [[0.9510565162951535, 0.3090169943749474], 6.4, 0.21], // 18 degrees
  [[0.8910065241883679, 0.4539904997395468], 7.6, 0.17], // 27 degrees
];
const cone = (p: Palette, back: boolean): Emitter[] =>
  CONE.map(([[x, y], v, w], i) =>
    em({
      id: `cone${back ? '_back' : ''}_${i}`, phase: 'impact', lifetime: 0.15, size: back ? w * 1.5 : w,
      bursts: [{ time: 0.012, count: 1 }], velocity: [x * v, y * v, 0], gravity: 5,
      // Hidden for the first steps, while a stretched tail still reaches back across the target.
      colorOverLifetime: back
        ? bandsAt([[0, p[0], 0], [0.22, p[0], 0.9], [0.6, p[1], 0.8]])
        : bandsAt([[0, p[4], 0], [0.22, p[4], 1], [0.42, p[3], 1], [0.72, p[2], 1]]),
      sizeOverLifetime: [[0, 1.15], [0.55, 1], [1, 0.2]],
      render: stretched(0.05, back ? 2 : 3),
    }),
  );

const POP: [number, number][] = [[0, 0.8], [0.35, 1.15], [1, 0.15]];
const star = (id: string, size: number, grad: Gradient, o: Partial<Emitter>): Emitter =>
  em({
    id, phase: 'impact', lifetime: 0.07, size, colorOverLifetime: grad, sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 }, ...o,
  });

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  const [f1, f2] = PUFF[el]!;
  const exitFlash = { bursts: [{ time: 0.034, count: 1 }], velocity: [11, 0, 0] as [number, number, number], lifetime: 0.06 };
  return [
    // Exit puffs: lobed puffs thrown out of the far side along the hit, opening and drifting on.
    em({
      id: 'puff', phase: 'impact', lifetime: [0.26, 0.32], size: [0.5, 0.62], maxParticles: 4,
      bursts: [{ time: 0.04, count: 3 }], shape: { type: 'sphere', radius: 0.1 }, speed: [0.3, 0.6],
      velocity: [1.9, 0.3, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, f1, 0.85], [0.45, f2, 0.65], [0.8, f2, 0.32]]),
      sizeOverLifetime: [[0, 0.35], [0.3, 1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Sparks: a narrow forward fan of thin streaks, drooping.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.15, 0.2], size: [0.06, 0.08], speed: [1, 2.2], maxParticles: 10,
      bursts: [{ time: 0.03, count: 8 }], shape: { type: 'sphere', radius: 0.03 }, velocity: [4.2, 0.6, 0], gravity: 6,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
      render: stretched(0.06, 3),
    }),
    // Entry beam in three bands: dark outline, mid body, near-white core.
    entry('entry_back', 0.3, bandsAt([[0, p[0], 1], [0.5, p[1], 0.9]]), 2),
    ...cone(p, true),
    entry('entry', 0.22, bandsAt([[0, p[2], 1], [0.6, p[1], 1]]), 3),
    entry('entry_core', 0.11, bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]), 3),
    ...cone(p, false),
    // Entry flash: a near-white four-point star on a dark outline star, frames 1-2.
    star('flash_back', 1.3, bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]), {}),
    star('flash_mid', 1.15, bandsAt([[0, p[2], 1], [0.6, p[1], 1]]), {}),
    star('flash', 0.95, bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), {}),
    // Exit flash: a smaller outlined star thrown out ahead of the far side, frames 2-3.
    star('exit_back', 0.78, bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]), exitFlash),
    star('exit', 0.6, bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]), exitFlash),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/pierce',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'dissipation', start: 0.08, end: 0.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, lightning: { gradients: grads('lightning') } },
  emitters: build('physical'),
});
