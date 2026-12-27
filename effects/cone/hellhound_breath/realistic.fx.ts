// Three black smoke plumes chase a line of glowing pieces of slag.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('hellhound_breath', 2.21, ['#ffdb7a', '#f44509', '#6a1718'], {
    core: 'smoke',
    detail: 'forge_grain',
    angle: 10,
    lift: 0.131,
    life: 0.918,
    gravity: 1.586,
    lanes: 3,
    width: 0.904,
    particle: 0.33,
    shape: 'fork',
    payload: 'march_magma',
  }),
];
export default defineEffect({
  id: 'cone/hellhound_breath',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 707,
  duration: 2.21,
  phases: phases(['loop', 2.21]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
