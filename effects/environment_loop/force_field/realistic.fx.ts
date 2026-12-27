// A cold plasma door held between two steel bus bars. A line of excitation climbs between the rails, shedding pinpricks of blue light.
import { conductor, panel } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  gradient,
  swell,
  solid,
  streak,
  flat,
  phases,
  part,
  at,
  stroke,
  colors,
} from '../../../spec/src/layers';
const bars = [-1, 1].flatMap((s, i) => [
  ...conductor('bus_' + i, [0.921 * s, -0.96, 0], [0.921 * s, 1.19, 0], 0.076, 2.4),
  ...stroke('diode_' + i, 'loop', [0.88 * s, -0.95, 0], [0.88 * s, 1.16, 0], 0.036, 2.4, solid('#bbecff'), {
    anchor: 'source',
    order: 2,
    intensity: 1.35,
  }),
  ...at(
    [0.863 * s, -0.915, 0],
    part({
      id: 'stream_' + i,
      phase: 'loop',
      lifetime: 1.09,
      count: 10,
      velocity: [0, 1.71, 0],
      size: [0.02, 0.054],
      shape: sphere(0.088),
      noise: drift(0.036, 2.6),
      color: swell('#d3fbff', '#4b99ed'),
      render: streak(0.052, 2, 1.6),
    }),
    i * 0.42 + 0.18,
  ),
]);
const emitters: Emitter[] = [
  ...at(
    [0, 0.11, 0],
    part({
      id: 'membrane',
      phase: 'loop',
      lifetime: 2.4,
      size: 2.54,
      color: gradient(
        [0, '#315993', 0.95],
        [0.45, '#4c94d1', 0.95],
        [0.69, '#356ca6', 0.91],
        [1, '#315993', 0.95],
      ),
      render: panel('optic_panel', 0, 1.04),
    }),
  ),
  ...bars,
  ...[-0.923, 1.14].flatMap((y, i) =>
    at(
      [0, y, 0.025],
      part({
        id: 'scan_' + i,
        phase: 'loop',
        lifetime: 1.08,
        size: 2.03,
        velocity: [0, i === 0 ? 1.9 : -1.9, 0],
        color: swell('#e3fbff', '#88d7ff'),
        render: panel('optic_sweep', 2, 1.66),
      }),
      i * 1.13,
    ),
  ),
  ...at(
    [0, -0.93, 0],
    part({
      id: 'floor',
      phase: 'loop',
      lifetime: 2.4,
      size: 2.14,
      color: solid('#4279c6', 0.35),
      render: flat('soft_circle', -2),
    }),
  ),
];
export default defineEffect({
  id: 'environment_loop/force_field',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 75,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  lights: [
    {
      id: 'spill',
      phase: 'loop',
      anchor: 'source',
      color: '#72cdff',
      range: 2.3,
      intensity: [
        [0, 0.47],
        [0.47, 0.81],
        [1, 0.47],
      ],
    },
  ],
});
