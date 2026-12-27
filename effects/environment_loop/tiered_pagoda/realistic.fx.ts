// A four-storey pagoda with upturned eaves and a swinging red prayer bell.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('wonder_tiered_pagoda', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_tiered_pagoda_joint',
    period,
    54,
    (u, a) => ({ p: [0, 0.664 - 0.953, 0.826], spin: [4 * Math.sin(a), 0, 23 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.562, 0.86], period, 0.49, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/tiered_pagoda',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 401,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
