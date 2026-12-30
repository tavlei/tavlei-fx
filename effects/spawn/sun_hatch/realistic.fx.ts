// Sun rays split a rough eggshell as a young star rises.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('sun_hatch', ['#fffcd9', '#f8b328', '#ad5214'], 1.44, 9, 0.186, 1.198, 0.422),
];
export default defineEffect({
  id: 'spawn/sun_hatch',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 615,
  duration: 2.626,
  phases: phases(['anticipation', 0.422], ['impact', 1.591], ['linger', 1.862], ['dissipation', 2.626]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
