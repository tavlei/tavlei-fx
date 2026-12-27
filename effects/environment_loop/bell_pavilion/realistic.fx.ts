// A hanging bell swings beneath lacquered eaves. Each side of the swing sends another soft wave across the steps.
import { nib } from '../../../spec/src/channel';
import { cycling } from '../../../spec/src/momentum';
import { shimmer } from '../../../spec/src/remedies';
import { echoAt } from '../../../spec/src/wayfinding';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('belfry', period, 2.956),
  ...clockwork(
    'bell',
    'peal',
    period,
    45,
    (_, a) => ({ p: [0, 0.661, 0.092], spin: [0, 0, 39 * Math.sin(a)] }),
    { gain: 1.341 },
  ),
  ...ring(2, (a, i) => {
    const tip: Vec3 = [Math.cos(a) * 0.473, 0.047, 0.068],
      t = 0.75 + i * 1.5;
    return [
      ...nib('clap_' + i, tip, 0.669, 0.571, swell('#ffeb9a', '#ff8321'), { phase: 'loop', time: t }),
      ...shimmer('chord_' + i, 'loop', tip, 0.152, 19, 0.796, 0.153, swell('#ffefbc', '#fd5928'), t, 0.323),
      ...ring(3, (_, j) =>
        echoAt(
          'resonate_' + i + '_' + j,
          [0, -0.618, 0],
          3.131,
          1.034,
          fade('#ffdf85', '#fa8323'),
          'loop',
          t + 0.219 * j,
        ),
      ),
    ];
  }),
  ...puffs(
    'petals',
    [-0.891, 0.977, -0.228],
    0.639,
    period,
    1.651,
    [0.94, -0.744, 0.184],
    [0.093, 0.25],
    swell('#ffdec1', '#f37d86'),
    paint(sprite('sky_petal'), 3, 1.32),
    { rate: 13, sheet: cycling(10, 4), turn: [-94, 157], noise: 0.216 },
  ),
];
export default defineEffect({
  id: 'environment_loop/bell_pavilion',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
