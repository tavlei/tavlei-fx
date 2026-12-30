// Two horn receivers nod together along the rim of a white transmission tower.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('post_relay_dish', period, 3.079),
  ...clockwork(
    'joint',
    'post_relay_dish_joint',
    period,
    54,
    (u, a) => ({ p: [0, 1.904 - 0.953, 0.03], spin: [-11 + 24 * Math.sin(a), 29 * Math.cos(a), 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.37, 0.036], period, 0.563, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/relay_dish',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 625,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
