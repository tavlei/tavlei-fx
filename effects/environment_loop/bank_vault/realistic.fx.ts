// A stone bank with three columns, a triangular pediment and a massive safe. A combination wheel turns first clockwise then snaps back as a tumbler catches.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight, weld } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_vault', period, 2.984),
  ...clockwork(
    'joint',
    'guild_safe_wheel',
    period,
    64,
    (u, a) => ({ p: [0, 0.875 - 0.953, 0.67], spin: [0, 0, 97 * Math.sin(a) + 34 * Math.sin(3 * a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...lamplight('spark', [0, -0.078, 0.722], period, 0.53, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
  ...weld('release', [0.41, 0.034, 0.631], 2.48, 9),
];
export default defineEffect({
  id: 'environment_loop/bank_vault',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
