// A frilled lizard with six orange spots and a blue-tipped coiling tail.
import { escort } from '../../../spec/src/guardians';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...escort('lizard', 'crawl', 1.302, 32, 0.154, 0.7, '#228555', '#cdff8a', 'leaf')];
export default defineEffect({
  id: 'summon/frill_lizard',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 107,
  duration: 2.968,
  phases: phases(['anticipation', 0.7], ['release', 2.417], ['dissipation', 2.968]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
