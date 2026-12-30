// A living sample spins in an open incubation pod between two ribbed filters.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('post_bio_foundry', period, 3.079),
  ...clockwork(
    'joint',
    'post_bio_foundry_joint',
    period,
    63,
    (u, a) => ({ p: [0, 1.28 + 0.056 * Math.sin(a) - 0.953, 0], spin: [0, 360 * u, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.314, 0.312], period, 0.501, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/bio_foundry',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 634,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
