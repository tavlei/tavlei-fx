// A mage casts two shimmering doubles. The copies slide apart while concentric ripples cross their feet.
import { descent } from '../../../spec/src/skyfall';
import { thread, inks, nib } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { stage, solidify, dais } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, gradient, fade, swell, flat, phases, part, at, colors } from '../../../spec/src/layers';
const cool = fade('#b2fffc', '#4776db'),
  ghost = gradient([0, '#66ffe4', 0.08], [0.23, '#a9edff', 0.91], [0.778, '#65d8ff', 0.839], [1, '#3d69de', 0]);
const emitters: Emitter[] = [
  ...dais(2.709, 2.232, swell('#459cee', '#315cac'), 'pressure_scour'),
  ...stage('master', 'wanderer', [0, 0.037, 0.118], 0, 2.231, 1.226, {
    spin: [-3, -11, 0],
    hue: solidify('#fbf2ff', 0.061, 0.814),
  }),
  ...[-1, 1].flatMap((s, i) => {
    const end: Vec3 = [s * 1.063, 0.057, -0.026];
    return [
      ...stage('mirror_' + i, 'wanderer', [0, 0.057, -0.026], 0.011, 0.587, 1.176, {
        phase: 'release',
        velocity: descent([0, 0.057, -0.026], end, 0.587, 0),
        spin: [0, s * 23, s * 4],
        hue: fade('#c1faff', '#3297ff', 0.838),
      }),
      ...stage('echo_' + i, 'wanderer', end, 0.572, 1.028, 1.176, {
        phase: 'release',
        spin: [0, s * 23, s * 4],
        hue: ghost,
      }),
      ...at(
        end,
        part({
          id: 'touch_' + i,
          phase: 'release',
          size: 1.77,
          lifetime: 1.031,
          sizeOverLifetime: [
            [0, 0.124],
            [0.561, 0.827],
            [1, 1.01],
          ],
          color: cool,
          render: flat(sprite('pressure_lip'), -1),
        }),
        0.518,
      ),
      ...thread('line_' + i, [0, 1.449, 0.061], [s * 1.063, 1.417, -0.039], 0.057, 0.638, cool, {
        phase: 'release',
        time: 0.013,
        tail: 0.45,
        stretch: 0.129,
      }),
    ];
  }),
  ...nib('copy', [0, 1.161, 0.364], 1.51, 0.444, cool, { phase: 'release' }),
  ...foil('spray', 'release', [0, 1.09, 0.038], 1.07, 0.16, 1.26, 59, cool, 0.361),
];
export default defineEffect({
  id: 'summon/clone',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 82,
  duration: 2.417,
  phases: phases(['anticipation', 0.523], ['release', 1.39], ['dissipation', 2.417]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water', {
    neutral: inks(emitters, {
      support: swell('#caa7ee', '#6764b4'),
      mirror: fade('#f6ffea', '#c7abd3', 0.88),
      echo: solidify('#eedff5', 0.17, 0.71),
      line: fade('#e5eaf2', '#c7a9bc'),
      touch: fade('#cec7dc', '#8a85be'),
      copy: fade('#fffaef', '#afa0c3'),
      spray: fade('#fff8da', '#c2b5d4'),
    }),
  }),
  emitters,
});
