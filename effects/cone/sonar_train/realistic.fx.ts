// Resonant hoops grow around a fine echo that bounces twice between two registers.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('sonar_train', 2.08, ['#e2fff9', '#69ece5', '#2685b4'], {
    core: 'thread',
    detail: 'season_ring',
    angle: 5,
    lift: 0.154,
    life: 1.178,
    gravity: 0.429,
    lanes: 4,
    width: 0.619,
    particle: 0.498,
    shape: 'wave',
    payload: 'sonic_hoop',
  }),
];
export default defineEffect({
  id: 'cone/sonar_train',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 713,
  duration: 2.08,
  phases: phases(['loop', 2.08]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
