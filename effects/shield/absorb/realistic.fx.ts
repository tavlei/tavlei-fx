// Four streaks arrive from different directions and bend tangentially into the same shield. The liquid bulges and contracts with each catch.
import { thread, nib, haze, bindPoint } from '../../../spec/src/channel';
import { vortexTrail } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, gradient, fade, swell, paint, phases, part, at, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...haze('deep', [0, 0.927, -0.176], 2.372, 1.712, { tint: '#143f7e', gain: 0.877 }),
    ...at(
      [0, 0.964, 0.044],
      part({
        id: 'bulge',
        phase: 'anticipation',
        lifetime: 1.828,
        size: 1.923,
        color: gradient(
          [0, '#88e3fa', 0],
          [0.109, '#62c8eb', 0.839],
          [0.613, '#56cbfe', 0.891],
          [0.839, '#477ad1', 0.74],
          [1, '#3657cf', 0],
        ),
        sizeOverLifetime: [
          [0, 0.118],
          [0.135, 1],
          [0.271, 0.927],
          [0.335, 1.081],
          [0.42, 0.946],
          [0.487, 1.084],
          [0.601, 0.922],
          [0.664, 1.067],
          [0.821, 0.916],
          [1, 0.059],
        ],
        render: paint(sprite('spring_sheen'), 1, 1.388),
      }),
    ),
    ...ring(4, (a, i) => {
      const side = i % 2 ? 1 : -1,
        t = 0.228 * i,
        y = i === 3 ? 0.221 : i === 0 ? 1.764 : 1.361;
      const tip: Vec3 = [side * 0.68, y * 0.729 + 0.19, 0.425];
      return [
        ...thread(
          'hit_' + i,
          [1.681 * side, y + (i === 3 ? -0.126 : 0.221), 0.236],
          tip,
          0.124,
          0.293,
          fade('#feffff', '#6beaff'),
          { time: t, count: 3, spread: 0.048, stretch: 0.096 },
        ),
        ...nib('flash_' + i, tip, 0.89, 0.369, fade('#fffffb', '#4bc9fe'), {
          time: t + 0.249,
          texture: sprite('spring_glint'),
        }),
        ...vortexTrail(
          'swerve_' + i,
          'anticipation',
          side > 0 ? 0.074 : 0.413,
          0.818,
          0.03,
          side * 0.647,
          0.958 - tip[1],
          0.389,
          0.441,
          swell('#93eeff', '#4c73fe'),
          { y: tip[1], time: t + 0.276, steps: 13, width: 0.16 },
        ),
      ];
    }),
    ...shimmer(
      'collect',
      'impact',
      [0, 0.967, 0],
      0.611,
      37,
      0.61,
      0.346,
      fade('#f7ffff', '#5be4ff'),
      0.183,
      0.374,
    ),
  ]),
];
export default defineEffect({
  id: 'shield/absorb',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.056,
  phases: phases(['anticipation', 1.259], ['impact', 1.593], ['dissipation', 2.056]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
