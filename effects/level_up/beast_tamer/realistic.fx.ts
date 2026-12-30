// Four turquoise pads and a pale claw mark form the beast master’s paw.
import { distinction } from '../../../spec/src/honors';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...distinction('beast_tamer', '#d57743', '#8cfdff', {
    start: 0.862,
    turn: 360,
    flip: false,
    sway: -0.252,
    spin: -9,
    sparks: 13,
    reach: 1.577,
  }),
];
export default defineEffect({
  id: 'level_up/beast_tamer',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 188,
  duration: 2.268,
  phases: phases(['anticipation', 0.361], ['impact', 2.042], ['linger', 2.268]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
