// A two-wheel fruit cart rolls below the bright crop in an orchard.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('trip_orchard_cart', period, 3.079),
  ...clockwork(
    'joint',
    'trip_orchard_cart_joint',
    period,
    66,
    (u, a) => ({ p: [0.752 * Math.cos(a), 0.475 - 0.953, 0.339], spin: [0, 0, 3 * Math.sin(a * 2)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.85, 0.388, -0.096], period, 0.396, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/orchard_cart',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 797,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
