// Shell-pink coral encloses a shallow pool. Two little fish navigate the passages between its swaying branches.
import { cel, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  drift,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'pool',
    phase: 'loop',
    size: 3.24,
    lifetime: 3.14,
    color: solid('#1968a2', 0.796),
    render: flat('disc', -3),
  }),
  cel({
    id: 'foam',
    phase: 'loop',
    map: 'tide_lace',
    frames: 24,
    ground: true,
    size: 3.353,
    lifetime: 3.14,
    order: -2,
  }),
  ...ring(
    9,
    (a, i) =>
      at(
        radial(a, 1.069, 0.29),
        cel({
          id: 'reef_' + i,
          phase: 'loop',
          map: 'tide_coral',
          frames: 24,
          cycles: 1 + (i % 2),
          size: 0.953 - (i % 3) * 0.128,
          lifetime: 3.14,
          rotation: ((i % 3) - 1) * 13,
          order: i % 2,
        }),
      ),
    0.087,
  ),
  ...[-1, 1].flatMap((s) =>
    at(
      [-s * 0.852, 0.028, s * 0.266],
      cel({
        id: 'koi_' + (s + 1),
        phase: 'loop',
        map: 'tide_koi',
        frames: 24,
        cycles: 4,
        size: 0.671,
        lifetime: 3.089,
        ground: true,
        rotation: s === 1 ? 0 : 180,
        velocity: [0.564 * s, 0, -s * 0.068],
        order: -1,
        sizeOverLifetime: [
          [0, 0.02],
          [0.12, 1],
          [0.87, 1],
          [1, 0.03],
        ],
      }),
    ),
  ),
  part({
    id: 'breath',
    phase: 'loop',
    count: 0,
    rate: 12.78,
    size: [0.055, 0.156],
    lifetime: 1.274,
    shape: circle(1.136),
    velocity: [0, 0.864, 0],
    noise: drift(0.296),
    color: solid('#7ffbe9'),
    sizeOverLifetime: glint,
    render: paint('ring_hard', 3),
  }),
];
export default defineEffect({
  id: 'zone/coral_maze',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 72,
  duration: 3.14,
  phases: phases(['loop', 3.14]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
