// A gliding bird floats over a narrow diamond-shaped ice crest.
import { bastion } from '../../../spec/src/bastions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bastion('silver_snowbird', 'meteor_dent', 3, -25, 4, '#1874d3', '#a8ffff', 41, 19),
];
export default defineEffect({
  id: 'shield/silver_snowbird',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 1402,
  duration: 3,
  phases: phases(['loop', 3], ['proc', 0.881]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
