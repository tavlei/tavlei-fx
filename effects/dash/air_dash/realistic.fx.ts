// A collar of air lingers at launch. The runner slips out of the ring with two narrow wingtip wakes.
import { thread, haze } from '../../../spec/src/channel';
import { cycling, slip } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, drift, fade, paint, streak, phases, part, ring, colors } from '../../../spec/src/layers';
const air = fade('#cdfff7', '#4ca8bf', 0.911);
const emitters: Emitter[] = [
  part({
    id: 'wake',
    phase: 'anticipation',
    size: 1.527,
    rotation: 11,
    lifetime: 0.88,
    color: fade('#7cc8d4', '#51868c', 0.936),
    sizeOverLifetime: [
      [0, 0.086],
      [0.369, 0.681],
      [1, 1.147],
    ],
    render: paint(sprite('scribe_crescent'), 2, 1.47),
  }),
  ...haze('resist', [0, 0, 0], 1.371, 0.829, { tint: '#223850', gain: 0.729, aim: true }),
  ...ring(8, (a, i) =>
    slip('slice_' + i, 'travel', a, 0.319, 0.356, air, {
      anchor: 'projectile',
      time: 0.036 * i,
      speed: 1.743,
      width: 0.037 + 0.044 * (i % 3),
    }),
  ),
  part({
    id: 'shock',
    phase: 'travel',
    space: 'local',
    size: 1.18,
    aim: true,
    lifetime: 0.434,
    textureSheet: cycling(32),
    color: fade('#b5e6e4', '#60a4b4'),
    render: paint(sprite('pace_pressure'), 2, 1.42),
  }),
  part({
    id: 'line',
    phase: 'travel',
    rate: 43,
    size: [0.078, 0.174],
    lifetime: [0.266, 0.457],
    shape: sphere(0.247),
    velocity: [-0.478, 0.023, 0],
    aim: true,
    color: air,
    render: streak(0.31, 1, 1.129, sprite('pace_slip')),
  }),
  ...[-1, 1].flatMap((side, i) =>
    thread('stream_' + i, [0, side * 0.361, 0.231], [2, side * 0.125, 0.095], 0.076, 0.441, air, {
      phase: 'travel',
      aim: true,
      tail: 0.624,
      stretch: 0.057,
      rise: side * 0.118,
    }),
  ),
  part({
    id: 'coast',
    phase: 'impact',
    count: 16,
    shape: sphere(0.261),
    velocity: [0.32, 0.063, 0],
    speed: [0.187, 0.623],
    size: [0.013, 0.042],
    noise: drift(0.32),
    lifetime: [0.256, 0.638],
    color: air,
    render: streak(0.11, 2, 1.241),
  }),
];
export default defineEffect({
  id: 'dash/air_dash',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.592,
  phases: phases(['anticipation', 0.19], ['travel', 0.602], ['impact', 0.752], ['dissipation', 1.592]),
  motion: { kind: 'straight' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
