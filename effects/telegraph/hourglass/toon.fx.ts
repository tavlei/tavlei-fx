// A suspended hourglass pours sand into an amber warning disc. Four ticks step inward as it drains.
import { cel, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  solid,
  paint,
  streak,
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
    id: 'warning',
    phase: 'loop',
    size: 2.64,
    lifetime: 2.4,
    color: solid('#dc711b', 0.35),
    render: flat('disc', -2),
  }),
  part({
    id: 'limit',
    phase: 'loop',
    size: 2.66,
    lifetime: 2.4,
    color: solid('#ffa426'),
    render: flat('ring_hard', -1),
  }),
  ...at(
    [0, 0.82, 0],
    cel({ id: 'timer', phase: 'loop', map: 'astro_hourglass', frames: 24, size: 1.34, lifetime: 2.4, order: 2 }),
  ),
  part({
    id: 'grains',
    phase: 'loop',
    lifetime: 0.67,
    shape: circle(0.12),
    size: [0.019, 0.052],
    velocity: [0, -0.84, 0],
    gravity: 1.08,
    rate: 28,
    count: 3,
    color: ink('#ffce64'),
    render: paint('disc', 1),
  }),
  ...ring(4, (a, i) =>
    at(
      radial(a, 1.21, 0.028),
      part({
        id: 'tick_' + i,
        phase: 'loop',
        lifetime: 1.11,
        size: 0.127,
        velocity: radial(a, -0.86),
        sizeOverLifetime: glint,
        color: solid('#fff2b2'),
        render: streak(0.21, 1, 1, 'streak'),
      }),
      i * 0.54,
    ),
  ),
];
export default defineEffect({
  id: 'telegraph/hourglass',
  style: 'toon',
  taxonomy: {
    role: 'telegraph',
    attach: ['area', 'point'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 68,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
