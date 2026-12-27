// An icy fuse runs along a suspended line. A curtain of fine blue sparks descends in ripples with bright points at the lower edge.
import { nib, haze } from '../../../spec/src/channel';
import { sparkPath, fuse, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const apex: Vec3 = [-1.524, 2.127, 0.132];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.487, -0.38], 3.538, 2.513, {
    phase: 'impact',
    tint: '#372852',
    gain: 0.914,
    order: -3,
    turn: 6.7,
  }),
  ...fuse('wire', [-1.522, 0, 0.134], apex, 0.39, '#40d3ff'),
  ...Array.from({ length: 29 }, (_, i) => {
    const u = i / 28,
      x = (u - 0.5) * 3.05,
      y = 2.112 + 0.369 * Math.sin(8 * u),
      z = 0.134 * Math.cos(5.79 * u);
    const t = u * 0.906,
      p: Vec3 = [x, y, z],
      q: Vec3 = [x + 0.124, 0.386 + 0.318 * Math.cos(9.43 * u), z];
    return [
      ...nib('wire_' + i, p, 0.316, 0.431, fade('#ffffff', '#55d9ff'), { phase: 'impact', time: t }),
      ...sparkPath('fall_' + i, p, q, 1.058, i % 3 ? fade('#acf9ff', '#1a65dd') : fade('#fff2fc', '#bf75ee'), {
        size: i % 3 ? 0.036 : 0.064,
        time: t,
        rise: 0.39,
        tail: 0.813,
      }),
      ...sparkPath('drip_' + i, p, [x - 0.091, q[1] + 0.39, z], 0.801, fade('#d4fff8', '#3c99ff'), {
        size: 0.023,
        time: t + 0.091,
        rise: 0.17,
        tail: 0.55,
      }),
      ...glimmer('bottom_' + i, q, t + 1.012, 0.519, 0.201, swell('#c3fcff', '#8fcfff'), 5, 0.067),
    ];
  }).flat(),
];
export default defineEffect({
  id: 'celebration/meteor_curtain',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.981,
  phases: phases(['anticipation', 0.39], ['impact', 2.354], ['dissipation', 2.981]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
