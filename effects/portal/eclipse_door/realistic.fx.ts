// Two suns in a brass diamond. A loose arc of sand catches the light and drops behind the stone hands.
import { motePath, corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#fa7423',
  fire = '#fff0a9';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('dune', period, ink, fire, 1.204, 0.159),
  ...motePath(
    'dust',
    period,
    36,
    (a, u) => [2.673 * u - 1.337, -0.789 + 0.43 * Math.sin(a * 0.5), 0.109 + 0.414 * Math.sin(a)],
    light,
    0.205,
    0.648,
    'sky_sparkle',
    -0.379,
  ),
  ...corona('peak', [0, 1.296, 0.138], period, ink, fire, 0.641),
];
export default defineEffect({
  id: 'portal/eclipse_door',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.789,
  phases: phases(['loop', 3], ['outro', 3.789]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
