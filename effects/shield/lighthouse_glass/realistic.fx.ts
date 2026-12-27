// A striped watchtower projects its beam across a blue shield.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bastion('lighthouse_glass', 'spark_jack', 2.4, 21, 5, '#1874d3', '#a8ffff', -36, 24),
];
export default defineEffect({
  id: 'shield/lighthouse_glass',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1391,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
