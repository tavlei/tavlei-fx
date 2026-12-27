// A rearing cobra unfolding a ribbed hood above two heavy coils.
import { plume } from '../../../spec/src/debris';
import { tongues } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#35582b',
  fire = '#dfff61',
  delay = 0.529,
  life = 1.413;
const emitters: Emitter[] = [
  ...burstCore('hood', 'braid', 'silt', ink, fire, delay, life, -4, 1.05, 0.161),
  ...bindPoint('target', [
    ...tongues('venom', 9, 1.922, 0.257, 0.63, fade(fire, '#5da93a'), 0.92),
    plume('mist', 'smoke_wisp', swell('#e8ff8a', ink), 1.951, 1.146, 0.261, [0.13, 0.426, 0.21], 0.767),
    ...foil('eye', 'impact', [0, 1.596, 0.448], 0.24, 0.139, 0.715, 12, fade('#fff994', fire), 0.268),
  ]),
];
export default defineEffect({
  id: 'aoe/cobra_strike',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.372,
  phases: phases(['telegraph', 0.529], ['impact', 1.349], ['linger', 1.942], ['dissipation', 2.372]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  rigView: 'elevated',
});
