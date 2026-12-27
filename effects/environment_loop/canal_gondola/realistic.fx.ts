// A high-prowed gondola slips past a canal palace with striped posts.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('trip_canal_gondola', period, 3.079),
  ...clockwork(
    'joint',
    'trip_canal_gondola_joint',
    period,
    60,
    (u, a) => ({
      p: [0.726 * Math.cos(a), 0.285 + 0.033 * Math.sin(2 * a) - 0.953, 0.615],
      spin: [3 * Math.sin(a), 7 * Math.cos(a), 3 * Math.sin(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.16, 0.429, 0.074], period, 0.365, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/canal_gondola',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 807,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
