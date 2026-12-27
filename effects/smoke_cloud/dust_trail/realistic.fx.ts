// A pair of dry wakes rises behind a moving weight. Coarse gravel stays low while finer dust hangs in the slipstream.
import { dustRoll } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  chips,
  bounce,
  drift,
  fade,
  swell,
  paint,
  phases,
  part,
  colors,
} from '../../../spec/src/layers';
const dust = swell('#c79369', '#ab8e77', 0.829);
const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s, i) => [
    part({
      id: 'plume_' + i,
      phase: 'travel',
      count: 2,
      rate: 11,
      shape: sphere(0.117),
      velocity: [0.122, 0.368, s * 0.119],
      noise: drift(0.212),
      rotation: [-16, 28],
      lifetime: [0.94, 1.716],
      size: [0.748, 1.227],
      textureSheet: sheet,
      color: dust,
      render: paint(sprite(i ? 'smoke_wisp' : 'smoke_billow'), 0, 1.13),
    }),
    part({
      id: 'rut_' + i,
      phase: 'travel',
      count: 5,
      rate: 14,
      velocity: [-0.059, -0.241, s * 0.226],
      speed: [0.068, 0.734],
      shape: sphere(0.081),
      gravity: 4.269,
      collision: bounce,
      lifetime: [0.613, 1.08],
      size: [0.051, 0.119],
      rotation: [0, 340],
      textureSheet: chips,
      color: fade('#c89e78', '#715246'),
      render: paint(sprite('rock_chips'), 1, 1.17),
    }),
  ]),
  ...dustRoll('stop', [0, 0.091, 0], [0.123, 0.194, 0.041], 1.39, 1.142, {
    phase: 'impact',
    anchor: 'target',
    kind: 'smoke_plume',
    dye: dust,
  }),
];
export default defineEffect({
  id: 'smoke_cloud/dust_trail',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 3.031,
  phases: phases(['anticipation', 0.057], ['travel', 1.279], ['impact', 1.461], ['dissipation', 3.031]),
  motion: { kind: 'straight' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
