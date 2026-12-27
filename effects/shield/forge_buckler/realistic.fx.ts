// A black iron anvil and a raised hammer occupy a chamfered foundry plate.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('forge_buckler', 'hour_crack', 3.3, 25, 5, '#bb5c2b', '#76f5de', 6, 22)];
export default defineEffect({
  id: 'shield/forge_buckler',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1397,
  duration: 3.3,
  phases: phases(['loop', 3.3], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
