// Three streams of cold motes rise from a shallow pool, converge at chest height and condense into a blue crystal.
import { thread, nib, haze } from '../../../spec/src/channel';
import { stage, dais, vortexTrail } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, phases, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...dais(2.472, 1.939, swell('#46c2fc', '#2549d5'), 'optic_guard'),
  ...haze('eddy', [0, 0.884, -0.238], 1.986, 1.721, { tint: '#264b87', gain: 0.946 }),
  ...ring(3, (a, i) =>
    vortexTrail(
      'flow_' + i,
      'anticipation',
      i / 3,
      1.214,
      0.067,
      0.925,
      1.141,
      0.717,
      0.476,
      swell('#45b6ff', '#dfffff'),
      { steps: 24, width: 0.145, y: 0.027 },
    ),
  ),
  ...ring(15, (a, i) =>
    thread('mist_' + i, radial(a, 1.146, 0.084), [0, 1.131, 0.015], 0.064, 0.635, swell('#66eeff', '#adceff'), {
      time: i * 0.045,
      spread: 0.098,
      count: 5,
      stretch: 0.083,
      rise: 0.188,
    }),
  ),
  ...stage('stone', 'ward_stone', [0, 1.131, 0], 0, 1.148, 1.066, {
    phase: 'release',
    spin: [0, 14, -11],
    curve: [
      [0, 0.018],
      [0.298, 1.116],
      [0.489, 1],
      [0.79, 0.975],
      [1, 0.06],
    ],
    velocity: [0, 0.531, 0],
    gravity: 0.947,
  }),
  ...nib('bind', [0, 1.181, 0.127], 1.872, 0.47, swell('#d6fbff', '#71b5ff'), {
    phase: 'release',
    intensity: 1.27,
  }),
  ...shimmer(
    'charge',
    'release',
    [0, 1.1, 0.13],
    0.716,
    23,
    0.851,
    0.527,
    swell('#d3fdff', '#5a97ff'),
    0.258,
    0.513,
  ),
];
export default defineEffect({
  id: 'heal/mana_restore',
  style: 'realistic',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.068,
  phases: phases(['anticipation', 0.751], ['release', 1.188], ['linger', 1.659], ['dissipation', 2.068]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
