// A jagged blue shelf with two split ridges and a tilted keystone.
import { plume } from '../../../spec/src/debris';
import { shunt } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#2670b7',
  fire = '#d2ffff',
  delay = 0.43,
  life = 1.56;
const emitters: Emitter[] = [
  ...burstCore('iceberg', 'rime', 'splash', ink, fire, delay, life, 23, 0.98, 0.156),
  ...bindPoint('target', [
    ...shunt('splinters', 12, 1.368, 2.718, fade(fire, ink), 'ice'),
    plume('frost', 'smoke_billow', fade('#c1efff', ink), 2.179, 1.258, 0.084, [0.128, 0.234, 0], 0.58),
    ...foil('flake', 'impact', [0.126, 1.446, 0.181], 0.678, 0.135, 0.908, 17, fade(fire), 0.392),
  ]),
];
export default defineEffect({
  id: 'aoe/glacial_shelf',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.42,
  phases: phases(['telegraph', 0.43], ['impact', 1.25], ['linger', 1.99], ['dissipation', 2.42]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
