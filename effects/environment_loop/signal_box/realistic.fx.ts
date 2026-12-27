// A striped semaphore lifts over a tiled signal house as steam escapes along a narrow track.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('signal_shed', period, 2.624),
  ...clockwork('arm', 'rail_arm', period, 54, (u, a) => ({
    p: [0.796, 0.818, 0.199],
    spin: [0, 0, -31 + 31 * Math.tanh(2.63 * Math.sin(a))],
  })),
  ...lamplight('red', [0.796, 0.814, 0.366], period, 0.811, pulseTone('#ec4431', '#fff485', 0.351, 0.779)),
  ...puffs(
    'steam',
    [-0.238, -0.527, -0.541],
    0.238,
    period,
    1.256,
    [0.871, 0.521, -0.022],
    [0.288, 0.62],
    swell('#ffded5', '#8f92b2', 0.721),
    paint(sprite('smoke_wisp'), -1, 1.274),
    { rate: 14, sheet, turn: [-106, 82], noise: 0.116 },
  ),
];
export default defineEffect({
  id: 'environment_loop/signal_box',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
