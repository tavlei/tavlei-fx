// Three green scrolls rise from a rounded bronze cauldron.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...bastion('mist_fort', 'steam_pop', 2.55, 13, 7, '#248741', '#edfc6d', 20, 24)];
export default defineEffect({
  id: 'shield/mist_fort',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1399,
  duration: 2.55,
  phases: phases(['loop', 2.55], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
