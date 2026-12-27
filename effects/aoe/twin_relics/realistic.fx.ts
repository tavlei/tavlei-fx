// Blades crossed above a plinth with gilded quillons and a red cabochon.
import { spray } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#861e24',
  fire = '#fff4cc',
  delay = 0.308,
  life = 1.352;
const emitters: Emitter[] = [
  ...burstCore('relic_blades', 'pinion', 'metal', ink, fire, delay, life, -11, 1.083, 0.161),
  ...bindPoint('target', [
    ...rays('glint', 'impact', [0, 1.056, 0.201], 8, 1.386, 0.138, 0.399, fade(fire, '#ffad65'), 0.093, 0.776),
    spray('sparks', [0, 2.304, 0], 1.718, 37, fade(fire, '#ff8647'), [0.396, 0.89], [0.022, 0.058]),
    front('blade', 3.193, 0.435, fade('#fd6045', ink), 0.21, true),
  ]),
];
export default defineEffect({
  id: 'aoe/twin_relics',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.09,
  phases: phases(['telegraph', 0.308], ['impact', 1.128], ['linger', 1.66], ['dissipation', 2.09]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
