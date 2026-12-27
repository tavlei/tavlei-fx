// A miniature pirate boat arcs through the gantry. The pendulum slows at either end of the swing and catches a flash of light at the bottom.
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, glow, phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('swing_arch', period, 2.693),
  ...clockwork(
    'pirate',
    'swing_hull',
    period,
    60,
    (_, a) => ({ p: [0, 1.328, 0], spin: [0, 0, 45 * Math.sin(a)] }),
    { gain: 1.264 },
  ),
  ...lamplight('spindle', [0, 1.334, 0.591], period, 1.104, pulseTone('#ec721f', '#ffe16c', 0.38, 0.673)),
  ...ring(2, (_, i) => [
    ...shimmer(
      'rush_' + i,
      'loop',
      [0, -0.424, 0.273],
      0.483,
      17,
      0.711,
      0.192,
      swell('#ffef88', '#f36c21'),
      i * 1.5,
      0.188,
    ),
    ...puffs(
      'wake_' + i,
      [0, -0.647, 0.03],
      0.111,
      period,
      0.631,
      [i ? -1.166 : 1.166, 0.49, 0],
      [0.084, 0.211],
      swell('#e19740', '#e14621'),
      glow(1.21, 3),
      { rate: 1, start: i * 1.5, count: 12, speed: [0.038, 0.49] },
    ),
  ]),
];
export default defineEffect({
  id: 'environment_loop/swing_boat',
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
