// A steel stamping machine under a gantry with two exhaust stacks. A heavy spring-loaded ram drops twice. Each strike ejects hot metal chips.
import { clockwork, plot, flue, weld } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  ...plot('guild_foundry', period, 2.984),
  ...clockwork(
    'joint',
    'guild_ram',
    period,
    48,
    (u, a) => ({ p: [0, 0.911 + 0.671 * Math.pow(Math.sin(a), 2) - 0.953, 0.011], spin: [0, 0, 0] }),
    { smooth: true, gain: 1.129 },
  ),
  ...weld('first', [0, -0.224, 0.483], 1.179, 21),
  ...weld('next', [0, -0.224, 0.483], 2.368, 18),
  ...flue('smoke', [0.968, 1.522, -0.476], period, 0.576, 0.177, true),
];
export default defineEffect({
  id: 'environment_loop/stamping_press',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
