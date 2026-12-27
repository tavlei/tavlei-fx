// A shield tumbles edge first through two clouds of dust. Each rim strike sheds a handful of gravel.
import { prop } from '../../../spec/src/skyfall';
import { inks } from '../../../spec/src/channel';
import { dustRoll, gritKick } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, fade, solid, phases, part, ring, colors } from '../../../spec/src/layers';
const dirt = fade('#cea782', '#835638', 0.948);
const emitters: Emitter[] = [
  ...dustRoll('entry', [0.032, -0.433, 0], [-0.517, 0.269, 0.029], 1.18, 1.047, { aim: true }),
  ...gritKick('entrychips', [0, -0.439, 0], [-0.497, 0.743, 0], { aim: true }),
  ...Array.from({ length: 18 }, (_, i) =>
    part({
      id: 'wheel_' + i,
      phase: 'travel',
      time: 0.04 * i,
      space: 'local',
      aim: true,
      lifetime: 0.051,
      size: 0.936,
      rotation3d: [7, -11, -14 * i],
      color: solid('#e4ded3'),
      render: prop('hub', 2, 1.214),
    }),
  ),
  ...ring(6, (a, i) =>
    dustRoll('tuft_' + i, [0.34 * i, -0.426, 0.086 * Math.cos(a)], [-0.134, 0.237, 0.019], 0.569, 0.662, {
      aim: true,
      phase: 'travel',
      time: i * 0.106,
      dye: dirt,
    }),
  ),
  ...dustRoll('landing', [0, -0.395, 0], [0.226, 0.295, 0.099], 1.279, 0.88, {
    phase: 'impact',
    anchor: 'target',
  }),
  ...gritKick('shale', [0, -0.371, 0], [0.351, 0.741, 0.001], { phase: 'impact', anchor: 'target' }),
  part({
    id: 'settle',
    phase: 'impact',
    size: 0.936,
    lifetime: 0.729,
    aim: true,
    rotation3d: [7, -11, -249],
    color: gradient([0, '#e5e0da', 0.99], [0.49, '#d7cbb2', 0.983], [1, '#978a81', 0]),
    render: prop('hub', 2, 1.19),
  }),
];
export default defineEffect({
  id: 'dash/roll',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.901,
  phases: phases(['anticipation', 0.19], ['travel', 0.911], ['impact', 1.061], ['dissipation', 1.901]),
  motion: { kind: 'arc', height: 0.183 },
  defaultElement: 'earth',
  elements: colors('earth', {
    neutral: inks(emitters, {
      entry: fade('#bdafa7', '#968885', 0.818),
      tuft: fade('#b3a99a', '#76716b', 0.84),
      landing: fade('#c1b2a3', '#766864'),
    }),
  }),
  emitters,
});
