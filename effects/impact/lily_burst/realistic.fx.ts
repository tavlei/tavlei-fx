// A small rosette blooms at contact, then casts five pollen trails upward.
import { contactPrint } from '../../../spec/src/contacts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...contactPrint('lily_burst', '#c61579', '#fff3a6', 1.104, [21, 46, 94, 128, 158], 0.309),
];
export default defineEffect({
  id: 'impact/lily_burst',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 924,
  duration: 1.38,
  phases: phases(['impact', 0.369], ['dissipation', 1.38]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
