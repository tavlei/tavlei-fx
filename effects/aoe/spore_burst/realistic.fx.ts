// A spotted mushroom with four siblings bent away from the central stem.
import { plume } from '../../../spec/src/debris';
import { tongues } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#7c1d35',
  fire = '#ff9b4e',
  delay = 0.39,
  life = 1.459;
const emitters: Emitter[] = [
  ...burstCore('mushroom', 'lotus', 'grain', ink, fire, delay, life, 14, 1.018, 0.194),
  ...bindPoint('target', [
    ...foil('spots', 'impact', [0, 1.342, 0], 1.107, 0.119, 1.045, 43, fade('#ffecca', '#ff6057'), 0.32),
    plume('spores', 'debris_burst', swell('#fff5b4', fire), 2.876, 0.752, 0.207, [0.03, 0.558, 0.062], 0.831),
    ...tongues('seeds', 7, 1.93, 0.281, 0.687, fade(fire, ink), 0.58),
  ]),
];
export default defineEffect({
  id: 'aoe/spore_burst',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.279,
  phases: phases(['telegraph', 0.39], ['impact', 1.21], ['linger', 1.849], ['dissipation', 2.279]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  rigView: 'elevated',
});
