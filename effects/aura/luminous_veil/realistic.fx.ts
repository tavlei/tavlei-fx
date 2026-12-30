// Rows of hanging teal gems and gold chains trace a curved ceremonial veil.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...regaliaAura('luminous_veil', 'rise', 'lace', 3.15, 20, '#b57a42', '#88ffe5', 2.06),
];
export default defineEffect({
  id: 'aura/luminous_veil',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 725,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
