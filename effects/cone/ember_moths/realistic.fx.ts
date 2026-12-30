// Orange moths wheel out of a bed of hot red cinders.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('ember_moths', 1.56, ['#fff9be', '#ec732b', '#90244d'], {
    core: 'spray',
    detail: 'season_moth',
    angle: 17,
    lift: 0.524,
    life: 1.052,
    gravity: -1.06,
    lanes: 7,
    width: 0.971,
    particle: 0.363,
    shape: 'rise',
  }),
];
export default defineEffect({
  id: 'cone/ember_moths',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 723,
  duration: 1.56,
  phases: phases(['loop', 1.56]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
