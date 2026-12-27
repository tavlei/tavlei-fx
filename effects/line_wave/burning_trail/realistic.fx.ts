// The advancing hot edge lights small fuel pools beneath it. Each patch keeps burning until the next few have ignited, then cools under a veil of smoke.
import { avenue } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  sheet,
  fade,
  swell,
  paint,
  glow,
  streak,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...avenue(8, 2.184, 0.817, ([x, y], time, i) => {
    const z = 0.053 * Math.cos(i * 1.762);
    return [
      ...at(
        [x, y, z],
        part({
          id: 'soot_' + i,
          phase: 'release',
          lifetime: 1.657,
          size: 0.812,
          color: fade('#463126', '#2f2927', 0.964),
          render: flat(sprite('zone_mine_scorch'), -2),
        }),
        time,
      ),
      ...at(
        [x, y + 0.126, z],
        part({
          id: 'flame_' + i,
          phase: 'release',
          size: 1.031 + 0.248 * Math.sin(i * 7.633),
          lifetime: 1.086 + 0.089 * (i % 2),
          textureSheet: sheet,
          color: fade('#ffffff'),
          velocity: [0, 0.127, 0],
          render: paint(clip(i % 2 ? 'fire_torch_a_s702' : 'fire_torch_s644'), 1, 1.248),
        }),
        time,
      ),
      ...at(
        [x, y + 0.169, z],
        part({
          id: 'heat_' + i,
          phase: 'release',
          size: 0.742,
          lifetime: 1.164,
          color: swell('#ff9626', '#f9360d', 0.744),
          render: glow(1.36, 2),
        }),
        time,
      ),
      ...at(
        [x, y + 0.31, z - 0.071],
        part({
          id: 'ash_' + i,
          phase: 'release',
          size: 0.714,
          lifetime: 1.166,
          textureSheet: sheet,
          velocity: [0.081, 0.417, 0],
          color: swell('#6a4940', '#473736'),
          render: paint(sprite('smoke_column_b'), -1),
        }),
        time + 0.397,
      ),
      ...at(
        [x, y + 0.092, z],
        part({
          id: 'sparks_' + i,
          phase: 'release',
          shape: sphere(0.061),
          count: 11,
          size: [0.032, 0.113],
          speed: [0.037, 0.41],
          lifetime: [0.528, 0.961],
          velocity: [0, 0.73, 0.016],
          gravity: 0.618,
          color: fade('#ffec8b', '#ff5417'),
          render: { ...streak(0.089, 3), blend: 'additive' },
        }),
        time + 0.175,
      ),
    ];
  }),
];
export default defineEffect({
  id: 'line_wave/burning_trail',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 86,
  duration: 2.782,
  phases: phases(['anticipation', 0.13], ['release', 1.505], ['hold', 2.011], ['dissipation', 2.782]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
