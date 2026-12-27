// Induction towers exchange a wandering electrical arc. It forks to the floor on alternate discharges and spits white sparks from the tips.
import { streamers } from '../../../spec/src/voltage';
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { plot, lamplight } from '../../../spec/src/machinery';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#4369fb'),

  ...plot('coil_pair', period, 2.736, 1, 0),
  ...ring(8, (a, i) => {
    const left: Vec3 = [-0.966, 0.479, 0.036],
      right: Vec3 = [0.966, 0.479, 0.036],
      p: Vec3 = [0.268 * Math.cos(a), 0.464 + 0.372 * Math.sin(3 * a), 0.101];
    return [
      ...streamers('first_' + i, 'loop', left, p, 0.375 * i, 0.227, 0.296, 'source', i % 3),
      ...streamers('second_' + i, 'loop', p, right, 0.375 * i, 0.239, 0.294, 'source', (i + 1) % 4),
      ...(i % 2
        ? []
        : streamers(
            'earth_' + i,
            'loop',
            p,
            [0.261 * Math.cos(a), -0.831, 0.041],
            0.375 * i + 0.104,
            0.227,
            0.194,
            'source',
            i % 4,
          )),
      ...shimmer(
        'spray_' + i,
        'loop',
        i % 2 ? left : right,
        0.166,
        18,
        0.494,
        0.194,
        fade('#efffff', '#4e97fe'),
        0.375 * i,
        0.31,
      ),
    ];
  }),
  ...ring(2, (_, i) =>
    lamplight(
      'pole_' + i,
      [i ? 0.996 : -0.996, 0.479, 0.093],
      period,
      1.327,
      pulseTone('#303fff', '#66ccff', 0.431, 0.823),
    ),
  ),
];
export default defineEffect({
  id: 'zone/arc_fence',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
