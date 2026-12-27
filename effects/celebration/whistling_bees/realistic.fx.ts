// A violet mine ejects a swarm of whistling embers. Each one bends into a crooked second flight before a final pinprick.
import { haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, solid, phases, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 0.623, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.181, -0.38], 3.218, 2.098, {
    phase: 'impact',
    tint: '#38213a',
    gain: 0.914,
    order: -3,
    turn: -1.3,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.316),

  ...salute('hive', apex, 0, '#cb53ff', 1.083),
  ...ring(23, (a, i) => {
    const p: Vec3 = [0.739 * Math.cos(a), 1.353 + 0.674 * Math.sin(a), 0.253 * Math.cos(a * 3)],
      q: Vec3 = [0.947 * Math.cos(a + 0.552), 1.566 + 0.711 * Math.sin(a - 0.58), 0.347 * Math.cos(a * 4)],
      z: Vec3 = [1.45 * Math.cos(a - 0.13), 1.249 + 0.943 * Math.sin(a + 0.44), 0.307 * Math.cos(a)];
    const t = 0.313 + 0.051 * (i % 4),
      end = t + 0.437;
    return [
      ...sparkPath('wing_' + i, apex, p, t, solid('#f791fb'), { size: 0.032, rise: 0.08, tail: 0.414 }),
      ...sparkPath('hover_' + i, p, q, 0.437, solid('#fff583'), {
        size: 0.043,
        noise: 0.113,
        rise: 0.213,
        time: t,
      }),
      ...sparkPath('sting_' + i, q, z, 0.569, fade('#ffd556', '#ff5c14'), {
        size: 0.059,
        noise: 0.204,
        rise: 0.137,
        time: end,
      }),
      ...glimmer('wink_' + i, z, end + 0.47, 0.409, 0.187, fade('#fff48b', '#ff7021'), 3),
    ];
  }),
];
export default defineEffect({
  id: 'celebration/whistling_bees',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.492,
  phases: phases(['anticipation', 0.316], ['impact', 1.735], ['dissipation', 2.492]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
