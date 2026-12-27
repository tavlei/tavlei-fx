// A castle gate lifts between watch towers. The iron tips hang for a moment then drop together with sparks and a puff of road dust.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight, weld } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, sheet, swell, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('gatehouse', period, 3.263),
  ...clockwork(
    'grate',
    'portcullis',
    period,
    45,
    (u) => ({
      p: [0, -0.948 + 1.095 * Math.min(1, Math.max(0, Math.min(u / 0.427, (0.783 - u) / 0.157))), 0.079],
    }),
    { smooth: true, order: 0 },
  ),
  ...weld('left', [-0.463, -0.893, 0.154], 2.34, 14),
  ...weld('right', [0.443, -0.89, 0.139], 2.34, 14),
  ...at(
    [0, -0.839, 0.192],
    part({
      id: 'dust',
      phase: 'loop',
      count: 21,
      speed: [0.137, 0.613],
      size: [0.469, 0.883],
      shape: sphere(0.183),
      lifetime: [0.344, 0.834],
      velocity: [0, 0.226, 0.33],
      color: swell('#ddc7a4', '#827877', 0.642),
      textureSheet: sheet,
      render: paint(sprite('smoke_wisp'), 3, 1.107),
    }),
    2.323,
  ),
  ...lamplight('left_glass', [-0.919, 0.75, 0.402], period, 0.627, pulseTone('#56bef7', '#a4dfff', 0.284, 0.581)),
  ...lamplight('right_glass', [0.919, 0.75, 0.402], period, 0.627, pulseTone('#56bef7', '#a4dfff', 0.284, 0.581)),
];
export default defineEffect({
  id: 'environment_loop/portcullis',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
