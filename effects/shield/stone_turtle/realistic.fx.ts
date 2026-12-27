// A mosaic of seven fitted plates locks together in a tortoise shell.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bastion('stone_turtle', 'glass_needle', 2.85, 21, 9, '#bb5c2b', '#76f5de', 34, 18),
];
export default defineEffect({
  id: 'shield/stone_turtle',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1401,
  duration: 2.85,
  phases: phases(['loop', 2.85], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
