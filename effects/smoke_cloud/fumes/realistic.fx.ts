// Low poisonous vapour spills in lobes, punctured by small bubbles that collapse just above the film.
import { inks } from '../../../spec/src/channel';
import { dustRoll } from '../../../spec/src/momentum';
import { dais } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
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
const hazeTint = swell('#a1c45d', '#576d4f', 0.717);
const emitters: Emitter[] = [
  ...dais(2.614, 2.988, swell('#709341', '#58673b', 0.872), 'zone_puddle_pool'),
  ...ring(9, (a, i) =>
    dustRoll(
      'leak_' + i,
      radial(a, 0.238, 0.223),
      radial(a, 0.412, 0.104 - 0.047 * (i % 3)),
      1.613 + 0.097 * (i % 5),
      2.014,
      { time: 0.112 * i, kind: i % 2 ? 'smoke_wisp' : 'smoke_billow', dye: hazeTint },
    ),
  ),
  ...ring(14, (a, i) =>
    at(
      radial(a, 0.263 + 0.131 * (i % 6), 0.189),
      part({
        id: 'bubble_' + i,
        phase: 'anticipation',
        lifetime: [0.524, 0.937],
        count: 3,
        size: [0.079, 0.211],
        rotation: [0, 359],
        velocity: [0.036, 0.421, 0.032],
        noise: drift(0.223, 1.943),
        shape: sphere(0.154),
        color: fade('#ceff8a', '#8eae4b'),
        render: paint(sprite('poison_bubble'), 2, 1.549),
      }),
      i * 0.096,
    ),
  ),
  ...at(
    [0, 0.283, 0.107],
    part({
      id: 'hiss',
      phase: 'release',
      size: 1.497,
      lifetime: 1.568,
      color: hazeTint,
      velocity: [0.09, 0.377, 0],
      textureSheet: sheet,
      render: paint(sprite('smoke_plume'), 0, 1.339),
    }),
  ),
];
export default defineEffect({
  id: 'smoke_cloud/fumes',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 3.418,
  phases: phases(['anticipation', 1.396], ['release', 1.771], ['dissipation', 3.418]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison', {
    neutral: inks(emitters, {
      support: swell('#9b9fa3', '#606876'),
      leak: swell('#d9dedc', '#717377', 0.63),
      bubble: fade('#d9e0de', '#8a9298'),
      hiss: swell('#c6c9cd', '#797b86'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
