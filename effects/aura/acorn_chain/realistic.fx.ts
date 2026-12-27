// An oak wreath sends turquoise leaves and copper acorns around the caster.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...regaliaAura('acorn_chain', 'wheel', 'briar', 2.7, 20, '#b57a42', '#88ffe5', 2.318),
];
export default defineEffect({
  id: 'aura/acorn_chain',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 737,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
