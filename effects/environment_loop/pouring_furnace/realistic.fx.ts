// A foundry ladle tips forward. A thin orange stream hits the cooling basin and throws sparks into the air.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, flue, lamplight, weld } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, fade, streak, phases, part, at, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('foundry_tank', period, 2.552),
  ...clockwork('bowl', 'kiln_ladle', period, 80, (t, a) => ({
    p: [0, 0.225, 0.169],
    spin: [22 - 22 * Math.cos(a), 0, 0],
  })),
  ...[-1, 1].flatMap((s, i) =>
    flue('stack_' + i, [0.806 * s, 0.937 + 0.253 * s, -0.248], period, 0.669, 0.168 * s, true),
  ),
  ...Array.from({ length: 21 }, (_, i) =>
    at(
      [0, 0.21, 0.851],
      part({
        id: 'pour_' + i,
        phase: 'loop',
        lifetime: 0.393,
        size: 0.113,
        shape: sphere(0.023),
        count: 3,
        speed: [0.013, 0.094],
        velocity: [0, -0.493, 0.088],
        gravity: 6.49,
        color: fade('#fffbc5', '#ff5121'),
        render: streak(0.077, 4, 1.879),
      }),
      1.328 + i * 0.061,
    ),
  ).flat(),
  ...[1.779, 2.143, 2.471].flatMap((t, i) => weld('pop_' + i, [0, -0.211, 0.737], t, 14)),
  ...lamplight('metal', [0, 0.51, 0.613], period, 0.873, pulseTone('#fe4913', '#ffa728', 0.326, 0.706)),
];
export default defineEffect({
  id: 'environment_loop/pouring_furnace',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
