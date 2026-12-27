// A pair of twisting silk ribbons tow a dozen fluttering paper kites.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('silk_stream', 2.34, ['#e3ffff', '#49d2dc', '#30618c'], {
    core: 'silk',
    detail: 'season_kite',
    angle: 14,
    lift: 0.631,
    life: 1.224,
    gravity: 0.884,
    lanes: 4,
    width: 0.926,
    particle: 0.296,
    shape: 'wave',
  }),
];
export default defineEffect({
  id: 'cone/silk_stream',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 722,
  duration: 2.34,
  phases: phases(['loop', 2.34]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
