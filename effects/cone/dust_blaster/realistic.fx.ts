// Heavier chunks skip along the floor below a cone of rolling ochre dust.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('dust_blaster', 1.69, ['#fff4cf', '#cd8d4e', '#69452c'], {
    core: 'smoke',
    detail: 'rock_grit',
    angle: 15,
    lift: 0.385,
    life: 1.311,
    gravity: 2.986,
    lanes: 7,
    width: 0.948,
    particle: 0.195,
    shape: 'fall',
    payload: 'lodestone',
  }),
];
export default defineEffect({
  id: 'cone/dust_blaster',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 724,
  duration: 1.69,
  phases: phases(['loop', 1.69]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
