// A pitched front of blue water curls over and breaks. A bright curtain falls in front of it, leaving a wide mat of foam.
import { cycle16 } from '../../../spec/src/rupture';
import { stage } from '../../../spec/src/summoning';
import { droplets, pool, ripple } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, clip, sheet, fade, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  pool('slack', 'zone_puddle_pool', 2.647, 1.65, fade('#176d9e', '#17406a')),
  ...stage('wave', 'surf', [-0.51, 0.011, 0], 0, 0.961, 1.674, {
    phase: 'impact',
    anchor: 'target',
    spin: [0, 19, 0],
    gain: 1.073,
    velocity: [1.129, 0, 0],
    curve: [
      [0, 0.075],
      [0.253, 1.071],
      [0.538, 1],
      [0.763, 0.724],
      [1, 0.066],
    ],
  }),
  ...at(
    [0.293, 0.617, 0],
    part({
      id: 'spray',
      phase: 'impact',
      lifetime: 1.086,
      size: 2.067,
      textureSheet: sheet,
      color: fade('#ffffff'),
      render: paint(clip('water_splash_r5_s702'), 2, 1.24),
    }),
    0.232,
  ),
  ...droplets('wind', 20, 1.421, 1.849, 0.11, 5.73, 0.921, fade('#f2ffff', '#80ddff'), {
    origin: 0.735,
    reach: 0.096,
    shift: 0.133,
    streak: 0.075,
    start: 0.184,
  }),
  ...at(
    [0.32, 0.04, 0],
    part({
      id: 'wash',
      phase: 'impact',
      lifetime: 0.939,
      size: 2.723,
      textureSheet: cycle16(),
      color: fade('#eeffff', '#88d1fc'),
      render: flat(sprite('current_suds'), 2, 1.629),
    }),
    0.61,
  ),
  ripple('wavelet', 3.05, 1.006, 0.549, fade('#c4f3ff', '#59c4fc')),
];
export default defineEffect({
  id: 'splash/foam_crash',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 86,
  duration: 1.923,
  phases: phases(['impact', 1.077], ['linger', 1.558], ['dissipation', 1.923]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
