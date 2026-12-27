// Steam curls off a copper kettle. The brew throws up small domes that pop in pairs and leave pinpricks of light above the lip.
import { inks } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { fixture, curtain, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  fade,
  swell,
  solid,
  paint,
  glow,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const period = 3.177;
const emitters: Emitter[] = [
  ...foot('base', period, 2.331, -0.947, '#23192b'),
  ...fixture('copper_pot', period, 1.318),
  ...curtain(
    'vapor',
    [0, 0.298, -0.071],
    1.991,
    period,
    pulseTone('#3c4b29', '#616732', 0.593, 0.787),
    'scribe_halo',
    { order: -2 },
  ),
  ...puffs(
    'steam',
    [0, 0.211, -0.052],
    0.198,
    period,
    1.413,
    [0.159, 0.712, 0],
    [0.737, 1.224],
    swell('#97c62d', '#bdd976', 0.858),
    paint(sprite('smoke_wisp'), 1, 1.188),
    { rate: 14, noise: 0.167, sheet },
  ),
  ...puffs(
    'bead',
    [0, 0.247, 0.01],
    0.277,
    period,
    0.716,
    [0, 0.723, 0.087],
    [0.11, 0.294],
    swell('#e5ff7b', '#9dee31'),
    paint(sprite('poison_bubble'), 3, 1.621),
    { rate: 19, count: 2, speed: [0.047, 0.25], gravity: 0.431 },
  ),
  ...ring(5, (a, i) => {
    const tip = radial(a, 0.321, 0.248),
      time = 0.567 * i + 0.039;
    return [
      ...at(
        tip,
        part({
          id: 'boil_' + i,
          phase: 'loop',
          size: 0.236 + 0.088 * (i % 2),
          lifetime: 0.44,
          color: fade('#eaffa1', '#d5fc25'),
          sizeOverLifetime: [
            [0, 0.089],
            [0.756, 1],
            [0.951, 1.242],
            [1, 0.066],
          ],
          render: paint(sprite('spring_sheen'), 2, 1.537),
        }),
        time,
      ),
      ...shimmer(
        'fizz_' + i,
        'loop',
        tip,
        0.077,
        9,
        0.369,
        0.221,
        fade('#fff8b3', '#ddfa62'),
        time + 0.382,
        0.617,
      ),
    ];
  }),
  ...puffs(
    'coals',
    [0, -0.694, 0],
    0.298,
    period,
    0.743,
    [0, 0.297, 0],
    [0.149, 0.392],
    swell('#ff9b23', '#bb2b12'),
    glow(1.62, 1),
    { rate: 12, count: 3 },
  ),
];
export default defineEffect({
  id: 'environment_loop/cauldron',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.177,
  phases: phases(['loop', 3.177]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison', {
    water: inks(emitters, {
      structure: solid('#99ddff'),
      steam: swell('#b7feff', '#82d9fd', 0.812),
      bead: swell('#c3fdff', '#53bdfc'),
      boil: fade('#b7fbff', '#4bc1f7'),
      fizz: fade('#f2fefa', '#63affd'),
      vapor: pulseTone('#203663', '#2e6083', 0.618, 0.775),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
