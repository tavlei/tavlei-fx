// Four fast footfalls leave staggered prints and short wakes of dust. Each foot pushes gravel backward.
import { inks } from '../../../spec/src/channel';
import { imprint, dustRoll, gritKick } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sphere, sprite, fade, streak, phases, part, at, ring, colors } from '../../../spec/src/layers';
const umber = fade('#70442f', '#372633', 0.923);
const emitters: Emitter[] = [
  ...ring(4, (a, i) => {
    const side = i % 2 ? 1 : -1,
      t = i * 0.208;
    const sole: Vec3 = [-0.964 + i * 0.594, 0.024, side * 0.174],
      angle = 87 + side * 9;
    const p: Vec3 = [sole[0], 0.133, sole[2]];
    return [
      ...imprint('sole_' + i, sole, 'tread', 0.579, umber, 1.189, { time: t, tilt: angle }),
      ...dustRoll('heel_' + i, p, [-0.531, 0.416, side * 0.097], 0.763, 0.737, { time: t }),
      ...gritKick('spall_' + i, p, [-0.724, 0.868, 0.239 * side], { time: t, amount: 13, speed: 0.861 }),
      ...at(
        p,
        part({
          id: 'air_' + i,
          phase: 'anticipation',
          size: [0.022, 0.089],
          count: 6,
          shape: sphere(0.096),
          lifetime: 0.371,
          velocity: [-0.878, 0.24, 0],
          color: fade('#d3bf9c', '#908775', 0.633),
          render: streak(0.487, 2, 1.227, sprite('pace_slip')),
        }),
        t,
      ),
    ];
  }),
  ...dustRoll('last', [0.857, 0.291, 0.028], [-0.326, 0.191, 0.12], 0.91, 0.897, {
    phase: 'release',
    kind: 'smoke_wisp',
  }),
];
export default defineEffect({
  id: 'movement/sprint',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.916,
  phases: phases(['anticipation', 0.801], ['release', 1.083], ['dissipation', 1.916]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth', {
    wind: inks(emitters, {
      sole: fade('#778078', '#435153'),
      heel: fade('#d0d8d2', '#a6bebe', 0.75),
      spall: fade('#c7c1b0', '#77847f'),
      air: fade('#dbfffa', '#75bbb6'),
      last: fade('#bdd9d2', '#6b938b', 0.73),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
