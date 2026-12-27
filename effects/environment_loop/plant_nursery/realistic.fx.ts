// A tree nursery with terraced beds and an iron sprinkler. A pair of bent nozzles spin above three terraces and scatter arcs of water.
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, fade, paint, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  ...plot('guild_garden', period, 2.984),
  ...clockwork(
    'joint',
    'guild_sprinkler',
    period,
    48,
    (u, a) => ({ p: [0, 1.473 - 0.953, 0], spin: [0, -360 * u, 0] }),
    { smooth: true, gain: 1.129 },
  ),
  ...ring(24, (a, i) =>
    at(
      radial(a, 0.588, 0.611),
      part({
        id: 'drop_' + i,
        phase: 'loop',
        lifetime: [0.327, 0.71],
        size: [0.044, 0.096],
        color: fade('#a3efff', '#3a89fa'),
        shape: sphere(0.044),
        count: 7,
        velocity: radial(a + 0.17, 1.074, 0.726),
        speed: [0.064, 0.248],
        gravity: 5.647,
        render: paint('disc', 3, 1.427),
      }),
      0.008 + (i * period) / 24,
    ),
  ),
];
export default defineEffect({
  id: 'environment_loop/plant_nursery',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
