// A curved breaker rolls across the lane. The lip foams first, throws a fine spray forward and collapses into a receding streak.
import { cycle16 } from '../../../spec/src/rupture';
import { stage } from '../../../spec/src/summoning';
import { avenue } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  sheet,
  fade,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...avenue(7, 2.136, 0.919, ([x, y], time, i) => [
    ...at(
      [x, y, 0],
      part({
        id: 'wash_' + i,
        phase: 'release',
        lifetime: 1.127,
        size: 1.47,
        textureSheet: cycle16(),
        color: fade('#51bfda', '#194479'),
        render: flat(sprite('current_suds'), -2),
      }),
      time,
    ),
    ...at(
      [x, y + 0.634, 0],
      part({
        id: 'comb_' + i,
        phase: 'release',
        count: 26,
        shape: sphere(0.444),
        speed: [0.094, 0.479],
        velocity: [0.36, 0.653, 0],
        gravity: 4.414,
        lifetime: [0.443, 0.829],
        size: [0.028, 0.148],
        color: fade('#f5ffff', '#59c8f1'),
        render: streak(0.068, 3, 1.271),
      }),
      time + 0.144,
    ),
  ]),
  ...stage('crest', 'surf', [0.019, -0.937, 0], 0, 1.292, 1.359, {
    phase: 'release',
    aim: true,
    spin: [0, 0, 0],
    velocity: [1.916, 0, 0],
    gain: 1.083,
    curve: [
      [0, 0.151],
      [0.254, 0.917],
      [0.543, 1.094],
      [0.831, 0.908],
      [1, 0.034],
    ],
  }),
  ...at(
    [2.079, -0.669, 0],
    part({
      id: 'smash',
      phase: 'release',
      aim: true,
      lifetime: 0.858,
      size: 1.68,
      color: fade('#ffffff'),
      textureSheet: sheet,
      render: paint(clip('water_splash_s404'), 3, 1.217),
    }),
    0.971,
  ),
];
export default defineEffect({
  id: 'line_wave/tidal',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 86,
  duration: 2.306,
  phases: phases(['anticipation', 0.13], ['release', 1.369], ['hold', 1.698], ['dissipation', 2.306]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
