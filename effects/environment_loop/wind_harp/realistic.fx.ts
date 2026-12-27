// Nine strings span the two pillars of a sea harp. A broad plectrum sweeps across them.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('wonder_wind_harp', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_wind_harp_joint',
    period,
    63,
    (u, a) => ({ p: [0.68 * Math.sin(a), 0.287 - 0.953, 0.211], spin: [0, 0, -5 * Math.cos(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.486, 0], period, 0.57, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/wind_harp',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 416,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
