// The traveller folds into the shadow of the cloak. A bank of smoke parts to reveal an empty footprint.
import { nib } from '../../../spec/src/channel';
import { imprint, dustRoll } from '../../../spec/src/momentum';
import { stage, dais, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  fade,
  swell,
  paint,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const mist = swell('#e1d7d1', '#8a8394', 0.932);
const emitters: Emitter[] = [
  ...stage('mage', 'wanderer', [0, 0.033, 0], 0, 0.934, 1.151, {
    spin: [0, -23, 0],
    hue: vanishCoat('#edeafe', 0.518),
    curve: [
      [0, 0.993],
      [0.54, 1],
      [0.743, 0.861],
      [1, 0.137],
    ],
  }),
  ...dais(1.808, 1.93, fade('#544258', '#484054', 0.78), 'pressure_scour'),
  ...ring(2, (a, i) =>
    imprint(
      'trace_' + i,
      [i * 0.339 - 0.169, 0.079, 0],
      'tread',
      0.596,
      fade('#5b4f43', '#473f42', 0.869),
      2.222,
      { tilt: 19 + i * 9, time: 0.106 },
    ),
  ),
  ...ring(7, (a, i) =>
    dustRoll('cloud_' + i, radial(a, 0.239, 0.314 + 0.396 * (i % 4)), radial(a, 0.387, 0.176), 1.781, 1.373, {
      phase: 'anticipation',
      kind: 'smoke_billow',
      time: 0.343 + i * 0.039,
      dye: mist,
    }),
  ),
  ...at(
    [0, 0.861, 0],
    part({
      id: 'ash',
      phase: 'release',
      count: 76,
      shape: sphere(0.516),
      noise: drift(0.612),
      size: [0.017, 0.073],
      velocity: [0.284, 0.718, -0.096],
      speed: [0.27, 0.911],
      gravity: 0.913,
      lifetime: [0.578, 1.219],
      color: fade('#ac9789', '#675f67'),
      render: paint('disc', 2, 1.126),
    }),
  ),
  ...nib('last', [0.2, 1.16, 0.094], 1.089, 0.367, fade('#fff2ee', '#d5afa9'), { phase: 'release' }),
];
export default defineEffect({
  id: 'teleport/vanish',
  style: 'realistic',
  taxonomy: { role: 'teleport', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 2.512,
  phases: phases(['anticipation', 0.627], ['release', 1.414], ['dissipation', 2.512]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
