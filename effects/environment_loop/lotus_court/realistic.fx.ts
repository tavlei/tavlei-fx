// An eight-sided water court with six stone lights around a revolving lotus blossom.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('wonder_lotus_court', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_lotus_court_joint',
    period,
    54,
    (u, a) => ({ p: [0, 1.067 + 0.042 * Math.sin(2 * a) - 0.953, 0], spin: [0, 180 * u, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.769, 0.09], period, 0.533, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/lotus_court',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 419,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
