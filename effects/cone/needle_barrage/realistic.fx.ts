// Twin rails fire staggered green darts in two tightly packed bursts.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('needle_barrage', 1.56, ['#ddffcd', '#53ee87', '#15576c'], {
    core: 'thread',
    detail: 'sky_sparkle',
    angle: 7,
    lift: 0.148,
    life: 0.789,
    gravity: 0.633,
    lanes: 4,
    width: 0.529,
    particle: 0.116,
    shape: 'fork',
    payload: 'dart_head',
  }),
];
export default defineEffect({
  id: 'cone/needle_barrage',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 716,
  duration: 1.56,
  phases: phases(['loop', 1.56]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
