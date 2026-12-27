// Long green scythes close around the silver crest of a kite shield.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bastion('mantis_plate', 'twin_blade', 2.7, -21, 6, '#248741', '#edfc6d', -71, 19, 2.426),
];
export default defineEffect({
  id: 'shield/mantis_plate',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1386,
  duration: 2.7,
  phases: phases(['loop', 2.7], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
