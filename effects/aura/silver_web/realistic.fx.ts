// A silver web with violet knots stretches between two dark claws.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...regaliaAura('silver_web', 'breath', 'lace', 3.15, 13, '#6735ce', '#ffed9d', 2.49)];
export default defineEffect({
  id: 'aura/silver_web',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 730,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
