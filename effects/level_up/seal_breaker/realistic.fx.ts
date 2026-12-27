// A diagonal golden key with two steps crosses the centre of an open seal.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('seal_breaker', '#d57743', '#8cfdff', {
    start: 0.982,
    turn: -360,
    flip: false,
    sway: -0.252,
    spin: -9,
    sparks: 10,
    reach: 1.513,
  }),
];
export default defineEffect({
  id: 'level_up/seal_breaker',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 197,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
