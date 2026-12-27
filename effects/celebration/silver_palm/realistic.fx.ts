// A bright trunk rises in three parallel streaks. Heavy fronds bend outward and a silver curtain falls one leaf at a time.
import { haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { gradient, fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.683, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.563, -0.38], 3.411, 1.771, {
    phase: 'impact',
    tint: '#38213a',
    gain: 0.914,
    order: -3,
    turn: 8.6,
  }),
  ...ring(3, (a, i) => fuse('white_' + i, radial(a, 0.141, 0.04), apex, 0.513, '#addbff')),
  ...salute('frost', apex, 0, '#7cddff', 1.04),
  ...ring(13, (a, i) => {
    const q = radial(a, 1.372, 0.771 + 0.112 * (i % 4));
    return [
      ...sparkPath(
        'palm_' + i,
        apex,
        q,
        0.976,
        gradient([0, '#ffffff', 1], [0.79, '#9dffff', 1], [1, '#3c91fb', 0.48]),
        { size: 0.079, rise: 0.823, tail: 0.861 },
      ),
      ...sparkPath('drop_' + i, q, [q[0] * 1.079, 0.025, q[2] * 1.079], 0.591, fade('#d8ffff', '#3992ff'), {
        size: 0.044,
        time: 0.942,
        rise: 0.057,
        tail: 0.812,
      }),
      ...glimmer('foliage_' + i, q, 0.933, 0.672, 0.219, swell('#c5fcff', '#7299fe'), 7, 0.083),
    ];
  }),
  ...ring(4, (a, i) =>
    sparkPath('trunk_' + i, radial(a, 0.189, 0.07), apex, 0.911, fade('#e0feff', '#6892ec'), {
      size: 0.031,
      tail: 0.91,
      rise: 0.394,
    }),
  ),
];
export default defineEffect({
  id: 'celebration/silver_palm',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.362,
  phases: phases(['anticipation', 0.513], ['impact', 1.513], ['dissipation', 2.362]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
