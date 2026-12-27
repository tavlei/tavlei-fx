// A blossom arch looks over a road of red cypresses. Two gusts pull petals down across the threshold.
import { nib } from '../../../spec/src/channel';
import { cycling } from '../../../spec/src/momentum';
import { puffs } from '../../../spec/src/habitat';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#ef669e',
  fire = '#ffeabd';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('orchard', period, ink, fire, 1.22, 0.18),
  ...[-1, 1].flatMap((s, i) =>
    puffs(
      'petals_' + i,
      [0.693 * s, 1.132, 0.287],
      0.346,
      period,
      1.79,
      [s * 0.016 - 0.171, -0.932, 0.115],
      [0.087, 0.171],
      swell(fire, ink),
      paint(sprite('sky_petal'), 3, 1.637),
      { rate: 16, sheet: cycling(11, 4), turn: [-162, 137], noise: 0.447, start: i * 0.653 },
    ),
  ),
  ...nib('pink', [0, 1.242, 0.231], 0.571, 0.877, light, { phase: 'loop', time: 1.376 }),
];
export default defineEffect({
  id: 'portal/petal_road',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.989,
  phases: phases(['loop', 3.2], ['outro', 3.989]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
