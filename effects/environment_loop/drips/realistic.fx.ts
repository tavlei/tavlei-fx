// A hanging icicle gathers a bead at its tip. The drop stretches, falls under gravity and sends out a pair of diminishing rings.
import { echoAt } from '../../../spec/src/wayfinding';
import { fixture, foot } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  fade,
  solid,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const period = 3.481;
const emitters: Emitter[] = [
  ...fixture('dripstone', period, 1.379, [0, 1.296, 0], -14, 1.121),
  ...foot('pool', period, 1.96, -0.906, '#1b4a74', sprite('zone_puddle_pool')),
  ...foot('rim', period, 1.871, -0.893, '#44bace', sprite('current_ripple'), -2, 0.649),
  ...Array.from({ length: 3 }, (_, i) => {
    const t = 0.031 + (i * period) / 3;
    return [
      ...at(
        [0, 0.203, 0.063],
        part({
          id: 'swell_' + i,
          phase: 'loop',
          size: 0.238,
          lifetime: 0.524,
          color: solid('#bdecff'),
          sizeOverLifetime: [
            [0, 0.066],
            [0.59, 0.717],
            [1, 1.004],
          ],
          render: paint(sprite('spring_sheen'), 1, 1.482),
        }),
        t,
      ),
      ...at(
        [0, 0.18, 0.043],
        part({
          id: 'drop_' + i,
          phase: 'loop',
          velocity: [0, -0.17, 0],
          gravity: 7.328,
          lifetime: 0.519,
          size: 0.184,
          color: solid('#a7e2ff'),
          render: streak(0.053, 3, 1.544),
        }),
        t + 0.5,
      ),
      ...echoAt('ring_' + i, [0, -0.831, 0], 1.717, 0.829, fade('#c5f8ff', '#438de2'), 'loop', t + 1.005),
      ...echoAt('second_' + i, [0, -0.843, 0], 1.233, 0.795, fade('#84bbff', '#4b74d2'), 'loop', t + 1.109),
      ...at(
        [0, -0.789, 0],
        part({
          id: 'pin_' + i,
          phase: 'loop',
          count: 9,
          lifetime: 0.41,
          shape: sphere(0.041),
          speed: [0.168, 0.426],
          velocity: [0, 0.657, 0],
          gravity: 3.447,
          size: [0.039, 0.079],
          color: fade('#c3ffff', '#97dffd'),
          render: glow(1.579, 4),
        }),
        t + 1.041,
      ),
    ];
  }).flat(),
];
export default defineEffect({
  id: 'environment_loop/drips',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.481,
  phases: phases(['loop', 3.481]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
