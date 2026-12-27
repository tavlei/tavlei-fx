// Brambles crack the ground one at a time. Each one leans forward as it hooks, shakes off its leaves and sinks underground.
import { inks } from '../../../spec/src/channel';
import { stage, solidify } from '../../../spec/src/summoning';
import { avenue } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  chips,
  bounce,
  drift,
  fade,
  paint,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...avenue(6, 2.126, 0.872, ([x, y], time, i) => {
    const z = i % 2 ? -0.086 : 0.071;
    return [
      ...at(
        [x, y, z],
        part({
          id: 'scar_' + i,
          phase: 'release',
          size: 0.94,
          lifetime: 1.235,
          color: fade('#634338', '#392616'),
          render: flat(sprite('ground_crack_a'), -2),
        }),
        time,
      ),
      ...at(
        [x, y + 0.06, z],
        part({
          id: 'soil_' + i,
          phase: 'release',
          count: 9,
          size: [0.054, 0.185],
          speed: [0.156, 0.644],
          velocity: [0, 1.342, 0],
          shape: sphere(0.103),
          lifetime: [0.416, 0.772],
          gravity: 4.563,
          collision: bounce,
          color: fade('#b98e62', '#634532'),
          textureSheet: chips,
          render: paint(sprite('rock_chips'), 1),
        }),
        time + 0.029,
      ),
      ...stage(
        'hook_' + i,
        'thorn_tip',
        [x, y + 0.035, z],
        time + 0.073,
        1.329,
        0.813 + 0.121 * Math.sin(i * 9.918),
        {
          phase: 'release',
          spin: [i % 2 ? -12 : 12, 14 * Math.sin(i), i % 2 ? -8 : 3],
          hue: solidify('#e1c485', 0.054, 0.926),
          curve: [
            [0, 0.043],
            [0.168, 1.178],
            [0.309, 1],
            [0.76, 0.996],
            [1, 0.033],
          ],
        },
      ),
      ...at(
        [x, y + 0.572, z],
        part({
          id: 'leaf_' + i,
          phase: 'release',
          count: 4,
          size: [0.088, 0.217],
          speed: [0.21, 0.616],
          velocity: [0, 0.483, 0],
          lifetime: [0.491, 0.912],
          shape: sphere(0.154),
          noise: drift(0.13),
          gravity: 1.944,
          color: fade('#d0a03f', '#9f6b36'),
          textureSheet: sheet,
          render: paint(sprite('leaf_tumble_a'), 3),
        }),
        time + 0.306,
      ),
    ];
  }),
];
export default defineEffect({
  id: 'line_wave/thorn_line',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 86,
  duration: 2.561,
  phases: phases(['anticipation', 0.13], ['release', 1.393], ['hold', 1.951], ['dissipation', 2.561]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth', {
    nature: inks(emitters, {
      hook: solidify('#f1ffed', 0.054, 0.926),
      scar: fade('#46652e', '#26331e'),
      soil: fade('#b29952', '#56682c'),
      leaf: fade('#cff177', '#42a158'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
