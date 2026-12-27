// Two rising comets meet and a curved fan of pink points draws a heart. The tips break into red sparks as the outline falls.
import { haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.43, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.334, -0.38], 3.49, 1.762, {
    phase: 'impact',
    tint: '#4c3239',
    gain: 0.914,
    order: -3,
    turn: 2.7,
  }),
  ...fuse('one', [-0.933, 0.074, 0], apex, 0.52, '#ff4882'),
  ...fuse('two', [0.933, 0.074, 0], apex, 0.52, '#ff4882'),
  ...salute('heart', apex, 0, '#ff477f', 0.962),
  ...ring(36, (a, i) => {
    const r = Math.sin(a),
      p: Vec3 = [
        1.4 * r ** 3,
        1.467 + 0.078 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)),
        0.197 * Math.sin(a * 3),
      ];
    return [
      ...sparkPath('silk_' + i, apex, p, 0.829, swell('#ffdbf1', '#ff2863'), {
        rise: 0.071,
        size: 0.063,
        tail: 0.302,
      }),
      ...glimmer('heart_' + i, p, 0.75, 0.83, 0.306, fade('#ffe5ed', '#ff315e'), 4, 0.026),
    ];
  }),
  ...glimmer('core', apex, 0.736, 0.74, 0.351, fade('#fff4ad', '#ff8a32'), 23, 0.389),
];
export default defineEffect({
  id: 'celebration/heart_shell',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.36,
  phases: phases(['anticipation', 0.52], ['impact', 1.513], ['dissipation', 2.36]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
