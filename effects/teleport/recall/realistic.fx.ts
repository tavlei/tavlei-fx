// Ripples sweep up a traveller from boots to hood. The last ripple draws the figure into a single vertical line.
import { inks, nib, inscription, haze } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { stage, dais, vortexTrail, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, flat, phases, part, at, ring, colors } from '../../../spec/src/layers';
const water = fade('#bcfdff', '#3f92ee'),
  gate = swell('#2fa3fb', '#3355c8');
const emitters: Emitter[] = [
  ...dais(2.764, 2.043, gate, 'scribe_circle'),
  ...stage('traveller', 'wanderer', [0, 0.031, 0], 0, 1.506, 1.117, {
    hue: vanishCoat('#e4e6ff', 0.756),
    curve: [
      [0, 1],
      [0.761, 1],
      [0.857, 1.073],
      [1, 0.107],
    ],
  }),
  ...haze('ocean', [0, 1.004, -0.149], 2.532, 1.826, { tint: '#203c62', time: 0.26, gain: 0.851 }),
  ...ring(4, (a, i) =>
    at(
      [0, 0.041, 0],
      part({
        id: 'wet_' + i,
        phase: 'anticipation',
        lifetime: 0.991,
        size: 2.196,
        velocity: [0, 1.663, 0],
        sizeOverLifetime: [
          [0, 0.79],
          [0.538, 0.902],
          [0.84, 0.61],
          [1, 0.224],
        ],
        color: water,
        render: flat(sprite('pressure_lip'), 3, 1.439),
      }),
      i * 0.181,
    ),
  ),
  ...ring(2, (a, i) =>
    vortexTrail('eddy_' + i, 'anticipation', i * 0.5, 0.728, 0.059, -0.91, 1.939, 0.912, 0.548, water, {
      steps: 18,
      width: 0.048,
      time: 0.117 * i,
    }),
  ),
  ...nib('gate', [0, 1.31, 0.088], 2.368, 0.416, water, { phase: 'release' }),
  ...inscription(
    'line',
    [
      [0, 0.069, 0],
      [0, 2.69, 0],
    ],
    0.226,
    0.13,
    0.597,
    water,
    { phase: 'release', texture: sprite('pace_slip') },
  ),
  ...foil('light', 'release', [0, 1.384, 0], 0.879, 0.119, 0.871, 43, water),
];
export default defineEffect({
  id: 'teleport/recall',
  style: 'realistic',
  taxonomy: { role: 'teleport', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 2.261,
  phases: phases(['anticipation', 1.207], ['release', 1.601], ['dissipation', 2.261]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water', {
    neutral: inks(emitters, {
      support: swell('#ecd9cd', '#957497'),
      wet: fade('#fff2e4', '#d0c1df'),
      eddy: fade('#f6d7ff', '#9f93b6'),
      gate: fade('#ffe6eb', '#e4a5d8'),
      line: fade('#fffcdc', '#efd78a'),
      light: fade('#fdf2e3', '#beb0cd'),
    }),
  }),
  emitters,
});
