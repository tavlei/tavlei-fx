// An angular reactor core hangs behind two pairs of charged rails.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('ion_fortress', 'hail_point', 2.7, 25, 9, '#1874d3', '#a8ffff', 76, 24)];
export default defineEffect({
  id: 'shield/ion_fortress',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1407,
  duration: 2.7,
  phases: phases(['loop', 2.7], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
