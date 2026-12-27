// A compass rose with split points and a set of floating wedges glides across the shoulders.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...regaliaAura('sand_compass', 'reverse', 'solstice', 2.55, 14, '#b57a42', '#88ffe5', 2.576),
];
export default defineEffect({
  id: 'aura/sand_compass',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 731,
  duration: 2.55,
  phases: phases(['loop', 2.55]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
