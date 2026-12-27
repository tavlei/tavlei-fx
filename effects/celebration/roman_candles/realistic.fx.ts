// A row of five angled tubes fires in sequence. Each rising flare breaks into a different coloured spray with a curling trail.
import { haze } from '../../../spec/src/channel';
import { sparkPath, salute, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, solid, phases, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 0.267, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.519, -0.38], 3.554, 2.331, {
    phase: 'impact',
    tint: '#4c3239',
    gain: 0.914,
    order: -3,
    turn: 7.5,
  }),
  ...salute('flint', apex, 0, '#ffb535', 0.54, 'anticipation'),
  ...Array.from({ length: 5 }, (_, i) => {
    const color = ['#64ffbe', '#fc5090', '#ffc136', '#648fff', '#b06cff'][i]!,
      q: Vec3 = [(i - 2) * 0.627, 1.961 - 0.297 * Math.abs(i - 2), i % 2 ? 0.239 : -0.328];
    const p: Vec3 = [(i - 2) * 0.226, 0.084, 0],
      time = i * 0.232;
    return [
      ...sparkPath('lift_' + i, p, q, 0.418, solid(color), { time, rise: 0.296, size: 0.079, tail: 0.73 }),
      ...salute('salvo_' + i, q, time + 0.414, color, 0.662),
      ...chrysanthemum('spray_' + i, q, {
        n: 15,
        reach: 0.684,
        life: 0.624,
        tint: fade('#fff3d9', color),
        offset: 0.247,
        opt: { rise: 0.149, tail: 0.53, size: 0.043, time: time + 0.415 },
      }),
    ];
  }).flat(),
  ...glimmer('first', apex, 0.02, 1.031, 0.169, swell('#ffb950', '#ff671f'), 19, 0.469),
];
export default defineEffect({
  id: 'celebration/roman_candles',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.59,
  phases: phases(['anticipation', 0.181], ['impact', 1.886], ['dissipation', 2.59]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
