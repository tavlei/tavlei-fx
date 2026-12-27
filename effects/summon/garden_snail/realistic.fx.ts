// A travelling garden snail with a brightly coiled house and two stalk eyes.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('snail', 'crawl', 1.263, -43, 0.219, 0.65, '#498748', '#c8fb8a', 'leaf')];
export default defineEffect({
  id: 'summon/garden_snail',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.918,
  phases: phases(['anticipation', 0.65], ['release', 2.367], ['dissipation', 2.918]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
