// A dial with hour pins, a tall gnomon and two offset hands.
import { front } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#69499a',
  fire = '#ffef96',
  delay = 0.692,
  life = 1.855;
const emitters: Emitter[] = [
  ...burstCore('gnomon', 'cogs', 'metal', ink, fire, delay, life, 34, 1.01, 0.245),
  ...bindPoint('target', [
    ...rimLights(12, 1.053, 0.738, ink, fire, 0.715),
    ...rays('noon', 'impact', [0, 1.356, 0], 12, 0.912, 0.113, 0.755, fade('#fff7c9', '#a367f8'), 0.342),
    front('stroke', 3.28, 0.482, swell(fire, ink), 0.718),
  ]),
];
export default defineEffect({
  id: 'aoe/sundial',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.977,
  phases: phases(['telegraph', 0.692], ['impact', 1.512], ['linger', 2.547], ['dissipation', 2.977]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
