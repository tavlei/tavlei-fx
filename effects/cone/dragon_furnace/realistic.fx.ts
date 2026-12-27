// A turbulent red core opens into hot tongues that curl up around a fire fan.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('dragon_furnace', 1.56, ['#ffffaa', '#ff5919', '#762239'], {
    core: 'smoke',
    detail: 'sky_fuel',
    angle: 14,
    lift: 0.51,
    life: 1.129,
    gravity: -1.37,
    lanes: 5,
    width: 1.39,
    particle: 0.34,
    shape: 'fan',
  }),
];
export default defineEffect({
  id: 'cone/dragon_furnace',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 702,
  duration: 1.56,
  phases: phases(['loop', 1.56]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
