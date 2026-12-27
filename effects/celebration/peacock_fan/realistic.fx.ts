// A tail of fan-shaped green plumes opens above a blue centre. Two concentric layers finish in gold and turquoise eyes.
import { nib, haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 0.416, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.409, -0.38], 3.521, 2.09, {
    phase: 'impact',
    tint: '#372852',
    gain: 0.914,
    order: -3,
    turn: 4.6,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.253),

  ...salute('core', apex, 0, '#50dbaf', 0.875),
  ...Array.from({ length: 17 }, (_, i) => {
    const a = (i - 8) * 0.145,
      r = i % 2 ? 1.527 : 2.072;
    const q: Vec3 = [r * 0.846 * Math.sin(a), 0.439 + r * Math.cos(a), -0.254 * Math.cos(a * 4)];
    const t = 0.094 * Math.abs(i - 8);
    return [
      ...sparkPath('plume_' + i, apex, q, 0.831, swell('#5afced', i % 2 ? '#126dfe' : '#34de77'), {
        size: 0.063,
        rise: 0.199,
        tail: 0.897,
        time: t * 0.432,
      }),
      ...glimmer('eye_' + i, q, 0.763 + t * 0.432, 0.934, 0.268, fade('#fff098', '#fb9942'), 7, 0.157),
      ...nib('iris_' + i, q, 0.241, 0.852, swell('#5dfaff', '#147bff'), {
        phase: 'impact',
        time: 0.698 + t * 0.432,
        texture: 'disc',
      }),
    ];
  }).flat(),
  ...chrysanthemum('bib', apex, {
    n: 29,
    reach: 0.539,
    life: 0.965,
    tint: swell('#6cfff2', '#2164d6'),
    opt: { time: 0.379, rise: 0.164, size: 0.046 },
  }),
];
export default defineEffect({
  id: 'celebration/peacock_fan',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.421,
  phases: phases(['anticipation', 0.253], ['impact', 1.513], ['dissipation', 2.421]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
