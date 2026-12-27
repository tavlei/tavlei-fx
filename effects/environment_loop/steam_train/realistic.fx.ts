// A miniature steam engine pumps its connecting rods while the chimney throws rhythmic puffs of smoke. A bright headlamp cuts through the exhaust.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, flue, lamplight, weld } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('night_train', period, 3.363),
  ...clockwork(
    'link',
    'connecting_rod',
    period,
    60,
    (_, a) => ({ p: [-0.019 + 0.108 * Math.cos(3 * a), -0.614 + 0.108 * Math.sin(3 * a), 0] }),
    { gain: 1.179, smooth: true },
  ),
  ...flue('steam', [0.807, 0.579, 0], period, 1.348, -0.906),
  ...puffs(
    'steam_low',
    [-0.129, -0.652, 0.376],
    0.207,
    period,
    0.743,
    [-1.199, 0.341, 0.044],
    [0.275, 0.664],
    swell('#e6ddc8', '#9dafd0', 0.716),
    paint(sprite('smoke_wisp'), 3, 1.168),
    { rate: 16, count: 2, sheet },
  ),
  ...lamplight('lamp', [1.33, -0.049, 0.176], period, 0.869, pulseTone('#f8ab43', '#fff6b2', 0.559, 0.833)),
  ...ring(4, (_, i) => weld('axle_' + i, [-0.941 + i * 0.622, -0.873, 0.43], i * 0.71, 7)),
];
export default defineEffect({
  id: 'environment_loop/steam_train',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
