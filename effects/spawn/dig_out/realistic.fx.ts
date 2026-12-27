// The soil lifts and splits. A mole pushes through, shakes off the grit and settles in the opening.
import { prop } from '../../../spec/src/skyfall';
import { dustRoll, gritKick } from '../../../spec/src/momentum';
import { stage, solidify, dais } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  bounce,
  fade,
  swell,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const dirt = swell('#845233', '#6c4125', 0.938);
const emitters: Emitter[] = [
  ...dais(2.626, 2.414, dirt, 'gate_silt'),
  part({
    id: 'cracks',
    phase: 'anticipation',
    time: 0.274,
    lifetime: 2.057,
    size: 2.877,
    sizeOverLifetime: [
      [0, 0.267],
      [0.23, 0.93],
      [1, 1.013],
    ],
    color: fade('#965332', '#4d3930'),
    render: flat(sprite('ground_crack_b'), -1, 1.43),
  }),
  ...ring(7, (a, i) =>
    at(
      radial(a, 0.398, 0.051),
      part({
        id: 'ridge_' + i,
        phase: 'anticipation',
        size: 0.24 + 0.073 * (i % 3),
        rotation3d: [17, i * 39, i * 11],
        lifetime: 1.781,
        velocity: radial(a, 0.284, 0.739),
        gravity: 1.2765,
        collision: bounce,
        sizeOverLifetime: [
          [0, 0.157],
          [0.233, 0.97],
          [0.679, 1],
          [1, 0.686],
        ],
        color: solidify('#b47d4d'),
        render: prop('basalt', 1, 1.327),
      }),
      i * 0.061,
    ),
  ),
  ...stage('nose', 'mole', [0, 0.019, 0.047], 0.524, 1.961, 1.672, {
    spin: [1, -12, 0],
    gain: 1.083,
    curve: [
      [0, 0.109],
      [0.281, 1.046],
      [0.39, 0.941],
      [0.52, 1],
      [1, 1],
    ],
  }),
  ...[-1, 1].flatMap((s, k) => [
    ...gritKick('toss_' + k, [s * 0.397, 0.219, 0], [0.671 * s, 1.984, 0], {
      phase: 'release',
      amount: 35,
      speed: 1.681,
      life: 0.85,
    }),
    ...dustRoll('plume_' + k, [0.451 * s, 0.269, 0.127], [0.472 * s, 0.211, 0], 1.481, 0.955, {
      phase: 'release',
      time: 0.067 * k,
      kind: 'smoke_billow',
    }),
  ]),
  ...dustRoll('breath', [0, 0.856, 0.583], [0.055, 0.198, 0.282], 0.549, 0.661, {
    phase: 'release',
    time: 0.664,
    kind: 'smoke_wisp',
    dye: swell('#d9b597', '#9a806f', 0.591),
  }),
];
export default defineEffect({
  id: 'spawn/dig_out',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 2.591,
  phases: phases(['anticipation', 0.676], ['release', 1.417], ['dissipation', 2.591]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
