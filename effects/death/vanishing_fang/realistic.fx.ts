// A grinning mouth with two long fangs evaporates into violet dust.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('vanishing_fang', ['#ffb8ec', '#bc54fb', '#431661'], 1.254, 6, -0.372, 1.432, 0),
];
export default defineEffect({
  id: 'death/vanishing_fang',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 612,
  duration: 1.623,
  phases: phases(['impact', 0.471], ['linger', 1.254], ['dissipation', 1.623]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
