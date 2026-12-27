// Five sharp points of fire shear off a hot core. Shorter secondary streaks interleave with the first fan, leaving a five-lobed burn.
import { filings } from '../../../spec/src/voltage';
import { stamp, grains } from '../../../spec/src/debris';
import { front, tongues } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  fade,
  swell,
  paint,
  flat,
  phases,
  part,
  at,
  stroke,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'signal',
    phase: 'telegraph',
    size: 1.46,
    lifetime: 0.37,
    rotation: 18,
    color: swell('#fc8f2c', '#ffeb94'),
    render: flat(sprite('pressure_scour')),
  }),
  stamp('smudge', 'pit_chipped', 1.3, fade('#975035', '#562f26'), 1.76),
  part({
    id: 'core',
    phase: 'impact',
    size: 1.87,
    lifetime: 0.59,
    color: fade('#fff6c7', '#ff7326'),
    render: paint(sprite('contact_burst'), 1, 1.4),
  }),
  front('surge', 3.03, 0.46, fade('#ffc85c', '#ca5027', 0.68)),
  ...tongues('tip', 5, 2.32, 0.213, 0.747, fade('#fff5a2', '#fc6115'), 0.15),
  ...tongues('teeth', 5, 1.73, 0.115, 0.63, fade('#ffd85a', '#de3c15'), 0.25),
  ...ring(
    5,
    (a, i) => [
      ...stroke(
        'scorch_' + i,
        'impact',
        radial(a, 0.17, 0.03),
        radial(a, 1.5, 0.03),
        0.31,
        1.63,
        fade('#8e3a19', '#4c2419', 0.79),
        { time: 0.104, order: -1, texture: sprite('pressure_pick') },
      ),
      ...at(radial(a, 1.31, 0.087), filings('leak_' + i, 'impact', 8, 0.89, radial(a, 0.54, 1.11), 0.66), 0.427),
    ],
    0.15,
  ),
  grains('embers', 32, 0.166, 1.44, 1.67, 4.73, [0.37, 1.1], [0.014, 0.041], fade('#fff8c6', '#f38329')),
];
export default defineEffect({
  id: 'nova/star',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 2.47,
  phases: phases(['telegraph', 0.29], ['impact', 1.06], ['linger', 1.64], ['dissipation', 2.47]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    lightning: {
      core: fade('#c4f8ff', '#227de2'),
      surge: fade('#8ab8ff', '#384cba'),
      smudge: fade('#516a8a', '#35435f'),
      embers: fade('#e0fbff', '#5e7bc3'),
      ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => ['tip_' + i, fade('#ccf4ff', '#3363c7')])),
    },
  }),
  emitters,
  rigView: 'elevated',
});
