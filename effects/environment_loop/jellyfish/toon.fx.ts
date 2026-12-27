// Three bell jellies pump their translucent domes at different rates. Little bubbles leak out beneath their trailing tentacles.
import { cel, bloom, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 0, 1].flatMap((s) => [
    ...at(
      [s * 0.921, s === 0 ? 0.321 : -0.099, s * 0.172],
      cel({
        id: 'jelly_' + (s + 1),
        phase: 'loop',
        map: 'tide_jelly',
        frames: 24,
        size: s === 0 ? 1.647 : 1.115,
        lifetime: 3.88,
        cycles: s + 3,
        rotation: -s * 12,
        sizeOverLifetime: [
          [0, 0.923],
          [0.23, 1.06],
          [0.54, 0.96],
          [0.717, 1.11],
          [1, 0.923],
        ],
        order: s === 0 ? 1 : 0,
      }),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      at(
        [s * 0.918, -0.521, 0.146],
        part({
          id: 'air_' + (s + 1) + '_' + i,
          phase: 'loop',
          count: 3,
          shape: sphere(0.242),
          speed: 0.111,
          lifetime: 1.623,
          size: [0.097, 0.213],
          velocity: [0.07, 0.861, 0],
          noise: drift(0.217),
          color: ink('#5ce5ef'),
          sizeOverLifetime: bloom,
          render: paint('ring_hard', 2),
        }),
        i * 0.749 + (s + 1) * 0.163,
      ),
    ).flat(),
  ]),
  part({
    id: 'plankton',
    phase: 'loop',
    count: 0,
    rate: 18,
    lifetime: 1.445,
    shape: sphere(1.134),
    size: [0.048, 0.109],
    velocity: [-0.111, 0.169, 0],
    noise: drift(0.22),
    color: ink('#ff9967'),
    sizeOverLifetime: glint,
    render: paint('star', 0),
  }),
];
export default defineEffect({
  id: 'environment_loop/jellyfish',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 72,
  duration: 3.88,
  phases: phases(['loop', 3.88]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
