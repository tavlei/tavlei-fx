// Three moving ignition points chase each other around a golden wheel, throwing showers of copper sparks along the tangents.
import { nib, haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.437, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.424, -0.38], 3.628, 2.378, {
    phase: 'impact',
    tint: '#38213a',
    gain: 0.914,
    order: -3,
    turn: 5.0,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.328),

  ...salute('core', apex, 0, '#ff7519', 1.229),
  ...ring(3, (a, i) =>
    Array.from({ length: 17 }, (_, j) => {
      const q = a + (3.763 * j) / 16,
        t = j * 0.084,
        r = 0.293 + j * 0.033;
      const p: Vec3 = [Math.cos(q) * r, 1.437 + Math.sin(q) * r, 0.217 * Math.cos(q * 2)],
        end: Vec3 = [
          p[0] - 0.99 * Math.sin(q) + 0.153 * Math.cos(q),
          p[1] + 0.99 * Math.cos(q) - 0.231,
          p[2] * 1.932,
        ];
      return [
        ...nib('hot_' + i + '_' + j, p, 0.428, 0.253, fade('#fff9b2', '#ff4815'), { phase: 'impact', time: t }),
        ...sparkPath('jet_' + i + '_' + j, p, end, 0.461, fade('#ffd644', i % 2 ? '#e52c12' : '#df7b13'), {
          time: t,
          size: 0.047,
          tail: 0.771,
          rise: 0.123,
        }),
        ...glimmer('dust_' + i + '_' + j, end, t + 0.392, 0.396, 0.179, swell('#ffbf3a', '#fa5614'), 4, 0.146),
      ];
    }).flat(),
  ),
  ...glimmer('end', apex, 1.621, 0.677, 0.229, swell('#ffffda', '#eb6f17'), 37, 0.357),
];
export default defineEffect({
  id: 'celebration/sun_wheel',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.784,
  phases: phases(['anticipation', 0.328], ['impact', 2.014], ['dissipation', 2.784]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
