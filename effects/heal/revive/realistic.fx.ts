// A bronze bell lifts a fallen spirit. A column of warm light holds it in the air, then the clapper rings a second time.
import { thread, nib, haze } from '../../../spec/src/channel';
import { stage, solidify, dais, vortexTrail } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  gradient,
  fade,
  swell,
  taper,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...dais(2.572, 2.502, swell('#8fca50', '#d5c260'), 'scribe_circle'),
  ...haze('column_back', [0, 1.024, -0.232], 2.393, 2.134, { tint: '#43331d', gain: 0.926 }),
  ...haze('shroud', [0, 1.426, -0.19], 1.959, 1.446, { tint: '#44322a', gain: 0.911, time: 0.34 }),
  ...stage('bell', 'wind_chime', [0, 0.443, -0.019], 0, 1.591, 1.177, {
    spin: [-7, 16, -19],
    velocity: [0, 1.863, 0],
    gravity: 1.127,
    gain: 0.987,
  }),
  ...stage('returning', 'wanderer', [0, 0.021, 0.024], 0.024, 1.617, 1.056, {
    phase: 'release',
    gain: 1.03,
    hue: solidify('#fffbf3', 0.298, 0.859),
    velocity: [0, 0.265, 0],
    gravity: 0.367,
    curve: [
      [0, 0.04],
      [0.256, 0.803],
      [0.401, 1.044],
      [0.522, 1],
      [1, 1],
    ],
  }),
  ...ring(9, (a, i) =>
    thread(
      'ascend_' + i,
      radial(a, 0.784, 0.046),
      radial(a + 0.74, 0.341, 2.133),
      0.115,
      0.831,
      swell('#86e158', '#ffdf76'),
      { count: 3, spread: 0.148, stretch: 0.202, time: 0.069 * i, rise: 0.22 },
    ),
  ),
  ...at(
    [0, 0.007, 0],
    part({
      id: 'spire',
      phase: 'release',
      lifetime: 1.282,
      size: 1.422,
      color: gradient([0, '#d6fa8b', 0], [0.174, '#fff3ac', 0.872], [0.524, '#c6ed6f', 0.529], [1, '#e9b442', 0]),
      render: { ...taper(0.514, 0.157, 1.62, sprite('scribe_fiber'), 0, 26), blend: 'additive', intensity: 1.488 },
    }),
  ),
  ...shimmer(
    'spirits',
    'release',
    [0, 0.896, 0.074],
    0.97,
    51,
    1.027,
    0.421,
    swell('#fffef2', '#dbf58b'),
    0.076,
    0.75,
  ),
  ...ring(2, (a, i) =>
    vortexTrail(
      'answer_' + i,
      'release',
      i * 0.5,
      0.06,
      1.308,
      0.651,
      0.472,
      0.381,
      0.647,
      fade('#fffdaf', '#77ca29'),
      { time: 0.865, width: 0.134, y: 0.11, steps: 17 },
    ),
  ),
  ...nib('chord', [0, 1.076, 0.371], 2.128, 0.437, fade('#fffddb', '#f1af35'), {
    phase: 'release',
    time: 0.856,
    intensity: 1.106,
  }),
];
export default defineEffect({
  id: 'heal/revive',
  style: 'realistic',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  seed: 83,
  duration: 2.632,
  phases: phases(['anticipation', 0.802], ['release', 2.056], ['impact', 2.226], ['dissipation', 2.632]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
