// The crusher creeps up its rails and holds over the block. Its drop releases two banks of dust and a ring of fire.
import { echoAt } from '../../../spec/src/wayfinding';
import { clockwork, plot } from '../../../spec/src/machinery';
import { beats, grit, piston, hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#f94d26'),

  ...plot('stone_arch', period, 3.046, 1, 0),
  ...clockwork(
    'head',
    'sliding_press',
    period,
    60,
    (u) => ({ p: [0, -0.643 + 1.166 * piston(u, 0.096, 0.449, 0.691, 0.77), 0] }),
    { smooth: true },
  ),
  ...grit('left', [-0.697, -0.71, 0.53], 2.303, 1.119),
  ...grit('right', [0.713, -0.699, 0.49], 2.301, 1.034),
  ...echoAt('quake', [0, -0.689, 0], 3.241, 0.658, fade('#ffca62', '#ee3d16'), 'loop', 2.303),
  ...beats('danger', [0, 1.309, 0.474], period, 3, swell('#fff098', '#f44315'), 0.717, 1.358),
];
export default defineEffect({
  id: 'zone/stamp_press',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
