// A gold shell breaks high overhead. Long drooping trails open into a willow and end in tiny orange stars just above the ground.
import { inks, haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { gradient, fade, phases, radial, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.985, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.714, -0.38], 3.46, 1.974, {
    phase: 'impact',
    tint: '#38213a',
    gain: 0.914,
    order: -3,
    turn: 12.6,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.42),

  ...salute('bang', apex, 0, '#ffc342', 1.26),
  ...ring(36, (a, i) => {
    const r = 1.115 + 0.329 * Math.sin(2.67 * i),
      end = radial(a, r, 0.173 + 0.117 * (i % 5)),
      life = 1.175 + 0.074 * (i % 4);
    return [
      ...sparkPath(
        'bough_' + i,
        apex,
        end,
        life,
        gradient([0, '#ffffcb', 1], [0.274, '#ffda73', 1], [0.889, '#ff721d', 0.944], [1, '#ae3a11', 0.612]),
        { tail: 0.76, rise: 0.839 + 0.074 * (i % 4), size: i % 3 ? 0.033 : 0.057 },
      ),
      ...glimmer('leaf_' + i, end, life - 0.017, 0.437, 0.221, fade('#ffe79e', '#ff5216'), 3, 0.045),
    ];
  }),
  ...chrysanthemum('heart', apex, {
    n: 21,
    life: 0.718,
    reach: 0.724,
    offset: 0.557,
    tint: fade('#ffde6e', '#d54115'),
    opt: { rise: 0.194, size: 0.021, tail: 0.372 },
  }),
];
export default defineEffect({
  id: 'celebration/gold_willow',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.472,
  phases: phases(['anticipation', 0.42], ['impact', 1.513], ['dissipation', 2.472]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    ice: inks(emitters, {
      bang: fade('#e1ffff', '#4475ce'),
      bough: fade('#edffff', '#44caff'),
      heart: fade('#e4f4ff', '#7062fb'),
      leaf: fade('#dbffff', '#38c5fb'),
    }),
  }),
  emitters,
});
