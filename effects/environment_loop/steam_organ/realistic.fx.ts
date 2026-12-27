// A fairground organ exhales a sequence of coloured vapours. Each pipe gives a distinct flash, followed by a shower of motes above its mouth.
import { nib } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { puffs } from '../../../spec/src/habitat';
import { plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('pipe_keys', period, 2.643, 1, -11),
  ...[0, 3, -2, 1, -3, 2, -1, 4, -4, 1, 0, 2].flatMap((i, k) => {
    const p: Vec3 = [0.226 * i, 1.496 - 0.317 * Math.abs(i), 0.042 * i],
      time = (period * k) / 12,
      tint = ['#cf72ff', '#4cf9cb', '#ffac45'][k % 3]!;
    return [
      ...nib('puff_' + k, p, 0.609, 0.459, fade('#fffef5', tint), { phase: 'loop', time, texture: 'soft_circle' }),
      ...shimmer(
        'score_' + k,
        'loop',
        p,
        0.05,
        13,
        0.777,
        0.239,
        swell('#fff5dd', tint),
        time,
        0.653,
        'sky_sparkle',
      ),
      ...puffs(
        'steam_' + k,
        p,
        0.022,
        period,
        1.079,
        [0.113, 0.539, 0],
        [0.248, 0.586],
        swell(tint, '#a3abdc', 0.747),
        paint(sprite('smoke_wisp'), 1, 1.232),
        { rate: 1, start: time, sheet, count: 4, speed: [0.073, 0.201] },
      ),
    ];
  }),
];
export default defineEffect({
  id: 'environment_loop/steam_organ',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
