// A ceramic dish searches the sky, sending short blue pulses over a hilltop station.
import { nib } from '../../../spec/src/channel';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, glow, phases, part, at, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('cliff_post', period, 2.318),
  ...clockwork('dish', 'radio_dish', period, 80, (t, a) => ({
    p: [0.557, 0.939, 0],
    spin: [0, 73 * Math.sin(a), 0],
  })),
  ...[-1, 1].flatMap((s, i) => [
    ...nib('pulse_' + i, [0.557 + 0.371 * s, 1.196, 0.143], 0.643, 0.767, fade('#bffbff', '#417ff2'), {
      phase: 'loop',
      time: 3 - i * 2,
    }),
    ...at(
      [0.557 + 0.371 * s, 1.196, 0.146],
      part({
        id: 'wave_' + i,
        phase: 'loop',
        lifetime: 0.856,
        size: 0.977,
        color: swell('#41a9ff', '#9ffaff'),
        sizeOverLifetime: [
          [0, 0.052],
          [1, 1],
        ],
        velocity: [s * 0.366, 0.206, 0.013],
        render: glow(1.489, 2, sprite('gate_gleam')),
      }),
      3 - i * 2,
    ),
  ]),
];
export default defineEffect({
  id: 'environment_loop/relay_station',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
