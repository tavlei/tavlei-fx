// A squared perimeter tightens into the centre. At the deadline the four posts flare and a curtain of heat rolls out.
import { warning } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  fade,
  swell,
  glow,
  streak,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const delay = 1.83;
const emitters: Emitter[] = [
  ...warning('sign_square', 2.981, delay),
  ...ring(
    4,
    (a, i) => {
      const point = radial(a, 1.741, 0.094);
      return [
        ...at(
          point,
          part({
            id: 'beacon_' + i,
            phase: 'telegraph',
            lifetime: delay - 0.07,
            size: 0.463,
            color: swell('#ff9426', '#ffdc67'),
            render: glow(1.368, 3, sprite('spring_glint')),
          }),
        ),
        ...at(
          point,
          part({
            id: 'fire_' + i,
            phase: 'impact',
            lifetime: 0.536,
            count: 8,
            speed: [0.119, 0.274],
            velocity: [0, 1.317, 0],
            size: [0.086, 0.186],
            color: fade('#ffebc3', '#f5551d'),
            render: { ...streak(0.119, 2), blend: 'additive' },
          }),
        ),
      ];
    },
    0.125,
  ),
  ...at(
    [0, 0.021, 0],
    part({
      id: 'sweep',
      phase: 'impact',
      lifetime: 0.631,
      size: 2.321,
      textureSheet: sheet,
      rotation: 16,
      color: swell('#f8af64', '#80322c'),
      render: flat(sprite('dust_kick'), 3, 1.457),
    }),
  ),
];
export default defineEffect({
  id: 'telegraph/square',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.642,
  phases: phases(['telegraph', 1.83], ['impact', 2.118], ['dissipation', 2.642]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
