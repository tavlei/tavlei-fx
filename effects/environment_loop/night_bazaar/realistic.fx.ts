// A chain of five lanterns ripples from amber to coral over a quay. Moths follow a figure eight above the fruit crates.
import { nib } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { plot, lamplight } from '../../../spec/src/machinery';
import { motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('dock_arch', period, 2.884),
  ...[-2, -1, 0, 1, 2].flatMap((n, i) => [
    ...lamplight(
      'lamp_' + i,
      [0.239 * n, 0.713 - 0.079 * Math.abs(n), 0.186],
      period,
      0.426,
      pulseTone('#ef4929', '#ffb824', 0.423, 0.743),
    ),
    ...nib(
      'round_' + i,
      [0.239 * n, 0.713 - 0.079 * Math.abs(n), 0.183],
      0.696,
      0.993,
      fade('#ffefaa', '#ff751a'),
      { phase: 'loop', time: i * 0.456 },
    ),
  ]),
  ...motePath(
    'swarm',
    period,
    49,
    (a) => [1.19 * Math.sin(a), -0.219 + 0.511 * Math.sin(2 * a), 0.417 + 0.089 * Math.cos(4 * a)],
    fade('#ffffbc', '#ff8e26'),
    0.196,
    0.603,
    'sky_sparkle',
    0.178,
  ),
  ...puffs(
    'motes',
    [0, -0.614, 0.623],
    0.341,
    period,
    1.318,
    [0.083, 0.611, 0.03],
    [0.02, 0.083],
    swell('#ffe6ad', '#ff9641'),
    glow(1.473, 3),
    { rate: 23, noise: 0.182, speed: [0.182, 0.499] },
  ),
];
export default defineEffect({
  id: 'environment_loop/night_bazaar',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
