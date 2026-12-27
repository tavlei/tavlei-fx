// Sharp blue needles flick through a low, dense stream of frost crystals.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('arctic_needle', 1.69, ['#e7ffff', '#47b6ff', '#33419c'], {
    core: 'smoke',
    detail: 'season_crystal',
    angle: 17,
    lift: 0.83,
    life: 0.97,
    gravity: 2.39,
    lanes: 8,
    width: 0.626,
    particle: 0.19,
    shape: 'drill',
    payload: 'shot_needle',
  }),
];
export default defineEffect({
  id: 'cone/arctic_needle',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 703,
  duration: 1.69,
  phases: phases(['loop', 1.69]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
