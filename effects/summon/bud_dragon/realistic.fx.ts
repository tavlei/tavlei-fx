// A sleepy dragon opens a flower with its breath, bobbing under a wreath of leaves.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'bud_dragon',
    1.145,
    'bob',
    0.351,
    [0, 0.721, 0.546],
    (a, u) => [0, 0, -274 * u],
    '#238639',
    '#e2fa57',
    0.45,
  ),
];
export default defineEffect({
  id: 'summon/bud_dragon',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1031,
  duration: 2.61,
  phases: phases(['anticipation', 0.45], ['release', 2.189], ['dissipation', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
