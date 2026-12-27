// A wooden bucket lifts a glowing draught from a stone well. Droplets return to the pool and a little burst of starlight marks the wish.
import { thread, nib } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, solid, glow, phases, stroke, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('old_well', period, 2.609, 1, 0),
  ...clockwork(
    'pail',
    'well_pail',
    period,
    60,
    (_, a) => ({ p: [0, -0.536 - 0.371 * Math.cos(a), 0.146], spin: [0, 22 * Math.sin(a), 0] }),
    { smooth: true },
  ),
  ...ring(60, (a, i) =>
    stroke(
      'rope_' + i,
      'loop',
      [0, 0.484, 0.127],
      [0, -0.063 - 0.371 * Math.cos(a), 0.141],
      0.021,
      0.0668,
      solid('#c58c56'),
      { anchor: 'source', time: i / 15 + 1 / 120, order: 1 },
    ),
  ),
  ...ring(6, (_, i) =>
    thread(
      'drops_' + i,
      [0, -0.131, 0.227],
      [0.239 * Math.cos(i), -0.451, 0.249],
      0.065,
      0.466,
      fade('#ecffff', '#19a1ff'),
      { phase: 'loop', time: 1.586 + i * 0.119, rise: 0.047, count: 4, spread: 0.043 },
    ),
  ),
  ...lamplight('pool', [0, -0.313, 0.412], period, 1.247, pulseTone('#177abb', '#6cfeff', 0.361, 0.694)),
  ...shimmer(
    'wish',
    'loop',
    [0, 0.199, 0.16],
    0.16,
    32,
    1.057,
    0.315,
    swell('#fff5a2', '#ffa331'),
    1.816,
    0.712,
    'sky_sparkle',
  ),
  ...nib('wink', [0, 0.392, 0.272], 0.894, 0.656, swell('#fff8b7', '#ffa338'), { time: 1.798, phase: 'loop' }),
  ...puffs(
    'coins',
    [0, -0.314, 0],
    0.284,
    period,
    1.691,
    [0.09, 0.511, 0.113],
    [0.041, 0.111],
    swell('#c9fcff', '#68b7ff'),
    glow(1.473, 3),
    { rate: 14, count: 2, noise: 0.214 },
  ),
];
export default defineEffect({
  id: 'environment_loop/wishing_well',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
  rigView: 'elevated',
});
