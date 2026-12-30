// A round sun emerges over three banks of cloud and rising wind.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('clear_sky', ['#fffffe', '#78dae5', '#366ba1'], 1.316, 14, 0.651, 1.588, 0.607),
];
export default defineEffect({
  id: 'spawn/clear_sky',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 620,
  duration: 2.687,
  phases: phases(['anticipation', 0.607], ['impact', 1.676], ['linger', 1.923], ['dissipation', 2.687]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
