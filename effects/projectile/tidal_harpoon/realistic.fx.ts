// A barbed harpoon draws a thin tidal line before whipping a narrow crest backwards.
import { stamp, plume } from '../../../spec/src/debris';
import { ringSpray } from '../../../spec/src/rupture';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, tau, colors } from '../../../spec/src/layers';
const ink = '#0d8ed0',
  fire = '#adffff',
  flight = 0.85;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.257, ink, fire),
  ...shot('harpoon', flight, 0.751, (u) => [3 + 13 * Math.sin(2 * tau * u), -6, 26 - 52 * u]),
  ...contrail(flight, ink, fire, 0.122),
  ...ringSpray('crest', 9, 0.306, 1.479, light),
  plume('foam', 'smoke_wisp', swell('#d3ffff', '#165e96'), 1.269, 0.948, 0.116, [-0.448, 0.498, 0.111]),
  stamp('pool', 'pit_splash', 1.632, fade(fire, ink, 0.615), 1.12),
];
export default defineEffect({
  id: 'projectile/tidal_harpoon',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.387,
  phases: phases(['anticipation', 0.257], ['travel', 1.107], ['impact', 1.423], ['dissipation', 2.387]),
  motion: { kind: 'arc', height: 0.397 },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
