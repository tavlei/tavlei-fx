// Red blades slice through a segmented crimson whip tipped in gold.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('garnet_whip', 1.82, ['#fff0b7', '#ec2541', '#742339'], {
    core: 'silk',
    detail: 'scribe_crescent',
    angle: 9,
    lift: 0.089,
    life: 1.042,
    gravity: 0.574,
    lanes: 4,
    width: 0.748,
    particle: 0.384,
    shape: 'wave',
    payload: 'shot_hatchet',
  }),
];
export default defineEffect({
  id: 'cone/garnet_whip',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 725,
  duration: 1.82,
  phases: phases(['loop', 1.82]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
