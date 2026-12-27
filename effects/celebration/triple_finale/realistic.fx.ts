// A gold shell climbs above two crossing comets. Rose and teal bursts frame a white final peony with falling silver leaves.
import { haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, solid, phases, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0.061, 2.064, 0.028];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.492, -0.38], 3.673, 2.302, {
    phase: 'impact',
    tint: '#31365a',
    gain: 0.914,
    order: -3,
    turn: 6.8,
  }),
  ...fuse('red', [0.377, 0.015, 0], [-0.931, 1.342, 0.128], 0.487, '#ff5997'),
  ...fuse('teal', [-0.426, 0.015, 0], [0.983, 1.29, -0.182], 0.584, '#65eafa', 0.195),
  ...sparkPath('high', [0, 0.026, 0], apex, 0.694, solid('#ffe1a2'), {
    time: 0.389,
    phase: 'anticipation',
    rise: 0.366,
    tail: 0.642,
    size: 0.058,
  }),
  ...([[-0.931, 1.342, 0.128], [0.983, 1.29, -0.182], apex] as Vec3[]).flatMap((p, i) => {
    const time = [0.026, 0.301, 0.612][i]!,
      color = ['#ff4a81', '#4bedff', '#f4c058'][i]!;
    return [
      ...salute('flare_' + i, p, time, color, i === 2 ? 1.332 : 0.812),
      ...chrysanthemum('jet_' + i, p, {
        n: i === 2 ? 41 : 23,
        reach: i === 2 ? 1.038 : 0.779,
        life: 0.821 + i * 0.093,
        offset: 0.264,
        tint: fade('#fffbe0', color),
        opt: { size: 0.067, tail: 0.508, rise: 0.193, time },
      }),
      ...chrysanthemum('pin_' + i, p, {
        n: 13,
        reach: 0.543,
        life: 0.793,
        offset: 0.114,
        tint: swell(color, '#ffefde'),
        opt: { size: 0.046, tail: 0.301, time: time + 0.202, rise: 0.102 },
      }),
      ...glimmer('dew_' + i, p, time + 0.716, 0.924, 0.307, swell(color, '#ffe4ec'), 35, 0.712),
    ];
  }),
];
export default defineEffect({
  id: 'celebration/triple_finale',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.861,
  phases: phases(['anticipation', 0.481], ['impact', 2.162], ['dissipation', 2.861]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
