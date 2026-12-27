// A round three-footed kettle with handles, a ladle and a swell of bubbles.
import { plume } from '../../../spec/src/debris';
import { ringSpray } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore, rimLights } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#486b19',
  fire = '#d4ff62',
  delay = 0.42,
  life = 1.748;
const emitters: Emitter[] = [
  ...burstCore('cauldron', 'moons', 'silt', ink, fire, delay, life, 11, 1.01, 0.204),
  ...bindPoint('target', [
    plume('vapor', 'smoke_plume', swell('#f0ff94', ink), 1.796, 1.284, 0.303, [0.157, 0.674, 0], 0.733),
    ...ringSpray('brew', 10, 0.768, 2.714, fade(fire, ink), 0.449),
    ...rimLights(8, 0.677, 1.144, ink, fire, 0.693, 0.236),
  ]),
];
export default defineEffect({
  id: 'aoe/witch_brew',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.598,
  phases: phases(['telegraph', 0.42], ['impact', 1.24], ['linger', 2.168], ['dissipation', 2.598]),
  motion: { kind: 'none' },
  defaultElement: 'acid',
  elements: colors('acid'),
  emitters,
  rigView: 'elevated',
});
