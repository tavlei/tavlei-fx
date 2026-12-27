// A hooked blade spins over split logs while a moving fan of sawdust builds up below the feed table.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, chips, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('saw_hut', period, 2.637),
  ...clockwork('blade', 'cutting_disc', period, 60, (u) => ({ p: [0, 0.103, 0.409], spin: [0, 0, -u * 360] })),
  ...puffs(
    'chips',
    [-0.339, -0.325, 0.598],
    0.05,
    period,
    0.669,
    [-1.12, 0.949, 0.23],
    [0.05, 0.157],
    swell('#ffe9ac', '#a95d28'),
    paint(sprite('rock_chips'), 4, 1.491),
    { count: 3, rate: 29, turn: [-150, 126], gravity: 4.98, speed: [0.38, 0.994], sheet: chips },
  ),
  ...lamplight('hot', [-0.34, -0.321, 0.588], period, 0.53, pulseTone('#f58945', '#ffe7ab', 0.426, 0.741)),
];
export default defineEffect({
  id: 'environment_loop/sawmill',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
