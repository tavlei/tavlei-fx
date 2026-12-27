// A startled hatchling shrinks to a point. A small cloud bursts into three bright stars and drifting feathers.
import { reward } from '../../../spec/src/rewards';
import { dustRoll } from '../../../spec/src/momentum';
import { stage, dais, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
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
const dust = fade('#ffeac5', '#c7a98a');
const emitters: Emitter[] = [
  ...stage('bird', 'chick', [0, 0.087, 0.053], 0, 0.482, 1.364, {
    spin: [0, 15, -3],
    hue: vanishCoat('#ffebcc', 0.821),
    curve: [
      [0, 0.936],
      [0.53, 1],
      [0.693, 1.151],
      [1, 0.031],
    ],
  }),
  ...dais(1.739, 1.13, dust, 'pressure_scour'),
  ...ring(4, (a, i) =>
    dustRoll('puff_' + i, radial(a, 0.141, 0.818), radial(a, 0.662, 0.332), 1.669, 0.832, {
      phase: 'release',
      kind: 'smoke_billow',
      dye: swell('#ebdfcc', '#b6ada6', 0.786),
    }),
  ),
  ...ring(3, (a, i) =>
    at(
      [0, 0.841, 0.063],
      part({
        id: 'star_' + i,
        phase: 'release',
        size: 0.287,
        rotation3d: [-13, i * 17, -18 + i * 31],
        lifetime: 1.101,
        velocity: [(i - 1) * 1.087, 2.48 - 0.147 * i, 0],
        gravity: 4.019,
        color: dust,
        render: reward('merit_star', 3, 1.317),
      }),
      i * 0.046,
    ),
  ),
  ...at(
    [0, 0.978, 0.117],
    part({
      id: 'flick',
      phase: 'release',
      count: 24,
      size: [0.08, 0.196],
      shape: sphere(0.166),
      speed: [0.53, 1.41],
      velocity: [0.317, 0.486, 0.021],
      noise: drift(0.456),
      gravity: 1.697,
      lifetime: [0.468, 1.17],
      rotation: [0, 350],
      color: dust,
      render: paint(sprite('leaf_torn'), 2, 1.564),
    }),
  ),
];
export default defineEffect({
  id: 'death/pop',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 1.92,
  phases: phases(['anticipation', 0.476], ['release', 0.908], ['dissipation', 1.92]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
