// Twin photovoltaic wings tilt above a sealed battery bunker and turn to follow the sun.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('post_solar_tracker', period, 3.079),
  ...clockwork(
    'joint',
    'post_solar_tracker_joint',
    period,
    66,
    (u, a) => ({ p: [0, 1.723 - 0.953, 0], spin: [-28 + 18 * Math.sin(a), 43 * Math.cos(a), 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.393, -0.479, 0.681], period, 0.461, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/solar_tracker',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 617,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
