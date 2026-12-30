// A long-billed bird turns to inspect a glinting drop caught in its beak.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'crystal_stork',
    1.284,
    'rise',
    0.237,
    [0, 1.209, 0.063],
    (a, u) => [7 * Math.cos(a), 38 * Math.sin(a) + 19, 0],
    '#1d2d86',
    '#38aee3',
    0.65,
  ),
  ...at(
    [0, 0.774, -0.493],
    part({
      id: 'dusk',
      phase: 'anticipation',
      lifetime: 2.064,
      size: 2.984,
      color: swell('#191327', '#191327', 0.918),
      render: paint('soft_circle', -5),
    }),
  ),
];
export default defineEffect({
  id: 'summon/crystal_stork',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1030,
  duration: 2.81,
  phases: phases(['anticipation', 0.65], ['release', 2.389], ['dissipation', 2.81]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
