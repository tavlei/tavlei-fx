// A tiny leaf grows inside a ribbed pod before a green flash.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('seed_capsule', ['#f7ffcc', '#77cc36', '#215b43'], 1.378, 6, -0.093, 1.198, 0.422),
];
export default defineEffect({
  id: 'spawn/seed_capsule',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 621,
  duration: 2.564,
  phases: phases(['anticipation', 0.422], ['impact', 1.541], ['linger', 1.8], ['dissipation', 2.564]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
