// A tongue of blue frost spreads along the floor. A staggered fan of splinters rises out of the new ice and crumbles toward the far end.
import { cycle16 } from '../../../spec/src/rupture';
import { stage, vanishCoat } from '../../../spec/src/summoning';
import { avenue } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  chips,
  fade,
  paint,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...avenue(7, 2.187, 0.913, ([x, y, z], time, i) => [
    ...at(
      [x, y, z],
      part({
        id: 'print_' + i,
        phase: 'release',
        lifetime: 1.615,
        size: 1.146,
        color: fade('#487aad', '#14385c'),
        render: flat(sprite('zone_puddle_pool'), -2),
      }),
      time,
    ),
    ...at(
      [x, y + 0.032, z],
      part({
        id: 'flower_' + i,
        phase: 'release',
        lifetime: 0.776,
        size: 1.186,
        color: fade('#ffffff'),
        textureSheet: cycle16(),
        render: flat(clip('frost_bloom_s502'), -1, 1.148),
      }),
      time,
    ),
    ...stage(
      'cluster_' + i,
      'frost_clump',
      [x, y + 0.044, 0.103 * Math.sin(i * 3.487)],
      time + 0.071,
      1.201,
      1.043 + 0.146 * Math.cos(i * 7.173),
      {
        phase: 'release',
        spin: [0, -26 + 8 * i, 0],
        hue: vanishCoat('#effffe'),
        curve: [
          [0, 0.04],
          [0.251, 1.173],
          [0.379, 1],
          [0.824, 1],
          [1, 0.08],
        ],
      },
    ),
    ...at(
      [x, y + 0.226, 0.013],
      part({
        id: 'frost_' + i,
        phase: 'release',
        count: 8,
        size: [0.042, 0.162],
        speed: [0.117, 0.531],
        velocity: [0, 0.714, 0],
        gravity: 2.83,
        shape: sphere(0.21),
        lifetime: [0.416, 0.763],
        textureSheet: chips,
        color: fade('#e8ffff', '#4cabec'),
        render: paint(sprite('facet_chips'), 2, 1.412),
      }),
      time + 0.939,
    ),
  ]),
];
export default defineEffect({
  id: 'line_wave/frost_path',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 86,
  duration: 2.814,
  phases: phases(['anticipation', 0.13], ['release', 2.018], ['hold', 2.27], ['dissipation', 2.814]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
