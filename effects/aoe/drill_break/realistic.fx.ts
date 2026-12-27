// A spinning stepped drill with a swept helical cutting edge and three exhaust ports.
import { spray } from '../../../spec/src/debris';
import { shunt } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#2c4b58',
  fire = '#79fafa',
  delay = 0.366,
  life = 1.466;
const emitters: Emitter[] = [
  ...burstCore('bore', 'cogs', 'metal', ink, fire, delay, life, -34, 1, 0.244),
  ...bindPoint('target', [
    ...rimLights(16, 0.757, 0.616, ink, fire, 0.729, 1.571),
    ...shunt('swarf', 10, 1.582, 2.481, fade('#d6d7d8', ink)),
    spray('cuttings', [0, 2.438, 0], 1.508, 31, fade('#fff3c3', '#ec9757'), [0.37, 0.776], [0.024, 0.063]),
  ]),
];
export default defineEffect({
  id: 'aoe/drill_break',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.262,
  phases: phases(['telegraph', 0.366], ['impact', 1.186], ['linger', 1.832], ['dissipation', 2.262]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
