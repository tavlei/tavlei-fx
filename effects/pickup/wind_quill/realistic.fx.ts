// A turquoise quill rides a climbing spiral of breeze. Fine pieces of vane scatter on pickup.
import { puffs } from '../../../spec/src/habitat';
import { motePath } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, glow, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.6,
  ink = '#25cd9a',
  fire = '#ebffb6';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('feather', period, ink, fire, { lean: 6, pan: 41, roll: 33, pitch: 17, bob: 0.217, scale: 1.087 }),
  ...collect('leaves', ink, fire, 9, 0.968),
  ...motePath(
    'wind',
    period,
    46,
    (a, u) => [0.791 * Math.sin(a * 2), 1.632 * u - 0.634, 0.274 * Math.cos(2 * a)],
    light,
    0.164,
    0.421,
    'sky_sparkle',
    0.376,
  ),
  ...puffs(
    'ink',
    [-0.45, -0.581, 0.035],
    0.061,
    period,
    0.763,
    [0, -0.353, 0.01],
    [0.036, 0.093],
    swell(fire, ink),
    glow(1.395, 2),
    { noise: 0.127, rate: 9 },
  ),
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
  id: 'pickup/wind_quill',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.6,
  phases: phases(['loop', 3.6], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
