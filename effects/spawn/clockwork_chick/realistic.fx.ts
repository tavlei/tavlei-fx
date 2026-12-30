// A wind-up chick opens tiny wings around a diamond-shaped beak.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('clockwork_chick', ['#fffacc', '#ffaf19', '#984726'], 1.254, 13, 0.0, 1.51, 0.57),
];
export default defineEffect({
  id: 'spawn/clockwork_chick',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 619,
  duration: 2.588,
  phases: phases(['anticipation', 0.57], ['impact', 1.588], ['linger', 1.824], ['dissipation', 2.588]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
