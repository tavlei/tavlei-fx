// Long pennants of mist glide between twin turrets in front of a castle in the clouds.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#8cd4ff',
  fire = '#fff8df';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('citadel', period, ink, fire, 1.177, 0.144),
  ...[-1, 1].flatMap((s, i) => [
    ...puffs(
      'fog_' + i,
      [0.763 * s, -0.667 + 0.397 * i, 0.19],
      0.164,
      period,
      1.891,
      [-0.632 * s, 0.084, 0.056],
      [0.473, 0.827],
      swell(fire, ink, 0.473),
      paint(sprite('smoke_wisp'), 3, 1.117),
      { rate: 9, noise: 0.129, sheet },
    ),
    ...corona('tower_' + i, [0.979 * s, 0.771, 0.28], period, ink, fire, 0.49),
  ]),
  ...nib('opal', [0, 1.113, 0.28], 0.621, 0.956, light, { phase: 'loop' }),
];
export default defineEffect({
  id: 'portal/city_in_clouds',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.989,
  phases: phases(['loop', 3.2], ['outro', 3.989]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
