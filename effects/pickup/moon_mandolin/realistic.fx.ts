// A round mandolin hums under a set of concentric ripples. The pickup sends a burst of pale light through its bridge.
import { nib } from '../../../spec/src/channel';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, glow, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.6,
  ink = '#955dec',
  fire = '#ffecd8';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('mandolin', period, ink, fire, { roll: 26, lean: 3, yaw: -11, pan: 30, scale: 1.188 }),
  ...collect('stars', ink, fire, 9, 0.661),
  ...Array.from({ length: 3 }, (_, i) =>
    at(
      [0, -0.073, -0.256],
      part({
        id: 'tone_' + i,
        phase: 'loop',
        size: 1.476 + i * 0.33,
        lifetime: 1.626,
        sizeOverLifetime: [
          [0, 0.073],
          [1, 1.065],
        ],
        color: swell(fire, ink),
        render: glow(1.98, 0, sprite('gate_gleam')),
      }),
      1.2 * i,
    ),
  ).flat(),
  ...nib('bridge', [0, -0.318, 0.207], 0.82, 0.432, light, { phase: 'proc' }),
  ...at(
    [0, 0.125, -0.437],
    part({
      id: 'backing',
      phase: 'loop',
      size: 1.633,
      lifetime: period,
      color: solid('#1b1c37', 0.644),
      render: paint(sprite('seal_enamel'), -2, 1.067),
    }),
  ),
];
export default defineEffect({
  id: 'pickup/moon_mandolin',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.6,
  phases: phases(['loop', 3.6], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
