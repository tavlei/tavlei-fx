// Eight violet comets split simultaneously into crisp four-point crosses. Short gold tails descend behind them.
import { nib, haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, solid, phases, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.455, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.362, -0.38], 3.438, 1.876, {
    phase: 'impact',
    tint: '#31365a',
    gain: 0.914,
    order: -3,
    turn: 3.4,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.42),

  ...salute('bang', apex, 0, '#8448ff', 0.972),
  ...ring(8, (a, i) => {
    const p: Vec3 = [Math.cos(a) * 1.086, 1.382 + Math.sin(a) * 1.06, 0.193 * Math.sin(2 * a)],
      t = 0.614 + 0.041 * (i % 2);
    return [
      ...sparkPath('split_' + i, apex, p, t, solid('#b383ff'), { tail: 0.611, rise: 0.063, size: 0.068 }),
      ...nib('blink_' + i, p, 0.446, 0.304, fade('#fff6ff', '#b16aff'), { phase: 'impact', time: t - 0.012 }),
      ...ring(
        4,
        (q, j) =>
          sparkPath(
            'branch_' + i + '_' + j,
            p,
            [p[0] + Math.cos(q) * 0.468, p[1] + Math.sin(q) * 0.447 - 0.156, p[2]],
            0.688,
            j % 2 ? swell('#ffdb82', '#ff9d23') : swell('#c3a2ff', '#7927fb'),
            { rise: 0.093, tail: 0.586, time: t, size: 0.059 },
          ),
        i * 0.296,
      ),
      ...glimmer('rain_' + i, p, t + 0.154, 1.094, 0.203, swell('#fff7bc', '#ff761a'), 6, 0.147),
    ];
  }),
  ...chrysanthemum('cinder', apex, {
    n: 15,
    reach: 0.486,
    life: 0.671,
    tint: fade('#ffeeba', '#ff8831'),
    opt: { rise: 0.013, time: 0.527 },
  }),
];
export default defineEffect({
  id: 'celebration/crossette',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.374,
  phases: phases(['anticipation', 0.42], ['impact', 1.513], ['dissipation', 2.374]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
