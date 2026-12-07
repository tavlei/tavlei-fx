// impact/counter, toon: a damage hit that is turned back. On frame 1 a big outlined round lobed flash pops at the contact
// and holds still at full size for a few frames (the freeze-frame), with a white core star, the brightest value. A crisp
// hard ring on a dark outline snaps out around it and a fan of fat sparks is thrown back at the attacker (to the left), drooping; two small puffs on dark shells kick out after it. Lightning keeps the
// shapes and swaps the ramp (pale blue core, violet outline). Light-background read: every layer sits on a dark band;
// nothing is additive. Numbers are art, tuned by eye on the factory renders; none is a target.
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

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], rotation: [0, 0], ...o,
  };
}

/** Pop, then hold still (the freeze-frame), then shrink out. */
const FREEZE: [number, number][] = [[0, 0.7], [0.12, 1.1], [0.2, 1], [0.6, 1], [1, 0.1]];
const RING: [number, number][] = [[0, 0.3], [0.3, 0.9], [1, 1.1]];
/** Puffs kicked toward the attacker: [velocity, size, burst time]. */
const PUFFS: [[number, number, number], number, number][] = [
  [[-1.1, 0.45, 0], 0.4, 0.03],
  [[-0.9, -0.3, 0], 0.34, 0.05],
];

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  return [
    ...PUFFS.flatMap(([v, s, t], i) => [
      em({
        id: `puff${i}_shell`, phase: 'impact', lifetime: 0.3, size: s * 1.2, bursts: [{ time: t, count: 1 }], velocity: v,
        rotation: [i * 45, i * 45], colorOverLifetime: bandsAt([[0, p[0], 0.95], [0.6, p[0], 0.8]]),
        sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 1], [1, 0.1]],
        render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
      }),
      em({
        id: `puff${i}`, phase: 'impact', lifetime: 0.3, size: s, bursts: [{ time: t, count: 1 }], velocity: v,
        rotation: [i * 45, i * 45], colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
        sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.6, 1], [1, 0.1]],
        render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
      }),
    ]),
    em({
      id: 'ring_back', phase: 'impact', lifetime: 0.24, size: 2.42,
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.5, p[0], 0.75], [0.8, p[0], 0.45]]), sizeOverLifetime: RING,
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'ring', phase: 'impact', lifetime: 0.24, size: 2.16,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 1], [0.85, p[1], 0.8]]), sizeOverLifetime: RING,
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    }),
    // Sparks thrown back at the attacker: a fat fan to the left, drooping.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.2, 0.28], size: [0.19, 0.23], speed: [1, 2], maxParticles: 14,
      bursts: [{ time: 0.02, count: 10 }], shape: { type: 'circle', radius: 0.1 }, space: 'world',
      velocity: [-4.5, 1.2, 0], gravity: 8,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.35]],
      render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The freeze-frame flash: outline, body, white core; holds still, then shrinks out.
    em({
      id: 'flash_back', phase: 'impact', lifetime: 0.2, size: 1.2, rotation: [20, 20],
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.7, p[0], 0.85]]), sizeOverLifetime: FREEZE,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
    }),
    em({
      id: 'flash', phase: 'impact', lifetime: 0.19, size: 1.04, rotation: [20, 20],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1]]), sizeOverLifetime: FREEZE,
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
    }),
    em({
      id: 'core', phase: 'impact', lifetime: 0.17, size: 0.72,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.6, p[4], 1]]), sizeOverLifetime: FREEZE,
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    }),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/counter',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'mobile' },
  duration: 0.45,
  seed: 1,
  phases: [{ name: 'impact', start: 0, end: 0.45 }],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, lightning: { gradients: grads('lightning') } },
  emitters: build('physical'),
  feel: { hitstop: { seconds: 0.08 } },
});
